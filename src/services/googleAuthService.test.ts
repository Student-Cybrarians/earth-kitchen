import { describe, expect, it } from 'vitest';
import type { GoogleAuthSession } from '../types/auth';
import { resolveAiCredential } from './googleAuthService';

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
});
