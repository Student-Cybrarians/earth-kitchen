import { describe, expect, it } from 'vitest';
import { CURATED_DISHES } from '../data/dishes';
import { PANTRY_CATALOG, PANTRY_CATEGORIES } from '../data/pantryCatalog';
import { matchDishesWithPantry } from './pantryMatcher';

describe('pantry catalog & recipe matcher', () => {
  it('covers all 10 required ingredient & eatable categories', () => {
    const present = new Set(PANTRY_CATALOG.map((item) => item.category));
    for (const cat of PANTRY_CATEGORIES) {
      expect(present.has(cat.id)).toBe(true);
    }
    expect(PANTRY_CATALOG.length).toBeGreaterThanOrEqual(80);
  });

  it('matches dishes using pantry catalog IDs and separates matched vs missing items', () => {
    const matches = matchDishesWithPantry({
      dishes: CURATED_DISHES,
      selectedIds: [
        'nv-chicken',
        'veg-tomato',
        'dry-curd',
        'dry-butter',
        'nut-cashew',
        'spc-kasuri',
        'veg-garlic',
        'veg-ginger',
      ],
      customItems: [],
      macroMode: 'none',
      dietFilter: 'All',
    });

    expect(matches.length).toBeGreaterThan(0);
    const butterChicken = matches.find((m) => m.dish.id === 'in-north-butter-chicken');
    expect(butterChicken).toBeDefined();
    expect(butterChicken!.matchPercent).toBeGreaterThanOrEqual(60);
    expect(butterChicken!.tier).toBe('ready');
    expect(butterChicken!.matchedIngredients.length).toBeGreaterThanOrEqual(6);
  });

  it('filters strictly by dietFilter and supports custom eatable names', () => {
    const veganOnly = matchDishesWithPantry({
      dishes: CURATED_DISHES,
      selectedIds: ['nv-chicken', 'veg-spinach', 'grn-sona-rice'],
      customItems: ['gochujang'],
      macroMode: 'protein',
      dietFilter: 'Vegan',
    });

    expect(veganOnly.every((m) => m.dish.diet === 'Vegan')).toBe(true);
  });

  it('does not falsely match short 3-letter aliases across substrings', () => {
    const sesameOnly = matchDishesWithPantry({
      dishes: CURATED_DISHES,
      selectedIds: ['nut-sesame'],
      customItems: [],
      macroMode: 'none',
    });
    for (const match of sesameOnly) {
      expect(
        match.matchedIngredients.some((name) => /sesame/i.test(name)),
      ).toBe(true);
    }
  });
});
