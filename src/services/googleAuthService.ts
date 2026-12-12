import type {
  AuthPreference,
  GoogleAuthSession,
  GoogleUserProfile,
  ResolvedAiCredential,
} from '../types/auth';

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

export const DEFAULT_GOOGLE_CLIENT_ID =
  (import.meta.env.VITE_GOOGLE_OAUTH_CLIENT_ID as string | undefined)?.trim() ?? '';

interface TokenResponse {
  access_token?: string;
  expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
}

interface GoogleGlobal {
  accounts?: {
    oauth2?: {
      initTokenClient: (config: {
        client_id: string;
        scope: string;
        callback: (res: TokenResponse) => void;
        error_callback?: (err: { message?: string; type?: string }) => void;
      }) => { requestAccessToken: (opts?: { prompt?: string }) => void };
      revoke?: (token: string, cb?: () => void) => void;
    };
  };
}

let gisLoadPromise: Promise<void> | null = null;

export function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In requires a browser environment.'));
  }
  const win = window as unknown as { google?: GoogleGlobal };
  if (win.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (gisLoadPromise) return gisLoadPromise;

  gisLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () =>
        reject(new Error('Failed to load Google Identity Services.')),
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoadPromise = null;
      reject(new Error('Could not load Google Sign-In script (check internet connection).'));
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}

export async function signInWithGoogleOAuth(options: {
  clientId: string;
  includeGeminiScope: boolean;
}): Promise<GoogleAuthSession> {
  const clientId = options.clientId.trim();
  if (!clientId) {
    throw new Error(
      'Enter a Google OAuth Client ID first (Web application client ID from Google Cloud Console).',
    );
  }

  await loadGoogleIdentityScript();
  const win = window as unknown as { google?: GoogleGlobal };
  const oauth2 = win.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Google OAuth client did not initialize.');
  }

  const scopes = ['openid', 'email', 'profile'];
  if (options.includeGeminiScope) {
    scopes.push('https://www.googleapis.com/auth/generative-language.retriever');
  }

  const tokenRes = await new Promise<TokenResponse>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: scopes.join(' '),
      callback: (resp) => {
        if (resp.error || !resp.access_token) {
          reject(new Error(resp.error_description || resp.error || 'Google sign-in cancelled.'));
          return;
        }
        resolve(resp);
      },
      error_callback: (err) => {
        reject(new Error(err.message || err.type || 'Google Sign-In popup blocked or closed.'));
      },
    });
    client.requestAccessToken({ prompt: 'consent' });
  });

  const accessToken = tokenRes.access_token!;
  const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!profileRes.ok) {
    throw new Error('Signed in, but failed to fetch Google profile info.');
  }
  const user = (await profileRes.json()) as GoogleUserProfile;
  const expiresInSec = Number(tokenRes.expires_in ?? 3600);

  return {
    user,
    accessToken,
    expiresAt: Date.now() + expiresInSec * 1000,
    hasGeminiScope: Boolean(
      tokenRes.scope?.includes('generative-language') || options.includeGeminiScope,
    ),
  };
}

export function signOutGoogleOAuth(accessToken?: string): void {
  if (!accessToken || typeof window === 'undefined') return;
  const win = window as unknown as { google?: GoogleGlobal };
  win.google?.accounts?.oauth2?.revoke?.(accessToken);
}

export function resolveAiCredential(params: {
  apiKey: string;
  googleSession: GoogleAuthSession | null;
  preference: AuthPreference;
}): ResolvedAiCredential {
  const cleanKey = params.apiKey.trim();
  const validOAuth =
    params.googleSession &&
    params.googleSession.accessToken &&
    params.googleSession.expiresAt > Date.now() + 15_000 &&
    params.googleSession.hasGeminiScope
      ? params.googleSession
      : null;

  if (params.preference === 'api-key') {
    return cleanKey
      ? { mode: 'api-key', apiKey: cleanKey, label: 'Custom Gemini API Key' }
      : { mode: 'none', label: 'No API Key' };
  }

  if (params.preference === 'google-oauth') {
    if (validOAuth) {
      return {
        mode: 'google-oauth',
        accessToken: validOAuth.accessToken,
        label: `Google (${validOAuth.user.email})`,
      };
    }
    return cleanKey
      ? { mode: 'api-key', apiKey: cleanKey, label: 'Fallback API Key' }
      : { mode: 'none', label: 'Sign in or add API Key' };
  }

  // 'auto': prefer optional API key if provided, otherwise use Google OAuth token
  if (cleanKey) {
    return {
      mode: 'api-key',
      apiKey: cleanKey,
      label: params.googleSession
        ? `${params.googleSession.user.name.split(' ')[0]} · Custom API Key`
        : 'Custom Gemini API Key',
    };
  }

  if (validOAuth) {
    return {
      mode: 'google-oauth',
      accessToken: validOAuth.accessToken,
      label: `Google (${validOAuth.user.email})`,
    };
  }

  return { mode: 'none', label: 'Add Key or Sign In' };
}
