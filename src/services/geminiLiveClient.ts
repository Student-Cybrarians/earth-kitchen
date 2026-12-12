import { GoogleGenAI, Modality, type LiveServerMessage, type Session } from '@google/genai';
import type { ResolvedAiCredential } from '../types/auth';

/**
 * Gemini 4 Live session supporting both custom Gemini API Keys (via `@google/genai`)
 * and Google OAuth access tokens (via `BidiGenerateContent` WebSocket with `access_token`).
 */

export interface LiveSessionCallbacks {
  onStatusChange: (
    status: 'disconnected' | 'connecting' | 'connected' | 'error',
    detail?: string,
  ) => void;
  onTranscript: (role: 'user' | 'assistant', text: string) => void;
  onAudioState?: (speaking: boolean) => void;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function floatTo16BitPCM(float32: Float32Array): Int16Array {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return int16;
}

export class GeminiLiveSession {
  private session: Session | null = null;
  private rawWs: WebSocket | null = null;
  private playbackCtx: AudioContext | null = null;
  private activeSources: AudioBufferSourceNode[] = [];
  private nextPlayTime = 0;
  private micCtx: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private micProcessor: ScriptProcessorNode | null = null;
  private callbacks: LiveSessionCallbacks;
  private outputTranscriptBuffer = '';
  private inputTranscriptBuffer = '';

  constructor(callbacks: LiveSessionCallbacks) {
    this.callbacks = callbacks;
  }

