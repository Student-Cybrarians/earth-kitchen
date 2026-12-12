import { describe, expect, it } from 'vitest';
import type { GoogleAuthSession } from '../types/auth';
import {
  DEFAULT_GOOGLE_CLIENT_ID,
  parseOAuthHash,
  resolveAiCredential,
} from './googleAuthService';

const mockGoogleSession: GoogleAuthSession = {
  user: {
    sub: '123',
    name: 'Asha Chef',
    email: 'asha@gmail.com',
  },
  accessToken: 'ya29.mock-token',
  expiresAt: Date.now() + 3600_000,
  hasGeminiScope: true,
};

describe('resolveAiCredential', () => {
  it('allows guest users without login to use their own API key', () => {
    const res = resolveAiCredential({
      apiKey: 'AIzaTest123',
      googleSession: null,
      preference: 'auto',
    });
    expect(res.mode).toBe('api-key');
    expect(res.apiKey).toBe('AIzaTest123');
  });

  it('uses Google OAuth token when signed in without an API key', () => {
    const res = resolveAiCredential({
      apiKey: '',
      googleSession: mockGoogleSession,
      preference: 'auto',
    });
    expect(res.mode).toBe('google-oauth');
    expect(res.accessToken).toBe('ya29.mock-token');
  });

  it('supports optional API key override even after Google login, and lets user switch back to Google OAuth', () => {
    const autoOverride = resolveAiCredential({
      apiKey: 'AIzaOptionalOverride',
      googleSession: mockGoogleSession,
      preference: 'auto',
    });
    expect(autoOverride.mode).toBe('api-key');
    expect(autoOverride.apiKey).toBe('AIzaOptionalOverride');

    const preferGoogle = resolveAiCredential({
      apiKey: 'AIzaOptionalOverride',
      googleSession: mockGoogleSession,
      preference: 'google-oauth',
    });
    expect(preferGoogle.mode).toBe('google-oauth');
    expect(preferGoogle.accessToken).toBe('ya29.mock-token');
  });

  it('preconfigures the universal Google Web Client ID and parses APK OAuth deep-link hashes', () => {
    expect(DEFAULT_GOOGLE_CLIENT_ID).toContain('.apps.googleusercontent.com');
    const parsed = parseOAuthHash(
      'io.github.studentcybrarians.earthkitchen://oauth#access_token=ya29.apk&expires_in=3600&scope=openid%20email',
    );
    expect(parsed.access_token).toBe('ya29.apk');
    expect(parsed.expires_in).toBe(3600);
    expect(parsed.scope).toBe('openid email');
  });
});
