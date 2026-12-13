import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Eye,
  ImagePlus,
  MessageSquare,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GeminiLiveSession } from '../services/geminiLiveClient';
import {
  analyzeStoveFrame,
  askDishChef,
  buildDishSystemContext,
} from '../services/geminiService';
import type { ResolvedAiCredential } from '../types/auth';
import type {
  AppLanguageCode,
  ChatMessage,
  Dish,
  MacroMode,
  SpiceLevel,
} from '../types/culinary';
import {
  ACCEPTED_IMAGE_INPUT,
  getMediaBadgeLabel,
  readImageFileAsDataUrl,
} from '../utils/mediaUpload';

interface ChefLiveStudioProps {
  dish: Dish;
  macroMode: MacroMode;
  servings: number;
  spiceLevel: SpiceLevel;
  currentStepIndex: number;
  credential: ResolvedAiCredential;
  textModel: string;
  liveModel: string;
  recipeLanguage?: AppLanguageCode;
  onOpenSettings: () => void;
  onChefQuestion?: (question: string) => void;
}

const QUICK_DOUBTS = [
  'What can I substitute if an ingredient is missing?',
  'How do I know when this step is done visually?',
  'Can I make this even higher protein without losing taste?',
  'My pan/gravy looks too dry or watery—how do I fix it?',
];