  async connect(
    credential: ResolvedAiCredential,
    model: string,
    systemInstruction: string,
  ): Promise<void> {
    this.disconnect();
    if (credential.mode === 'none') {
      this.callbacks.onStatusChange(
        'error',
        'Sign in with Google or add your optional Gemini API key first.',
      );
      return;
    }

    const targetModel = model.replace(/^models\//, '') || 'gemini-4-live';
    this.callbacks.onStatusChange('connecting', `Connecting to Gemini Live (${targetModel})...`);

    if (credential.mode === 'google-oauth' && credential.accessToken) {
      const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?access_token=${encodeURIComponent(
        credential.accessToken,
      )}`;
      const ws = new WebSocket(wsUrl);
      ws.binaryType = 'arraybuffer';
      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            setup: {
              model: `models/${targetModel}`,
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } },
              },
              proactivity: { proactiveVideo: true },
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              systemInstruction: { parts: [{ text: systemInstruction }] },
            },
          }),
        );
      };
      ws.onmessage = async (event) => {
        try {
          const text =
            typeof event.data === 'string'
              ? event.data
              : event.data instanceof ArrayBuffer
                ? new TextDecoder().decode(event.data)
                : await (event.data as Blob).text();
          const msg = JSON.parse(text) as LiveServerMessage & { setupComplete?: unknown };
          if ('setupComplete' in msg) {
            this.callbacks.onStatusChange('connected', `Live connected via Google (${targetModel})`);
            return;
          }
          this.handleServerMessage(msg);
        } catch {
          // Ignore malformed frame
        }
      };
      ws.onerror = () => {
        this.callbacks.onStatusChange(
          'error',
          'Live WebSocket via Google OAuth was rejected. Try adding an optional Gemini API key in Settings.',
        );
      };
      ws.onclose = (ev) => {
        if (ev.code !== 1000 && ev.code !== 1005) {
          this.callbacks.onStatusChange('error', `Live closed (${ev.code}).`);
        } else {
          this.callbacks.onStatusChange('disconnected');
        }
      };
      this.rawWs = ws;
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: credential.apiKey,
        httpOptions: { apiVersion: 'v1beta' },
      });

      const session = await ai.live.connect({
        model: targetModel,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Aoede' },
            },
          },
          proactivity: { proactiveVideo: true },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
        },
        callbacks: {
          onopen: () => {
            this.callbacks.onStatusChange('connected', `Live connected (${targetModel})`);
          },
          onmessage: (msg: LiveServerMessage) => {
            this.handleServerMessage(msg);
          },
          onerror: () => {
            this.callbacks.onStatusChange(
              'error',
              'Live WebSocket error. Auto Pan-Watch Vision Loop remains ready.',
            );
          },
          onclose: (ev: CloseEvent) => {
            if (ev.code !== 1000 && ev.code !== 1005) {
              this.callbacks.onStatusChange(
                'error',
                `Live closed (${ev.code}${ev.reason ? `: ${ev.reason}` : ''}).`,
              );
            } else {
              this.callbacks.onStatusChange('disconnected');
            }
          },
        },
      });

      this.session = session;
    } catch (err) {
      this.callbacks.onStatusChange(
        'error',
        err instanceof Error
          ? `${err.message}. Auto Pan-Watch Vision Loop remains ready.`
          : 'Failed to connect Gemini Live.',
      );
    }
  }

  private handleServerMessage(msg: LiveServerMessage): void {
    const content = msg.serverContent;
    if (!content) return;

    if (content.interrupted) {
      this.clearAudioQueue();
    }

    if (content.modelTurn?.parts) {
      for (const part of content.modelTurn.parts) {
        if (part.inlineData?.data && part.inlineData.mimeType?.startsWith('audio/pcm')) {
          this.playPcm24k(part.inlineData.data);
        }
      }
    }

    if (content.inputTranscription?.text) {
      this.inputTranscriptBuffer += content.inputTranscription.text;
    }
    if (content.outputTranscription?.text) {
      this.outputTranscriptBuffer += content.outputTranscription.text;
    }

    if (content.turnComplete) {
      if (this.inputTranscriptBuffer.trim()) {
        this.callbacks.onTranscript('user', this.inputTranscriptBuffer.trim());
        this.inputTranscriptBuffer = '';
      }
      if (this.outputTranscriptBuffer.trim()) {
        this.callbacks.onTranscript('assistant', this.outputTranscriptBuffer.trim());
        this.outputTranscriptBuffer = '';
      }
    }
  }

  private sendRealtimePayload(payload: {
    audio?: { data: string; mimeType: string };
    video?: { data: string; mimeType: string };
    text?: string;
    audioStreamEnd?: boolean;
  }): void {
    if (this.session) {
      this.session.sendRealtimeInput(payload);
    } else if (this.rawWs && this.rawWs.readyState === WebSocket.OPEN) {
      this.rawWs.send(JSON.stringify({ realtimeInput: payload }));
    }
  }

  async startMicStream(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia || (!this.session && !this.rawWs)) return;
    this.stopMicStream();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, sampleRate: 16000, echoCancellation: true, noiseSuppression: true },
      video: false,
    });
    const ctx = new AudioContext({ sampleRate: 16000 });
    const source = ctx.createMediaStreamSource(stream);
    const processor = ctx.createScriptProcessor(4096, 1, 1);

    processor.onaudioprocess = (e) => {
      if (!this.session && this.rawWs?.readyState !== WebSocket.OPEN) return;
      const input = e.inputBuffer.getChannelData(0);
      const pcm = floatTo16BitPCM(input);
      const b64 = arrayBufferToBase64(pcm.buffer as ArrayBuffer);
      this.sendRealtimePayload({
        audio: { data: b64, mimeType: 'audio/pcm;rate=16000' },
      });
    };

    source.connect(processor);
    processor.connect(ctx.destination);
    this.micStream = stream;
    this.micCtx = ctx;
    this.micProcessor = processor;
  }

  stopMicStream(): void {
    this.micProcessor?.disconnect();
    this.micProcessor = null;
    this.micCtx?.close().catch(() => {});
    this.micCtx = null;
    this.micStream?.getTracks().forEach((t) => t.stop());
    this.micStream = null;
    try {
      this.sendRealtimePayload({ audioStreamEnd: true });
    } catch {
      // Ignore if closed
    }
  }

  sendVideoFrame(base64Jpeg: string): void {
    const clean = base64Jpeg.replace(/^data:image\/\w+;base64,/, '');
    this.sendRealtimePayload({
      video: { data: clean, mimeType: 'image/jpeg' },
    });
  }

  sendTextPrompt(text: string): void {
    if ((!this.session && this.rawWs?.readyState !== WebSocket.OPEN) || !text.trim()) return;
    this.callbacks.onTranscript('user', text.trim());
    this.sendRealtimePayload({ text: text.trim() });
  }

  private clearAudioQueue(): void {
    for (const src of this.activeSources) {
      try {
        src.stop();
      } catch {
        // Ignore
      }
    }
    this.activeSources = [];
    if (this.playbackCtx) {
      this.nextPlayTime = this.playbackCtx.currentTime;
    }
    this.callbacks.onAudioState?.(false);
  }

  private playPcm24k(base64Pcm: string): void {
    try {
      if (!this.playbackCtx) {
        this.playbackCtx = new AudioContext({ sampleRate: 24000 });
      }
      const ctx = this.playbackCtx;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const bytes = base64ToUint8Array(base64Pcm);
      const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 0x8000;
      }

      const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
      audioBuffer.copyToChannel(float32, 0);

      const src = ctx.createBufferSource();
      src.buffer = audioBuffer;
      src.connect(ctx.destination);

      const now = ctx.currentTime;
      const startAt = Math.max(now, this.nextPlayTime);
      src.start(startAt);
      this.nextPlayTime = startAt + audioBuffer.duration;
      this.activeSources.push(src);
      this.callbacks.onAudioState?.(true);
      src.onended = () => {
        this.activeSources = this.activeSources.filter((s) => s !== src);
        if (ctx.currentTime >= this.nextPlayTime - 0.05) {
          this.callbacks.onAudioState?.(false);
        }
      };
    } catch {
      // Ignore playback errors
    }
  }

  disconnect(): void {
    this.stopMicStream();
    this.clearAudioQueue();
    if (this.session) {
      try {
        this.session.close();
      } catch {
        // Ignore
      }
      this.session = null;
    }
    if (this.rawWs) {
      try {
        this.rawWs.close(1000, 'Client disconnect');
      } catch {
        // Ignore
      }
      this.rawWs = null;
    }
    this.playbackCtx?.close().catch(() => {});
    this.playbackCtx = null;
    this.nextPlayTime = 0;
    this.outputTranscriptBuffer = '';
    this.inputTranscriptBuffer = '';
  }
}
