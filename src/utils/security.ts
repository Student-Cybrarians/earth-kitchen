const ALLOWED_EXTERNAL_HOSTS = new Set([
  'github.com',
  'api.github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'student-cybrarians.github.io',
  'aistudio.google.com',
  'console.developers.google.com',
  'wa.me',
]);

const rateLimitBuckets = new Map<string, number[]>();

/**
 * Validates that an outbound URL uses HTTPS and belongs to an expected domain
 * (blocks javascript:, data:, or open-redirect payloads).
 */
export function sanitizeExternalUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Strips control characters and caps length for user-entered prompts / notes.
 */
export function sanitizeUserText(input: string, maxLen = 2000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Client-side sliding-window rate limiter to protect API quotas and prevent
 * accidental tight loops against Gemini or GitHub APIs.
 */
export function checkClientRateLimit(
  bucketKey: string,
  maxCalls: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const prev = rateLimitBuckets.get(bucketKey) ?? [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= maxCalls) {
    rateLimitBuckets.set(bucketKey, active);
    return false;
  }
  active.push(now);
  rateLimitBuckets.set(bucketKey, active);
  return true;
}

export function resetRateLimitBuckets(): void {
  rateLimitBuckets.clear();
}
