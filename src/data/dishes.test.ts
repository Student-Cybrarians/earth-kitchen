import { describe, expect, it } from 'vitest';
import { CURATED_DISHES } from './dishes';
import { WORLD_ATLAS } from './geography';
import type { ContinentId, IndiaZone } from '../types/culinary';

describe('Global & Indian Culinary Atlas coverage', () => {
  it('covers all 6 inhabited continents with curated dishes', () => {
    const expectedContinents: ContinentId[] = [
      'Asia',
      'Europe',
      'Africa',
      'North America',
      'South America',
      'Oceania',
    ];
    for (const c of expectedContinents) {
      expect(CURATED_DISHES.some((d) => d.continent === c)).toBe(true);
      expect(WORLD_ATLAS.some((a) => a.id === c)).toBe(true);
    }
  });

  it('covers all 4 Indian culinary zones (North, South, East, West) with multiple dishes', () => {
    const zones: IndiaZone[] = ['North', 'South', 'East', 'West'];
    for (const z of zones) {
      const count = CURATED_DISHES.filter((d) => d.country === 'India' && d.indiaZone === z).length;
      expect(count).toBeGreaterThanOrEqual(3);
    }
  });

  it('ensures every curated dish has steps, cookingMethods, and all 3 macroVariants', () => {
    for (const dish of CURATED_DISHES) {
      expect(dish.steps.length).toBeGreaterThanOrEqual(3);
      expect(dish.cookingMethods.length).toBeGreaterThanOrEqual(1);
      expect(dish.macroVariants.protein).toBeDefined();
      expect(dish.macroVariants.carbs).toBeDefined();
      expect(dish.macroVariants.mix).toBeDefined();
    }
  });
});
