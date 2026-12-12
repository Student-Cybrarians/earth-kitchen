import type {
  Dish,
  GroceryItem,
  IngredientItem,
  MacroMode,
  MacroNutrition,
  MacroSwap,
  SpiceLevel,
} from '../types/culinary';

export interface AdaptedDishView {
  macroMode: MacroMode;
  macroLabel: string;
  macroSummary: string;
  servings: number;
  spiceLevel: SpiceLevel;
  ingredients: (IngredientItem & { scaledAmount: number; displayAmount: string; isBonus?: boolean })[];
  swaps: MacroSwap[];
  stepTips: string[];
  macrosPerServing: MacroNutrition;
  macroPercentages: {
    proteinPct: number;
    carbsPct: number;
    fatPct: number;
  };
}

const FRACTION_MAP: [number, string][] = [
  [0.125, '⅛'],
  [0.25, '¼'],
  [0.333, '⅓'],
  [0.5, '½'],
  [0.666, '⅔'],
  [0.75, '¾'],
];

export function formatAmount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return 'to taste';
  if (value >= 10) return String(Math.round(value));

  const whole = Math.floor(value);
  const frac = value - whole;

  if (frac < 0.06) return String(whole || 0);
  if (frac > 0.94) return String(whole + 1);

  for (const [target, symbol] of FRACTION_MAP) {
    if (Math.abs(frac - target) <= 0.07) {
      return whole > 0 ? `${whole} ${symbol}` : symbol;
    }
  }

  return (Math.round(value * 10) / 10).toString();
}

export function getSpiceMultiplier(spiceLevel: SpiceLevel): number {
  switch (spiceLevel) {
    case 'mild':
      return 0.55;
    case 'fiery':
      return 1.5;
    default:
      return 1;
  }
}

export function adaptDish(
  dish: Dish,
  macroMode: MacroMode,
  servings: number,
  spiceLevel: SpiceLevel,
): AdaptedDishView {
  const safeServings = Math.max(1, Math.min(20, servings));
  const servingFactor = safeServings / Math.max(1, dish.baseServings);
  const spiceFactor = getSpiceMultiplier(spiceLevel);

  const variant = macroMode === 'none' ? undefined : dish.macroVariants?.[macroMode];

  const baseScaled = dish.ingredients.map((item) => {
    let factor = item.scalable === false ? 1 : servingFactor;
    if (item.spiceScale) {
      factor *= spiceFactor;
    }
    const scaledAmount = item.amount * factor;
    return {
      ...item,
      scaledAmount,
      displayAmount: item.scalable === false ? `${item.amount} ${item.unit}` : `${formatAmount(scaledAmount)} ${item.unit}`,
      isBonus: false,
    };
  });

  const bonusScaled = (variant?.bonusIngredients ?? []).map((item) => {
    let factor = item.scalable === false ? 1 : servingFactor;
    if (item.spiceScale) factor *= spiceFactor;
    const scaledAmount = item.amount * factor;
    return {
      ...item,
      scaledAmount,
      displayAmount: item.scalable === false ? `${item.amount} ${item.unit}` : `${formatAmount(scaledAmount)} ${item.unit}`,
      isBonus: true,
    };
  });

  const macros = variant?.macrosPerServing ?? dish.baseMacros;
  const proteinCals = macros.proteinG * 4;
  const carbsCals = macros.carbsG * 4;
  const fatCals = macros.fatG * 9;
  const totalMacroCals = Math.max(1, proteinCals + carbsCals + fatCals);

  const proteinPct = Math.round((proteinCals / totalMacroCals) * 100);
  const carbsPct = Math.round((carbsCals / totalMacroCals) * 100);
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct);

  const defaultLabel =
    macroMode === 'none'
      ? 'Authentic Classic'
      : macroMode === 'protein'
        ? 'High-Protein Mode'
        : macroMode === 'carbs'
          ? 'Carbs Energy Mode'
          : 'Balanced Protein + Carbs Mix';

  const defaultSummary =
    macroMode === 'none'
      ? 'Traditional regional preparation with zero macro alterations.'
      : variant?.summary ?? `Adapted for ${defaultLabel.toLowerCase()}.`;

  return {
    macroMode,
    macroLabel: variant?.label ?? defaultLabel,
    macroSummary: defaultSummary,
    servings: safeServings,
    spiceLevel,
    ingredients: [...baseScaled, ...bonusScaled],
    swaps: variant?.swaps ?? [],
    stepTips: variant?.stepTips ?? [],
    macrosPerServing: macros,
    macroPercentages: { proteinPct, carbsPct, fatPct },
  };
}

export function buildWhatsAppGroceryUrl(items: GroceryItem[]): string {
  const grouped = new Map<string, GroceryItem[]>();
  for (const item of items) {
    if (item.checked) continue;
    const list = grouped.get(item.category) ?? [];
    list.push(item);
    grouped.set(item.category, list);
  }

  const lines: string[] = ['*EarthKitchen Smart Grocery List*', ''];
  if (grouped.size === 0) {
    lines.push('All items checked off!');
  } else {
    for (const [category, catItems] of grouped.entries()) {
      lines.push(`*${category.toUpperCase()}*`);
      for (const it of catItems) {
        lines.push(`- ${it.name} (${it.amountText}) [${it.dishName}]`);
      }
      lines.push('');
    }
  }

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function formatGroceryPlainText(items: GroceryItem[]): string {
  const active = items.filter((i) => !i.checked);
  if (active.length === 0) return 'EarthKitchen Grocery List: All items checked!';
  return active.map((i) => `[ ] ${i.name} — ${i.amountText} (${i.dishName})`).join('\n');
}
