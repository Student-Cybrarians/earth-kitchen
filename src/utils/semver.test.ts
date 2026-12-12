import { describe, expect, it } from 'vitest';
import { selectBestApkAsset } from '../services/updateService';
import { compareSemver, isNewerVersion } from './semver';

describe('semver & APK update selection', () => {
  it('compares semantic versions accurately', () => {
    expect(compareSemver('v1.0.1', '1.0.0')).toBe(1);
    expect(compareSemver('1.2.0', '1.10.0')).toBe(-1);
    expect(compareSemver('v2.0.0', '2.0.0')).toBe(0);
    expect(isNewerVersion('v1.1.0', '1.0.9')).toBe(true);
    expect(isNewerVersion('1.0.0', '1.0.0')).toBe(false);
  });

  it('prefers signed release APK assets over debug APKs', () => {
    const picked = selectBestApkAsset([
      { name: 'EarthKitchen-debug.apk', browser_download_url: 'https://example.com/debug.apk', size: 10 },
      { name: 'EarthKitchen-release.apk', browser_download_url: 'https://example.com/rel.apk', size: 8 },
    ]);
    expect(picked?.name).toBe('EarthKitchen-release.apk');
  });
});