export function ChefLiveStudio({
  dish,
  macroMode,
  servings,
  spiceLevel,
  currentStepIndex,
  credential,
  textModel,
  liveModel,
  recipeLanguage = 'en',
  onOpenSettings,
  onChefQuestion,
}: ChefLiveStudioProps) {
  const [tab, setTab] = useState<'chat' | 'live'>('chat');
  const makeWelcomeText = () =>
    `Context loaded: **${dish.name}** (${dish.state}, ${dish.country}) · Mode: **${macroMode.toUpperCase()}** · ${servings} servings · Step ${currentStepIndex + 1}/${dish.steps.length}. Ask any ingredient, spice, or cooking doubt!`;

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: `welcome-${dish.id}`,
      role: 'assistant',
      timestamp: Date.now(),
      text: makeWelcomeText(),
    },
  ]);
  const [input, setInput] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<{
    dataUrl: string;
    name: string;
  } | null>(null);
  const [attachmentError, setAttachmentError] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(false);

  // Camera & Live state
  const [cameraOn, setCameraOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState('');
  const [liveStatus, setLiveStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [liveDetail, setLiveDetail] = useState('');
  const [micOn, setMicOn] = useState(false);
  const [autoPanWatch, setAutoPanWatch] = useState(false);
  const [panObservation, setPanObservation] = useState('');
  const [analyzingFrame, setAnalyzingFrame] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const liveSessionRef = useRef<GeminiLiveSession | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const chatFileInputRef = useRef<HTMLInputElement | null>(null);

  // Reset welcome context when dish changes, and sync macro/servings/step live
  useEffect(() => {
    setMessages((prev) => {
      const welcomeId = `welcome-${dish.id}`;
      const existing = prev.some((m) => m.id === welcomeId);
      if (!existing) {
        return [
          {
            id: welcomeId,
            role: 'assistant',
            timestamp: Date.now(),
            text: makeWelcomeText(),
          },
        ];
      }
      return prev.map((m) =>
        m.id === welcomeId ? { ...m, text: makeWelcomeText() } : m,
      );
    });
  }, [dish.id, dish.name, dish.state, dish.country, dish.steps.length, macroMode, servings, currentStepIndex]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speakText = (txt: string) => {
    if (!speakReplies || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(txt.replace(/\*\*/g, ''));
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
    setAutoPanWatch(false);
  };

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    setCameraError('');
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraOn(true);
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? `Camera unavailable: ${err.message}`
          : 'Camera permission denied or unavailable.',
      );
      setCameraOn(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
      liveSessionRef.current?.disconnect();
    };
  }, []);

  const captureFrameBase64 = (): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !cameraOn || video.videoWidth === 0) return null;
    canvas.width = Math.min(640, video.videoWidth);
    canvas.height = Math.round((canvas.width / video.videoWidth) * video.videoHeight);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.65);
  };

  // Stream 1 FPS frames while Gemini Live WebSocket is connected + camera is on
  useEffect(() => {
    if (liveStatus !== 'connected' || !cameraOn) return;
    const id = window.setInterval(() => {
      const frame = captureFrameBase64();
      if (frame) liveSessionRef.current?.sendVideoFrame(frame);
    }, 1000);
    return () => window.clearInterval(id);
  }, [liveStatus, cameraOn]);

  // Auto Pan-Watch Vision Loop (every 6 seconds when active)
  useEffect(() => {
    if (!autoPanWatch || !cameraOn || credential.mode === 'none') return;
    let cancelled = false;
    const runCheck = async () => {
      if (cancelled || analyzingFrame) return;
      const frame = captureFrameBase64();
      if (!frame) return;
      setAnalyzingFrame(true);
      try {
        const obs = await analyzeStoveFrame({
          imageBase64: frame,
          dish,
          currentStep: dish.steps[currentStepIndex],
          macroMode,
          credential,
          model: textModel,
        });
        if (!cancelled) {
          setPanObservation(obs);
          speakText(obs);
        }
      } catch (err) {
        if (!cancelled) {
          setPanObservation(err instanceof Error ? err.message : 'Pan check paused');
        }
      } finally {
        if (!cancelled) setAnalyzingFrame(false);
      }
    };

    void runCheck();
    const id = window.setInterval(() => void runCheck(), 6500);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [autoPanWatch, cameraOn, credential.mode, dish.id, currentStepIndex, macroMode]);

  const handleSendChat = async (questionText?: string, attachFrame = false) => {
    const q = (questionText ?? input).trim();
    const attachedImage = pendingAttachment;
    if ((!q && !attachedImage) || loading) return;
    if (credential.mode === 'none') {
      onOpenSettings();
      return;
    }

    const effectiveQuestion = q || 'Inspect this attached image for this cooking step.';
    const frame = attachedImage?.dataUrl ?? (attachFrame ? captureFrameBase64() ?? undefined : undefined);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: effectiveQuestion,
      timestamp: Date.now(),
      imageDataUrl: frame,
      imageName: attachedImage?.name,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!questionText) setInput('');
    setPendingAttachment(null);
    setAttachmentError('');
    setLoading(true);

    try {
      const reply = await askDishChef({
        dish,
        macroMode,
        servings,
        spiceLevel,
        currentStepIndex,
        history: messages,
        question: effectiveQuestion,
        imageBase64: frame,
        recipeLanguage,
        credential,
        model: textModel,
      });

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: reply, timestamp: Date.now() },
      ]);
      onChefQuestion?.(effectiveQuestion);
      speakText(reply);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: err instanceof Error ? `Error: ${err.message}` : 'Failed to reach Gemini Chef.',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLiveWebSocket = async () => {
    if (credential.mode === 'none') {
      onOpenSettings();
      return;
    }
    if (liveStatus === 'connected' || liveStatus === 'connecting') {
      liveSessionRef.current?.disconnect();
      setLiveStatus('disconnected');
      setMicOn(false);
      return;
    }

    if (!cameraOn) {
      await startCamera();
    }

    const session = new GeminiLiveSession({
      onStatusChange: (status, detail) => {
        setLiveStatus(status);
        setLiveDetail(detail ?? '');
      },
      onTranscript: (role, text) => {
        setMessages((prev) => [
          ...prev,
          { id: `live-${Date.now()}-${Math.random()}`, role, text, timestamp: Date.now() },
        ]);
      },
    });

    liveSessionRef.current = session;
    const ctx = buildDishSystemContext(
      dish,
      macroMode,
      servings,
      spiceLevel,
      currentStepIndex,
      recipeLanguage,
    );
    await session.connect(credential, liveModel, ctx);
  };

  const handleToggleMic = async () => {
    if (!liveSessionRef.current || liveStatus !== 'connected') return;
    if (micOn) {
      liveSessionRef.current.stopMicStream();
      setMicOn(false);
    } else {
      await liveSessionRef.current.startMicStream();
      setMicOn(true);
    }
  };

  const handleCheckPanOnce = async () => {
    if (credential.mode === 'none') {
      onOpenSettings();
      return;
    }
    const frame = captureFrameBase64();
    if (!frame) return;
    setAnalyzingFrame(true);
    try {
      const obs = await analyzeStoveFrame({
        imageBase64: frame,
        dish,
        currentStep: dish.steps[currentStepIndex],
        macroMode,
        credential,
        model: textModel,
      });
      setPanObservation(obs);
      setMessages((prev) => [
        ...prev,
        { id: `pan-${Date.now()}`, role: 'assistant', text: `📷 Pan Eye: ${obs}`, timestamp: Date.now() },
      ]);
      speakText(obs);
    } catch (err) {
      setPanObservation(err instanceof Error ? err.message : 'Unable to analyze frame.');
    } finally {
      setAnalyzingFrame(false);
    }
  };

  return (
    <aside className="flex flex-col rounded-2xl border border-stone-800 bg-stone-900/90 overflow-hidden">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 bg-stone-950/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-orange-400" />
          <div>
            <h3 className="text-sm font-bold text-stone-100">Gemini Chef Studio</h3>
            <p className="text-[11px] text-stone-400">
              Tuned to {dish.name} · Step {currentStepIndex + 1}/{dish.steps.length} · {macroMode}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSpeakReplies((v) => !v)}
            title="Speak AI replies aloud"
            className={`rounded-lg p-1.5 text-xs cursor-pointer ${
              speakReplies
                ? 'bg-orange-500/20 text-orange-300'
                : 'bg-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            {speakReplies ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <div className="inline-flex rounded-lg bg-stone-900 p-0.5 border border-stone-800">
            <button
              type="button"
              onClick={() => setTab('chat')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                tab === 'chat' ? 'bg-orange-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Dish Chat
            </button>
            <button
              type="button"
              onClick={() => setTab('live')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                tab === 'live' ? 'bg-emerald-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              Live Camera
            </button>
          </div>
        </div>
      </div>

      {credential.mode === 'none' && (
        <div className="flex items-center justify-between gap-2 bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs text-amber-200">
          <span>Sign in with Google or add an optional Gemini API key to unlock Live Camera & Chat.</span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-md bg-amber-400 px-2.5 py-1 font-bold text-stone-950 hover:bg-amber-300 cursor-pointer shrink-0"
          >
            Account / Key
          </button>
        </div>
      )}

      {/* LIVE CAMERA PANEL */}
      {tab === 'live' && (
        <div className="p-3.5 space-y-3 border-b border-stone-800 bg-stone-950/40">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-stone-800 bg-stone-950 flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${cameraOn ? 'block' : 'hidden'}`}
            />
            <canvas ref={canvasRef} className="hidden" />

            {!cameraOn && (
              <div className="text-center p-4 space-y-2">
                <Camera className="mx-auto h-8 w-8 text-stone-600" />
                <p className="text-xs text-stone-400">
                  Aim your camera at the kadhai, pan, dosa tawa, or ingredients for live Gemini coaching.
                </p>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="rounded-lg bg-orange-500 px-3.5 py-1.5 text-xs font-bold text-stone-950 hover:bg-orange-400 cursor-pointer"
                >
                  Start Camera
                </button>
              </div>
            )}

            {cameraOn && (
              <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-950/80 px-2.5 py-1 text-[11px] font-semibold text-stone-200 backdrop-blur">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      liveStatus === 'connected' || autoPanWatch
                        ? 'bg-emerald-400 animate-ping'
                        : 'bg-amber-400'
                    }`}
                  />
                  {liveStatus === 'connected'
                    ? 'Gemini Live Stream'
                    : autoPanWatch
                      ? 'Auto Pan-Watch ON'
                      : 'Camera Ready'}
                </span>

                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = facingMode === 'environment' ? 'user' : 'environment';
                      setFacingMode(next);
                      void startCamera(next);
                    }}
                    className="rounded-lg bg-stone-950/80 p-1.5 text-stone-200 hover:bg-stone-800 cursor-pointer"
                    title="Flip front/rear camera"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="rounded-lg bg-rose-950/90 p-1.5 text-rose-200 hover:bg-rose-800 cursor-pointer"
                    title="Stop camera"
                  >
                    <CameraOff className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {cameraError && <p className="text-xs text-rose-400">{cameraError}</p>}

          {/* Controls */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleToggleLiveWebSocket()}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                liveStatus === 'connected'
                  ? 'bg-emerald-500 text-stone-950'
                  : 'bg-stone-800 text-stone-100 hover:bg-stone-700'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              {liveStatus === 'connected'
                ? 'Live Connected (Stop)'
                : liveStatus === 'connecting'
                  ? 'Connecting...'
                  : 'Gemini Live Voice'}
            </button>

            <button
              type="button"
              disabled={!cameraOn}
              onClick={() => setAutoPanWatch((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer disabled:opacity-40 ${
                autoPanWatch
                  ? 'bg-orange-500 text-stone-950'
                  : 'bg-stone-800 text-stone-100 hover:bg-stone-700'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {autoPanWatch ? 'Stop Pan-Watch' : 'Auto Pan-Watch'}
            </button>

            {liveStatus === 'connected' && (
              <button
                type="button"
                onClick={() => void handleToggleMic()}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
                  micOn
                    ? 'bg-rose-500 text-white'
                    : 'bg-stone-800 text-stone-200 hover:bg-stone-700'
                }`}
              >
                {micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                {micOn ? 'Mic Live (Mute)' : 'Enable Mic'}
              </button>
            )}

            <button
              type="button"
              disabled={!cameraOn || analyzingFrame}
              onClick={() => void handleCheckPanOnce()}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500/20 border border-amber-500/30 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/30 disabled:opacity-40 cursor-pointer ${
                liveStatus === 'connected' ? '' : 'col-span-2'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              {analyzingFrame ? 'Inspecting Pan...' : 'Snap & Inspect Stove Now'}
            </button>
          </div>

          {liveDetail && (
            <p className="text-[11px] text-stone-400">{liveDetail}</p>
          )}

          {panObservation && (
            <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-2.5 text-xs text-orange-100">
              <strong className="text-orange-300">Pan Observation: </strong>
              {panObservation}
            </div>
          )}
        </div>
      )}

      {/* CHAT THREAD */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3.5 max-h-[340px] min-h-[220px]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-orange-500 text-stone-950 font-medium'
                  : 'bg-stone-800/90 text-stone-100 border border-stone-700/60'
              }`}
            >
              {m.imageDataUrl && (
                <div className="mb-2 space-y-1">
                  <img
                    src={m.imageDataUrl}
                    alt={m.imageName || 'Attached image'}
                    className="max-h-44 rounded-lg object-contain bg-stone-950/60"
                  />
                  {m.imageName && (
                    <div className="text-[10px] opacity-75">
                      {getMediaBadgeLabel(m.imageDataUrl)} · {m.imageName}
                    </div>
                  )}
                </div>
              )}
              <div className="whitespace-pre-wrap">
                {m.text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                  part.startsWith('**') && part.endsWith('**') ? (
                    <strong key={idx}>{part.slice(2, -2)}</strong>
                  ) : (
                    <span key={idx}>{part}</span>
                  ),
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-stone-400 animate-pulse">Chef is thinking...</div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Doubts */}
      <div className="flex gap-1.5 overflow-x-auto border-t border-stone-800/70 px-3 py-2">
        {QUICK_DOUBTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void handleSendChat(q, cameraOn)}
            className="shrink-0 rounded-full border border-stone-700 bg-stone-800/60 px-2.5 py-1 text-[11px] text-stone-300 hover:border-orange-400 hover:text-orange-200 cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Pending GIF/PNG Attachment Preview */}
      {pendingAttachment && (
        <div className="flex items-center justify-between gap-2 border-t border-stone-800 bg-stone-900/95 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={pendingAttachment.dataUrl}
              alt={pendingAttachment.name}
              className="h-10 w-10 rounded-lg object-cover border border-stone-700 shrink-0"
            />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-stone-100">
                {pendingAttachment.name}
              </div>
              <div className="text-[10px] text-orange-300">
                {getMediaBadgeLabel(pendingAttachment.dataUrl)} ready to send
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPendingAttachment(null)}
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-800 hover:text-rose-300 cursor-pointer"
            aria-label="Remove attached image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {attachmentError && (
        <div className="border-t border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-300">
          {attachmentError}
        </div>
      )}

      {/* Chat Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (liveStatus === 'connected') {
            liveSessionRef.current?.sendTextPrompt(input);
            setInput('');
          } else {
            void handleSendChat(undefined, cameraOn);
          }
        }}
        className="flex items-center gap-2 border-t border-stone-800 bg-stone-950/70 p-2.5"
      >
        <input
          ref={chatFileInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_INPUT}
          className="hidden"
          aria-label="Attach GIF or PNG to chat"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setAttachmentError('');
            void readImageFileAsDataUrl(file)
              .then((dataUrl) => setPendingAttachment({ dataUrl, name: file.name }))
              .catch((err) =>
                setAttachmentError(err instanceof Error ? err.message : 'Failed to attach image'),
              );
          }}
        />
        <button
          type="button"
          onClick={() => chatFileInputRef.current?.click()}
          title="Attach GIF or PNG"
          aria-label="Attach GIF or PNG"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-stone-800 bg-stone-900 text-stone-300 hover:border-orange-500 hover:text-orange-300 cursor-pointer"
        >
          <ImagePlus className="h-4 w-4" />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            pendingAttachment
              ? 'Add a question about this GIF/PNG...'
              : cameraOn
                ? 'Ask with live camera view attached...'
                : `Ask doubt about ${dish.name}...`
          }
          className="flex-1 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={(!input.trim() && !pendingAttachment) || loading}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500 text-stone-950 hover:bg-orange-400 disabled:opacity-40 cursor-pointer"
          aria-label="Send message"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </aside>
  );
}
