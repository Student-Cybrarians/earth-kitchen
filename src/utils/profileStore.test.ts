import { beforeEach, describe, expect, it } from 'vitest';
import type { GoogleAuthSession } from '../types/auth';
import { historyDb } from './historyDb';
import { profileStore } from './profileStore';

function makeSession(sub: string, name: string, email: string): GoogleAuthSession {
  return {
    accessToken: 'tok',
    expiresAt: Date.now() + 3600_000,
    hasGeminiScope: true,
    user: { sub, name, email },
  };
}

describe('profileStore & cross-login preservation', () => {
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

  it('preserves user profile edits, favorites & pantry across repeated Google logins', () => {
    const sess = makeSession('u-42', 'Asha Rao', 'asha@example.com');
    const first = profileStore.upsertOnLogin(sess);
    expect(first.loginCount).toBe(1);

    profileStore.updateProfile(first.userId, {
      nickname: 'Chef Asha',
      homeState: 'Karnataka',
      bio: 'Bisi Bele Bath fan',
      preferredDiet: 'Veg',
    });
    profileStore.syncWorkspaceState(first.userId, {
      favorites: ['in-south-masala-dosa'],
      pantryIds: ['veg-onion', 'dal-toor'],
      defaultMacroMode: 'protein',
    });

    // Re-login later restores custom edits & increments loginCount cleanly
    const second = profileStore.upsertOnLogin(sess);
    expect(second.loginCount).toBe(2);
    expect(second.nickname).toBe('Chef Asha');
    expect(second.homeState).toBe('Karnataka');
    expect(second.favorites).toEqual(['in-south-masala-dosa']);
    expect(second.pantryIds).toEqual(['veg-onion', 'dal-toor']);
    expect(second.defaultMacroMode).toBe('protein');
  });

  it('merges guest cooking history into logged-in account without losing existing history', async () => {
    await historyDb.recordEvent({
      userId: 'google:u-42',
      userName: 'Asha Rao',
      eventType: 'dish_opened',
      dishId: 'd1',
      dishName: 'Rogan Josh',
    });
    await historyDb.recordEvent({
      userId: 'guest',
      userName: 'Guest Cook',
      eventType: 'step_completed',
      dishId: 'd2',
      dishName: 'Masala Dosa',
    });

    const merged = await historyDb.mergeGuestIntoUser(
      'google:u-42',
      'Asha Rao',
      'asha@example.com',
    );
    expect(merged).toBe(1);

    const userHistory = await historyDb.listByUser('google:u-42');
    expect(userHistory).toHaveLength(2);
    expect(await historyDb.listByUser('guest')).toHaveLength(0);
  });

  it('saves sanitized feedback with bounded rating and supports JSON backup/restore', async () => {
    const fb = profileStore.saveFeedback({
      userId: 'google:u-42',
      userName: 'Chef Asha',
      category: 'feature',
      rating: 9,
      message: '  Add coastal Karnataka dishes\u0000  ',
      appVersion: '1.4.0',
      platform: 'android',
    });
    expect(fb.rating).toBe(5);
    expect(fb.message).toBe('Add coastal Karnataka dishes');
    expect(profileStore.listFeedback('google:u-42')).toHaveLength(1);

    const profile = profileStore.getProfile('google:u-42');
    const rawBackup = profileStore.buildBackupJson(profile, [
      {
        id: 'backup-1',
        userId: 'google:u-42',
        userName: 'Chef Asha',
        eventType: 'dish_opened',
        dishId: 'in-south-masala-dosa',
        dishName: 'Masala Dosa',
        timestamp: 1000,
      },
    ]);
    const parsed = profileStore.parseBackupJson(rawBackup);
    expect(parsed).not.toBeNull();
    const imported = await historyDb.importEntries('google:u-99', parsed!.historyEntries);
    expect(imported).toBe(1);
    const restoredRows = await historyDb.listByUser('google:u-99');
    expect(restoredRows[0].dishName).toBe('Masala Dosa');
  });
});
