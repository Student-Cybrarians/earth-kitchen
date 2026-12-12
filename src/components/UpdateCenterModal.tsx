import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import {
  APP_LICENSE_NAME,
  APP_LICENSE_TEXT,
  APP_NAME,
  APP_VERSION,
  GITHUB_OWNER,
  GITHUB_REPO,
} from '../config/appMeta';
import type { UpdateCheckResult } from '../services/updateService';

interface UpdateCenterModalProps {
  open: boolean;
  onClose: () => void;
  isNativeAndroid: boolean;
  pwaNeedRefresh: boolean;
  autoCheckUpdates: boolean;
  autoInstallUpdates: boolean;
  onToggleAutoCheck: (v: boolean) => void;
  onToggleAutoInstall: (v: boolean) => void;
  checking: boolean;
  lastCheckedAt: number;
  releaseCheck: UpdateCheckResult | null;
  installProgress: number | null;
  installStatus: string;
  needsUnknownSourcePermission: boolean;
  onCheckNow: () => void;
  onInstallPwaUpdate: () => void;
  onInstallApkUpdate: () => void;
  onOpenInstallPermission: () => void;
}

export function UpdateCenterModal({
  open,
  onClose,
  isNativeAndroid,
  pwaNeedRefresh,
  autoCheckUpdates,
  autoInstallUpdates,
  onToggleAutoCheck,
  onToggleAutoInstall,
  checking,
  lastCheckedAt,
  releaseCheck,
  installProgress,
  installStatus,
  needsUnknownSourcePermission,
  onCheckNow,
  onInstallPwaUpdate,
  onInstallApkUpdate,
  onOpenInstallPermission,
}: UpdateCenterModalProps) {
  const [tab, setTab] = useState<'updates' | 'license'>('updates');

  if (!open) return null;

  const hasApkUpdate = releaseCheck?.status === 'update-available';
  const lastCheckedText = lastCheckedAt
    ? new Date(lastCheckedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Not checked yet';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <div>
              <h2 className="text-base font-bold text-stone-100">
                Updates, Integrity & License
              </h2>
              <p className="text-[11px] text-stone-400">
                {APP_NAME} v{APP_VERSION} · {isNativeAndroid ? 'Android APK' : 'Web / PWA'} ·{' '}
                {GITHUB_OWNER}/{GITHUB_REPO}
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

        {/* Tabs */}
        <div className="inline-flex rounded-xl border border-stone-800 bg-stone-950 p-1">
          <button
            type="button"
            onClick={() => setTab('updates')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'updates' ? 'bg-orange-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Updates & Auto-Install
          </button>
          <button
            type="button"
            onClick={() => setTab('license')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'license' ? 'bg-orange-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            {APP_LICENSE_NAME}
          </button>
        </div>

        {tab === 'updates' ? (
          <div className="space-y-4">
            {/* Auto Update Switches */}
            <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-3.5 space-y-2.5">
              <label className="flex items-center justify-between gap-3 text-xs cursor-pointer">
                <div>
                  <div className="font-semibold text-stone-100">
                    Auto-Check Every 15 Minutes & On Launch
                  </div>
                  <div className="text-[11px] text-stone-400">
                    Polls PWA service worker & GitHub Releases ({GITHUB_OWNER})
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoCheckUpdates}
                  onChange={(e) => onToggleAutoCheck(e.target.checked)}
                  className="h-4 w-4 accent-orange-500"
                />
              </label>

              <label className="flex items-center justify-between gap-3 border-t border-stone-800/80 pt-2.5 text-xs cursor-pointer">
                <div>
                  <div className="font-semibold text-stone-100">
                    Auto-Install Ready Updates
                  </div>
                  <div className="text-[11px] text-stone-400">
                    Automatically applies PWA updates & triggers verified APK installer when ready
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoInstallUpdates}
                  onChange={(e) => onToggleAutoInstall(e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
              </label>
            </div>

            {/* Manual Check Button & Status */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-stone-400">
                Last checked: <strong className="text-stone-200">{lastCheckedText}</strong>
              </div>
              <button
                type="button"
                disabled={checking}
                onClick={onCheckNow}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-800 px-3.5 py-2 text-xs font-bold text-stone-100 hover:bg-stone-700 disabled:opacity-50 cursor-pointer"
              >
                {checking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5 text-orange-400" />
                )}
                {checking ? 'Checking...' : 'Check for Updates Now'}
              </button>
            </div>

            {/* PWA Update Banner */}
            {pwaNeedRefresh && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-200">
                    New Web / PWA Version Ready!
                  </span>
                  <button
                    type="button"
                    onClick={onInstallPwaUpdate}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    Install & Reload Now
                  </button>
                </div>
              </div>
            )}

            {/* GitHub Release / APK Status */}
            {releaseCheck && (
              <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-stone-100">
                    <Smartphone className="h-4 w-4 text-orange-400" />
                    {hasApkUpdate
                      ? `Update Available: v${releaseCheck.latestVersion}`
                      : releaseCheck.status === 'up-to-date'
                        ? `Up to Date (v${releaseCheck.currentVersion})`
                        : releaseCheck.status === 'no-releases-yet'
                          ? 'Ready for First GitHub Release'
                          : 'Release Check Info'}
                  </div>
                  {releaseCheck.status === 'up-to-date' && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  )}
                </div>

                {releaseCheck.releaseNotes && (
                  <p className="text-xs text-stone-400 whitespace-pre-wrap">
                    {releaseCheck.releaseNotes}
                  </p>
                )}

                {releaseCheck.errorMessage && (
                  <p className="text-xs text-amber-300">{releaseCheck.errorMessage}</p>
                )}

                {releaseCheck.sha256Expected && (
                  <div className="rounded-lg bg-stone-900 px-2.5 py-1.5 text-[10px] font-mono text-emerald-300 break-all">
                    SHA-256 Verified: {releaseCheck.sha256Expected}
                  </div>
                )}

                {needsUnknownSourcePermission && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-200 space-y-2">
                    <p>
                      Android requires one-time permission to install verified APK updates directly from EarthKitchen.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenInstallPermission}
                      className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-stone-950 cursor-pointer"
                    >
                      Allow Direct Updates in Android Settings
                    </button>
                  </div>
                )}

                {installProgress !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-stone-300">
                      <span>{installStatus || 'Downloading update...'}</span>
                      <span>{installProgress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{ width: `${installProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {hasApkUpdate && releaseCheck.apkDownloadUrl && (
                    <button
                      type="button"
                      onClick={onInstallApkUpdate}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2 text-xs font-bold text-stone-950 hover:brightness-110 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {isNativeAndroid ? 'Download & Install Update' : 'Download Signed APK'}
                    </button>
                  )}

                  <a
                    href={releaseCheck.releaseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View GitHub Releases
                  </a>
                </div>
              </div>
            )}

            {/* Clean Install & Security Assurance */}
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-[11px] text-stone-300 space-y-1">
              <div className="font-bold text-emerald-300">
                Clean Signed Build & Integrity Verification
              </div>
              <p className="text-stone-400">
                Release APKs are built with R8 code minification, HTTPS-only network policy (`usesCleartextTraffic=false`), persistent keystore signing, and SHA-256 verification before launching Android’s official PackageInstaller.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-stone-800 bg-stone-950 p-4 text-xs leading-relaxed text-stone-300 whitespace-pre-wrap font-mono max-h-72 overflow-y-auto">
              {APP_LICENSE_TEXT}
            </div>
            <p className="text-[11px] text-stone-400">
              Published under the {APP_LICENSE_NAME} for {GITHUB_OWNER}/{GITHUB_REPO}. Includes bundled `LICENSE` file in both repository and GitHub Releases.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
