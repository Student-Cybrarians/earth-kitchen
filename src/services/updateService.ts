import { Capacitor, registerPlugin } from '@capacitor/core';
import {
  APP_VERSION,
  GITHUB_LATEST_RELEASE_API,
  GITHUB_REPO_URL,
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
  errorMessage?: string;
}

export interface NativeInstallResult {
  started?: boolean;
  needsPermission?: boolean;
  message?: string;
}

interface AppUpdaterPlugin {
  canInstallPackages(): Promise<{ allowed: boolean }>;
  openInstallPermissionSettings(): Promise<void>;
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

export async function checkGitHubReleaseUpdate(): Promise<UpdateCheckResult> {
  try {
    const res = await fetch(GITHUB_LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });

    if (res.status === 404) {
      return {
        status: 'no-releases-yet',
        currentVersion: APP_VERSION,
        latestVersion: APP_VERSION,
        releaseUrl: `${GITHUB_REPO_URL}/releases`,
        releaseNotes:
          'No tagged GitHub Release has been published yet. Tag a release (e.g., v1.0.1) in Student-Cybrarians/earth-kitchen to publish auto-updates.',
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

    const hasUpdate = isNewerVersion(latestVersion, APP_VERSION);

    return {
      status: hasUpdate ? 'update-available' : 'up-to-date',
      currentVersion: APP_VERSION,
      latestVersion,
      releaseUrl: data.html_url || `${GITHUB_REPO_URL}/releases`,
      releaseNotes: data.body?.trim() || data.name || 'Latest EarthKitchen release',
      publishedAt: data.published_at,
      apkDownloadUrl: apkAsset?.browser_download_url,
      apkFileName: apkAsset?.name,
      apkSizeBytes: apkAsset?.size,
      sha256Expected,
    };
  } catch (err) {
    return {
      status: 'error',
      currentVersion: APP_VERSION,
      latestVersion: APP_VERSION,
      releaseUrl: `${GITHUB_REPO_URL}/releases`,
      releaseNotes: '',
      errorMessage: err instanceof Error ? err.message : 'Unable to reach update server',
    };
  }
}
