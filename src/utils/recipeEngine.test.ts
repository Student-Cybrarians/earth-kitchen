import { describe, expect, it } from 'vitest';
import { CURATED_DISHES } from '../data/dishes';
import {
  adaptDish,
  buildWhatsAppGroceryUrl,
  formatAmount,
  formatGroceryPlainText,
} from './recipeEngine';

describe('recipeEngine', () => {
  const butterChicken = CURATED_DISHES.find((d) => d.id === 'in-north-butter-chicken')!;

  it('formats kitchen amounts with readable fractions', () => {
    expect(formatAmount(0.5)).toBe('½');
    expect(formatAmount(1.25)).toBe('1 ¼');
    expect(formatAmount(2.75)).toBe('2 ¾');
    expect(formatAmount(300)).toBe('300');
  });

  it('switches macro modes cleanly between none, protein, carbs, and mix', () => {
    const noneView = adaptDish(butterChicken, 'none', 4, 'authentic');
    const proteinView = adaptDish(butterChicken, 'protein', 4, 'authentic');
    const carbsView = adaptDish(butterChicken, 'carbs', 4, 'authentic');
    const mixView = adaptDish(butterChicken, 'mix', 4, 'authentic');

    expect(proteinView.macrosPerServing.proteinG).toBeGreaterThan(
      noneView.macrosPerServing.proteinG,
    );
    expect(carbsView.macrosPerServing.carbsG).toBeGreaterThan(noneView.macrosPerServing.carbsG);
    expect(mixView.macrosPerServing.proteinG).toBeGreaterThan(noneView.macrosPerServing.proteinG);
    expect(mixView.macrosPerServing.carbsG).toBeGreaterThan(noneView.macrosPerServing.carbsG);
    expect(proteinView.ingredients.some((i) => i.isBonus)).toBe(true);
  });

  it('scales ingredient quantities by servings and spice tolerance', () => {
    const doubleMild = adaptDish(butterChicken, 'none', 8, 'mild');
    const chicken = doubleMild.ingredients.find((i) => i.id === 'bc-1')!;
    const chili = doubleMild.ingredients.find((i) => i.id === 'bc-7')!;

    expect(chicken.scaledAmount).toBe(1400);
    // base 2 tsp * 2 (servings) * 0.55 (mild) = 2.2
    expect(chili.scaledAmount).toBeCloseTo(2.2, 2);
  });

  it('exports only unchecked grocery items to WhatsApp and plain text', () => {
    const items = [
      {
        id: '1',
        name: 'Kasuri Methi',
        amountText: '2 tbsp',
        category: 'spice' as const,
        dishName: 'Old Delhi Butter Chicken',
        checked: false,
      },
      {
        id: '2',
        name: 'Heavy Cream',
        amountText: '3 tbsp',
        category: 'dairy' as const,
        dishName: 'Old Delhi Butter Chicken',
        checked: true,
      },
    ];

    const plain = formatGroceryPlainText(items);
    const waUrl = buildWhatsAppGroceryUrl(items);

    expect(plain).toContain('Kasuri Methi');
    expect(plain).not.toContain('Heavy Cream');
    expect(waUrl).toContain('https://wa.me/?text=');
    expect(decodeURIComponent(waUrl)).toContain('Kasuri Methi');
  });
});
