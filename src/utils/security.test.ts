import { beforeEach, describe, expect, it } from 'vitest';
import { getActiveUserIdentity, historyDb } from './historyDb';
import {
  checkClientRateLimit,
  resetRateLimitBuckets,
  sanitizeExternalUrl,
  sanitizeUserText,
} from './security';

describe('security utilities', () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });

  it('allows only allowlisted HTTPS external URLs and blocks unsafe schemes/hosts', () => {
    expect(sanitizeExternalUrl('https://github.com/Student-Cybrarians/earth-kitchen')).toBe(
      'https://github.com/Student-Cybrarians/earth-kitchen',
    );
    expect(sanitizeExternalUrl('https://student-cybrarians.github.io/earth-kitchen/')).toBe(
      'https://student-cybrarians.github.io/earth-kitchen/',
    );
    expect(sanitizeExternalUrl('http://github.com/Student-Cybrarians/earth-kitchen')).toBeNull();
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('https://evil.example.com/payload.apk')).toBeNull();
  });

  it('strips ASCII control characters and enforces maximum length on user text', () => {
    expect(sanitizeUserText('  Masala \u0000Dosa\u0007 recipe  ')).toBe('Masala Dosa recipe');
    expect(sanitizeUserText('a'.repeat(50), 12)).toHaveLength(12);
  });

  it('enforces client-side rate limits per bucket', () => {
    expect(checkClientRateLimit('test_bucket', 2, 60_000)).toBe(true);
    expect(checkClientRateLimit('test_bucket', 2, 60_000)).toBe(true);
    expect(checkClientRateLimit('test_bucket', 2, 60_000)).toBe(false);
  });
});

describe('user history database & identity scoping', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });
  });

  it('derives distinct user identities for guest vs Google OAuth user', () => {
    expect(getActiveUserIdentity(null)).toEqual({
      userId: 'guest',
      userName: 'Guest Cook',
    });

    expect(
      getActiveUserIdentity({
        accessToken: 'tok',
        expiresAt: Date.now() + 60_000,
        hasGeminiScope: true,
        user: {
          sub: 'sub-123',
          email: 'cook@example.com',
          name: 'Asha',
        },
      }),
    ).toEqual({
      userId: 'google:sub-123',
      userName: 'Asha',
      userEmail: 'cook@example.com',
    });
  });

  it('records, lists, summarizes, and clears per-user history entries via fallback store', async () => {
    await historyDb.recordEvent({
      userId: 'google:u1',
      userName: 'Asha',
      eventType: 'dish_opened',
      dishId: 'bisi-bele-bath',
      dishName: 'Bisi Bele Bath',
    });
    await historyDb.recordEvent({
      userId: 'guest',
      userName: 'Guest Cook',
      eventType: 'step_completed',
      dishId: 'idli',
      dishName: 'Idli',
    });

    const u1Rows = await historyDb.listByUser('google:u1');
    expect(u1Rows).toHaveLength(1);
    expect(u1Rows[0].dishName).toBe('Bisi Bele Bath');

    const summary = await historyDb.listAllUsersSummary();
    expect(summary).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ userId: 'google:u1', count: 1 }),
        expect.objectContaining({ userId: 'guest', count: 1 }),
      ]),
    );

    await historyDb.clearForUser('google:u1');
    expect(await historyDb.listByUser('google:u1')).toHaveLength(0);
    expect(await historyDb.listByUser('guest')).toHaveLength(1);
  });
});
