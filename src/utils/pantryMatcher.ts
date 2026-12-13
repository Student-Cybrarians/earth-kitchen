import { PANTRY_CATALOG } from '../data/pantryCatalog';
import type { DietType, Dish, MacroMode, PantryCatalogItem } from '../types/culinary';
import { adaptDish } from './recipeEngine';

export type ReadinessTier = 'ready' | 'almost' | 'partial';

export interface PantryMatchResult {
  dish: Dish;
  matchedIngredients: string[];
  missingIngredients: string[];
  matchPercent: number;
  tier: ReadinessTier;
}

const CATALOG_BY_ID = new Map<string, PantryCatalogItem>(
  PANTRY_CATALOG.map((item) => [item.id, item]),
);

const BASIC_PANTRY_WORDS = ['water', 'salt', 'ice'];

function isStapleWaterOrSalt(ingredientName: string): boolean {
  const lower = ingredientName.toLowerCase();
  return BASIC_PANTRY_WORDS.some((w) => new RegExp(`\\b${w}\\b`).test(lower)) && lower.length < 22;
}

export function collectMatchTokens(
  selectedIds: string[],
  customItems: string[],
): string[] {
  const tokens = new Set<string>();
  for (const id of selectedIds) {
    const entry = CATALOG_BY_ID.get(id);
    if (!entry) continue;
    for (const alias of entry.aliases) {
      const clean = alias.trim().toLowerCase();
      if (clean.length >= 2) tokens.add(clean);
    }
  }
  for (const custom of customItems) {
    const clean = custom.trim().toLowerCase();
    if (clean.length >= 2) tokens.add(clean);
  }
  return Array.from(tokens);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function ingredientMatchesUserTokens(ingredientName: string, userTokens: string[]): boolean {
  const lower = ingredientName.toLowerCase();
  return userTokens.some((tok) => {
    if (tok.length <= 4) {
      return new RegExp(`\\b${escapeRegExp(tok)}\\b`).test(lower);
    }
    return lower.includes(tok);
  });
}

export function matchDishesWithPantry(params: {
  dishes: Dish[];
  selectedIds: string[];
  customItems: string[];
  macroMode: MacroMode;
  dietFilter?: DietType | 'All';
}): PantryMatchResult[] {
  const tokens = collectMatchTokens(params.selectedIds, params.customItems);
  if (tokens.length === 0) return [];

  const results: PantryMatchResult[] = [];

  for (const dish of params.dishes) {
    if (params.dietFilter && params.dietFilter !== 'All' && dish.diet !== params.dietFilter) {
      continue;
    }

    const adapted = adaptDish(dish, params.macroMode, dish.baseServings, 'authentic');
    const evaluable = adapted.ingredients.filter(
      (ing) => !ing.optional && !isStapleWaterOrSalt(ing.name),
    );
    const list = evaluable.length > 0 ? evaluable : adapted.ingredients;

    const matchedIngredients: string[] = [];
    const missingIngredients: string[] = [];

    for (const ing of list) {
      if (ingredientMatchesUserTokens(ing.name, tokens)) {
        matchedIngredients.push(ing.name);
      } else {
        missingIngredients.push(ing.name);
      }
    }

    if (matchedIngredients.length === 0) continue;

    const matchPercent = Math.round((matchedIngredients.length / list.length) * 100);
    const tier: ReadinessTier =
      matchPercent >= 60 || missingIngredients.length <= 1
        ? 'ready'
        : missingIngredients.length <= 3 || matchPercent >= 40
          ? 'almost'
          : 'partial';

    results.push({
      dish,
      matchedIngredients,
      missingIngredients,
      matchPercent,
      tier,
    });
  }

  return results.sort((a, b) => {
    if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
    return a.missingIngredients.length - b.missingIngredients.length;
  });
}
