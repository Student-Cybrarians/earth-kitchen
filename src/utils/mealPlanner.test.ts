import { beforeEach, describe, expect, it } from 'vitest';
import { CURATED_DISHES } from '../data/dishes';
import { adConfig } from './adConfig';
import {
  buildAutoBalancedWeek,
  collectWeeklyGroceryItems,
  computeDayNutrition,
} from './mealPlanner';

describe('weekly meal planner, nutrition calculator & adConfig', () => {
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

  it('auto-fills a full 7-day meal plan and computes daily nutrition accurately', () => {
    expect(CURATED_DISHES.length).toBeGreaterThanOrEqual(32);
    const plan = buildAutoBalancedWeek(CURATED_DISHES, 'All');
    expect(Object.keys(plan)).toHaveLength(7);
    expect(plan.Mon.breakfast).toBeDefined();
    expect(plan.Mon.lunch).toBeDefined();
    expect(plan.Mon.dinner).toBeDefined();

    const dishMap = new Map(CURATED_DISHES.map((d) => [d.id, d]));
    const monMacros = computeDayNutrition({
      day: 'Mon',
      plan,
      dishMap,
      macroMode: 'protein',
      spiceLevel: 'authentic',
    });
    expect(monMacros.calories).toBeGreaterThan(500);
    expect(monMacros.proteinG).toBeGreaterThan(30);

    const grocery = collectWeeklyGroceryItems({
      plan,
      dishMap,
      macroMode: 'none',
      spiceLevel: 'authentic',
    });
    expect(grocery.length).toBeGreaterThan(25);
  });

  it('persists sponsor/ad-free configuration cleanly', () => {
    const saved = adConfig.set({
      adsEnabled: false,
      admobBannerUnitId: 'ca-app-pub-test/123',
      adsenseClientId: '',
    });
    expect(saved.adsEnabled).toBe(false);
    expect(saved.admobBannerUnitId).toBe('ca-app-pub-test/123');
    expect(adConfig.get().adsEnabled).toBe(false);
  });
});
