export type AuthPreference = 'auto' | 'api-key' | 'google-oauth';

export interface GoogleUserProfile {
  sub: string;
  name: string;
  email: string;
  picture?: string;
}

export interface GoogleAuthSession {
  user: GoogleUserProfile;
  accessToken: string;
  expiresAt: number;
  hasGeminiScope: boolean;
}

export interface ResolvedAiCredential {
  mode: 'api-key' | 'google-oauth' | 'none';
  apiKey?: string;
  accessToken?: string;
  label: string;
}
