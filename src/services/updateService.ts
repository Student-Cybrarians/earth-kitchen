import { Capacitor, registerPlugin } from '@capacitor/core';
import {
  APP_VERSION,
  APP_VERSION_CODE,
  GITHUB_LATEST_RELEASE_API,
  GITHUB_REPO_URL,
  OTA_MANIFEST_URL,
} from '../config/appMeta';
import { isNewerVersion } from '../utils/semver';

export interface GitHubReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
  digest?: string;
}

export interface GitHubReleasePayload {
  tag_name: string;
  name: string;
  body?: string;
  html_url: string;
  published_at?: string;
  assets: GitHubReleaseAsset[];
}

export interface OtaFileEntry {
  path: string;
  sha256: string;
}

export interface OtaManifestPayload {
  version: string;
  minNativeVersionCode: number;
  builtAt: string;
  baseUrl: string;
  files: OtaFileEntry[];
}

export interface UpdateCheckResult {
  status: 'up-to-date' | 'update-available' | 'no-releases-yet' | 'error';
  currentVersion: string;
  latestVersion: string;
  releaseUrl: string;
  releaseNotes: string;
  publishedAt?: string;
  apkDownloadUrl?: string;
  apkFileName?: string;
  apkSizeBytes?: number;
  sha256Expected?: string;
  otaManifest?: OtaManifestPayload;
  otaAvailable?: boolean;
  errorMessage?: string;
}

export interface NativeInstallResult {
  started?: boolean;
  applied?: boolean;
  needsPermission?: boolean;
  message?: string;
}

interface AppUpdaterPlugin {
  canInstallPackages(): Promise<{ allowed: boolean }>;
  openInstallPermissionSettings(): Promise<void>;
  getActiveOtaVersion(): Promise<{ version: string | null; nativeVersionCode?: number }>;
  applyOtaBundle(options: {
    version: string;
    baseUrl: string;
    files: OtaFileEntry[];
  }): Promise<NativeInstallResult>;
  downloadAndInstallApk(options: {
    url: string;
    fileName: string;
    sha256?: string;
  }): Promise<NativeInstallResult>;
  addListener(
    eventName: 'updateProgress',
    listenerFunc: (data: { progress: number; status: string }) => void,
  ): Promise<{ remove: () => Promise<void> }>;
}

export const AppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function selectBestApkAsset(assets: GitHubReleaseAsset[]): GitHubReleaseAsset | undefined {
  const apks = assets.filter((a) => a.name.toLowerCase().endsWith('.apk'));
  if (apks.length === 0) return undefined;
  return (
    apks.find((a) => a.name.toLowerCase().includes('release')) ??
    apks.find((a) => a.name.toLowerCase().includes('signed')) ??
    apks[0]
  );
}

export async function parseSha256ForAsset(
  assets: GitHubReleaseAsset[],
  assetName: string,
): Promise<string | undefined> {
  const sumAsset = assets.find((a) => a.name.toUpperCase().includes('SHA256'));
  if (!sumAsset) return undefined;
  try {
    const res = await fetch(sumAsset.browser_download_url);
    if (!res.ok) return undefined;
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    for (const line of lines) {
      if (line.includes(assetName)) {
        const hash = line.trim().split(/\s+/)[0];
        if (hash && /^[a-fA-F0-9]{64}$/.test(hash)) {
          return hash.toLowerCase();
        }
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export async function checkOtaManifest(
  currentEffectiveVersion: string,
  nativeVersionCode: number = APP_VERSION_CODE,
): Promise<OtaManifestPayload | null> {
  try {
    const res = await fetch(`${OTA_MANIFEST_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const manifest = (await res.json()) as OtaManifestPayload;
    if (
      manifest.version &&
      Array.isArray(manifest.files) &&
      manifest.files.length > 0 &&
      manifest.minNativeVersionCode <= nativeVersionCode &&
      isNewerVersion(manifest.version, currentEffectiveVersion)
    ) {
      return manifest;
    }
    return null;
  } catch {
    return null;
  }
}

export async function checkGitHubReleaseUpdate(): Promise<UpdateCheckResult> {
  let activeVersion = APP_VERSION;
  let installedNativeVersionCode = APP_VERSION_CODE;
  if (isNativeAndroid()) {
    try {
      const otaState = await AppUpdater.getActiveOtaVersion();
      if (otaState.version && isNewerVersion(otaState.version, activeVersion)) {
        activeVersion = otaState.version;
      }
      if (typeof otaState.nativeVersionCode === 'number' && otaState.nativeVersionCode > 0) {
        installedNativeVersionCode = otaState.nativeVersionCode;
      }
    } catch {
      // Ignore if running older native shell
    }
  }

  const otaManifest = await checkOtaManifest(activeVersion, installedNativeVersionCode);

  try {
    const res = await fetch(GITHUB_LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });

    if (res.status === 404) {
      return {
        status: otaManifest ? 'update-available' : 'no-releases-yet',
        currentVersion: activeVersion,
        latestVersion: otaManifest?.version ?? activeVersion,
        releaseUrl: `${GITHUB_REPO_URL}/releases`,
        releaseNotes: otaManifest
          ? `Silent OTA web bundle v${otaManifest.version} is ready (no APK reinstall needed).`
          : 'No tagged GitHub Release has been published yet.',
        otaManifest: otaManifest ?? undefined,
        otaAvailable: Boolean(otaManifest),
      };
    }

    if (!res.ok) {
      throw new Error(`GitHub API returned ${res.status}`);
    }

    const data = (await res.json()) as GitHubReleasePayload;
    const latestVersion = data.tag_name.replace(/^v/i, '');
    const apkAsset = selectBestApkAsset(data.assets ?? []);
    const digestSha = apkAsset?.digest?.startsWith('sha256:')
      ? apkAsset.digest.slice('sha256:'.length).toLowerCase()
      : undefined;
    const sha256Expected =
      digestSha ??
      (apkAsset && isNativeAndroid()
        ? await parseSha256ForAsset(data.assets ?? [], apkAsset.name)
        : undefined);

    const hasNewRelease = isNewerVersion(latestVersion, activeVersion);
    const hasUpdate = Boolean(otaManifest) || hasNewRelease;

    return {
      status: hasUpdate ? 'update-available' : 'up-to-date',
      currentVersion: activeVersion,
      latestVersion: otaManifest?.version ?? latestVersion,
      releaseUrl: data.html_url || `${GITHUB_REPO_URL}/releases`,
      releaseNotes: data.body?.trim() || data.name || 'Latest EarthKitchen release',
      publishedAt: data.published_at,
      apkDownloadUrl: apkAsset?.browser_download_url,
      apkFileName: apkAsset?.name,
      apkSizeBytes: apkAsset?.size,
      sha256Expected,
      otaManifest: otaManifest ?? undefined,
      otaAvailable: Boolean(otaManifest),
    };
  } catch (err) {
    if (otaManifest) {
      return {
        status: 'update-available',
        currentVersion: activeVersion,
        latestVersion: otaManifest.version,
        releaseUrl: `${GITHUB_REPO_URL}/releases`,
        releaseNotes: `Silent OTA bundle v${otaManifest.version} ready to apply without reinstalling APK.`,
        otaManifest,
        otaAvailable: true,
      };
    }
    return {
      status: 'error',
      currentVersion: activeVersion,
      latestVersion: activeVersion,
      releaseUrl: `${GITHUB_REPO_URL}/releases`,
      releaseNotes: '',
      errorMessage: err instanceof Error ? err.message : 'Unable to reach update server',
    };
  }
}
