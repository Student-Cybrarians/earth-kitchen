import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GitBranch,
  Key,
  LogIn,
  LogOut,
  RefreshCw,
  Shield,
  Smartphone,
  UserCircle2,
  X,
} from 'lucide-react';
import { APP_LICENSE_NAME, APP_VERSION } from '../config/appMeta';
import {
  DEFAULT_GOOGLE_CLIENT_ID,
  signInWithGoogleOAuth,
  signOutGoogleOAuth,
} from '../services/googleAuthService';
import type {
  AuthPreference,
  GoogleAuthSession,
  ResolvedAiCredential,
} from '../types/auth';
import type { AdSettings } from '../utils/adConfig';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  googleClientId: string;
  googleSession: GoogleAuthSession | null;
  authPreference: AuthPreference;
  resolvedCredential: ResolvedAiCredential;
  textModel: string;
  liveModel: string;
  savedCount: number;
  adSettings?: AdSettings;
  onSaveAds?: (next: AdSettings) => void;
  onGoogleSessionChange: (session: GoogleAuthSession | null) => void;
  onOpenUpdates: () => void;
  onSave: (params: {
    apiKey: string;
    googleClientId: string;
    authPreference: AuthPreference;
    textModel: string;
    liveModel: string;
  }) => void;
}

export function SettingsModal({
  open,
  onClose,
  apiKey,
  googleClientId,
  googleSession,
  authPreference,
  resolvedCredential,
  textModel,
  liveModel,
  savedCount,
  adSettings,
  onSaveAds,
  onGoogleSessionChange,
  onOpenUpdates,
  onSave,
}: SettingsModalProps) {
  const [keyInput, setKeyInput] = useState(apiKey);
  const [clientIdInput, setClientIdInput] = useState(googleClientId || DEFAULT_GOOGLE_CLIENT_ID);
  const [prefInput, setPrefInput] = useState<AuthPreference>(authPreference);
  const [textModelInput, setTextModelInput] = useState(textModel);
  const [liveModelInput, setLiveModelInput] = useState(liveModel);
  const [includeGeminiScope, setIncludeGeminiScope] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showAdvancedOAuth, setShowAdvancedOAuth] = useState(false);
  const [adsEnabledInput, setAdsEnabledInput] = useState(adSettings?.adsEnabled ?? true);
  const [admobUnitInput, setAdmobUnitInput] = useState(adSettings?.admobBannerUnitId ?? '');
  const [adsenseInput, setAdsenseInput] = useState(adSettings?.adsenseClientId ?? '');
  const [showAdNetworkIds, setShowAdNetworkIds] = useState(false);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      const sess = await signInWithGoogleOAuth({
        clientId: clientIdInput,
        includeGeminiScope,
      });
      onGoogleSessionChange(sess);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleSignOut = () => {
    signOutGoogleOAuth(googleSession?.accessToken);
    onGoogleSessionChange(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-orange-400" />
            <div>
              <h2 className="text-base font-bold text-stone-100">
                Google Account, Optional API Key & AI Settings
              </h2>
              <p className="text-[11px] text-stone-400">
                Active mode: <strong className="text-emerald-300">{resolvedCredential.label}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Section 1: Optional Google Account Login */}
        <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCircle2 className="h-4 w-4 text-sky-400" />
              <span className="text-xs font-bold text-stone-100">
                1. Google Account Sign-In (Optional)
              </span>
            </div>
            {googleSession ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Signed In
              </span>
            ) : (
              <span className="rounded-full bg-stone-800 px-2 py-0.5 text-[10px] text-stone-400">
                Guest Mode
              </span>
            )}
          </div>

          {googleSession ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-800 bg-stone-900 p-3">
              <div className="flex items-center gap-3 min-w-0">
                {googleSession.user.picture ? (
                  <img
                    src={googleSession.user.picture}
                    alt={googleSession.user.name}
                    className="h-9 w-9 rounded-full border border-stone-700"
                  />
                ) : (
                  <UserCircle2 className="h-9 w-9 text-stone-400" />
                )}
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-stone-100">
                    {googleSession.user.name}
                  </div>
                  <div className="truncate text-[11px] text-stone-400">
                    {googleSession.user.email}
                  </div>
                  <div className="text-[10px] text-emerald-400">
                    {googleSession.hasGeminiScope
                      ? 'Gemini OAuth Scope Active'
                      : 'Profile Sign-In Active'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGoogleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <label className="flex items-center gap-2 text-[11px] text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeGeminiScope}
                  onChange={(e) => setIncludeGeminiScope(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-500"
                />
                Request Gemini OAuth access scope (`generative-language.retriever`)
              </label>

              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleGoogleSignIn()}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-stone-950 hover:bg-stone-200 disabled:opacity-50 cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
              </button>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowAdvancedOAuth((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-400 hover:text-stone-200 cursor-pointer"
                >
                  {showAdvancedOAuth ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                  Advanced: Custom OAuth Client ID (Optional)
                </button>
                {showAdvancedOAuth && (
                  <div className="mt-2 rounded-xl border border-stone-800 bg-stone-900/70 p-2.5 space-y-1.5">
                    <label className="block text-[11px] font-semibold text-stone-300">
                      Google OAuth Client ID Override
                    </label>
                    <input
                      type="password"
                      autoComplete="off"
                      value={clientIdInput}
                      onChange={(e) => setClientIdInput(e.target.value)}
                      placeholder="1234567890-xxxx.apps.googleusercontent.com"
                      className="w-full rounded-lg border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100 placeholder:text-stone-600 focus:border-sky-500 focus:outline-none"
                    />
                    <p className="text-[10px] text-stone-500">
                      Default app Client ID is configured securely; change only if using your own Google Cloud project.
                    </p>
                  </div>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-stone-400">
                Note: Google Sign-In authenticates your Google Account & Gemini OAuth token in-browser. Credentials are sealed with device-bound AES-GCM storage, or you can skip login and enter your own API key below.
              </p>
            </div>
          )}

          {authError && <p className="text-xs text-rose-400">{authError}</p>}
        </div>

        {/* Section 2: Optional Own Gemini API Key */}
        <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold text-stone-100">
              2. Own Gemini API Key (Works Without Login OR Optional Override After Login)
            </label>
          </div>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="AIzaSy... (optional if signed in with Google OAuth)"
            className="w-full rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 placeholder:text-stone-600 focus:border-orange-500 focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-stone-400">
              Stored locally on your device only. Get one at `aistudio.google.com`.
            </p>
            {keyInput && (
              <button
                type="button"
                onClick={() => setKeyInput('')}
                className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                Clear API Key
              </button>
            )}
          </div>

          {/* Priority Switch */}
          <div className="border-t border-stone-800/80 pt-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-300">
              <Shield className="h-3.5 w-3.5 text-orange-400" />
              Credential Priority (when both Google Login & API Key exist)
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {(
                [
                  ['auto', 'Auto (API Key → Google)'],
                  ['google-oauth', 'Prefer Google OAuth'],
                  ['api-key', 'API Key Only'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPrefInput(id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                    prefInput === id
                      ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                      : 'border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3: Models & App Meta */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">
              Chef Chat & Vision Model
            </label>
            <select
              value={textModelInput}
              onChange={(e) => setTextModelInput(e.target.value)}
              className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100"
            >
              <option value="gemini-4-hydrogen">gemini-4-hydrogen (Balanced & Fast)</option>
              <option value="gemini-4-neon">gemini-4-neon (Frontier Intelligence)</option>
              <option value="gemini-4-carbon">gemini-4-carbon (Deep Culinary Reasoning)</option>
              <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Ultra-Fast)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">
              Live WebSocket Model
            </label>
            <input
              type="text"
              value={liveModelInput}
              onChange={(e) => setLiveModelInput(e.target.value)}
              className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100"
            />
          </div>
        </div>

        {/* Section 4: Sponsor & Monetization Controls */}
        <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-stone-100">
                Culinary Sponsor Banners &amp; Monetization
              </div>
              <div className="text-[11px] text-stone-400">
                Toggle non-intrusive kitchen sponsor banners ON or switch to clean Ad-Free Studio.
              </div>
            </div>
            <input
              type="checkbox"
              checked={adsEnabledInput}
              onChange={(e) => setAdsEnabledInput(e.target.checked)}
              aria-label="Enable Sponsor Banners"
              className="h-4 w-4 accent-orange-500 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAdNetworkIds((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-400 hover:text-stone-200 cursor-pointer"
          >
            {showAdNetworkIds ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
            Publisher AdMob / AdSense Unit IDs (Optional)
          </button>

          {showAdNetworkIds && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="block text-[10px] text-stone-400 mb-1">
                  Android AdMob Banner Unit ID
                </label>
                <input
                  type="text"
                  value={admobUnitInput}
                  onChange={(e) => setAdmobUnitInput(e.target.value)}
                  placeholder="ca-app-pub-xxxx/yyyy"
                  className="w-full rounded-lg border border-stone-800 bg-stone-900 px-2.5 py-1.5 text-xs text-stone-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-stone-400 mb-1">
                  Web AdSense Client ID
                </label>
                <input
                  type="text"
                  value={adsenseInput}
                  onChange={(e) => setAdsenseInput(e.target.value)}
                  placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                  className="w-full rounded-lg border border-stone-800 bg-stone-900 px-2.5 py-1.5 text-xs text-stone-100"
                />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-2 text-xs text-stone-300">
          <div className="flex items-center gap-2 font-bold text-stone-100">
            <Smartphone className="h-4 w-4 text-emerald-400" />
            Offline Cookbook & Android APK Ready
          </div>
          <p className="text-stone-400">
            Custom AI recipes saved locally: <strong className="text-stone-200">{savedCount}</strong>. All curated Indian (N/S/E/W) & World dishes work 100% offline.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-orange-300">
            <span className="inline-flex items-center gap-1.5">
              <GitBranch className="h-3.5 w-3.5" />
              <span>
                v{APP_VERSION} · {APP_LICENSE_NAME} · <strong>Student-Cybrarians/earth-kitchen</strong>
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenUpdates();
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-stone-800 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-stone-700 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Updates & License
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-stone-700 px-4 py-2 text-xs font-semibold text-stone-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave({
                apiKey: keyInput,
                googleClientId: clientIdInput,
                authPreference: prefInput,
                textModel: textModelInput,
                liveModel: liveModelInput,
              });
              onSaveAds?.({
                adsEnabled: adsEnabledInput,
                admobBannerUnitId: admobUnitInput,
                adsenseClientId: adsenseInput,
              });
              onClose();
            }}
            className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-orange-400 cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
