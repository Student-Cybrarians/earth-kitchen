import { describe, expect, it } from 'vitest';
import { CURATED_DISHES } from '../data/dishes';
import { getDishArtworkDataUri } from './dishArtwork';
import { getIngredientVisual } from './ingredientVisuals';
import { formatMultilingualProductLine } from './productNames';
import { getStepSceneMeta } from './stepVisuals';

describe('Dish, Ingredient & Step visual generators', () => {
  it('generates valid SVG data URIs for every curated dish final food card', () => {
    for (const dish of CURATED_DISHES) {
      const uri = getDishArtworkDataUri(dish);
      expect(uri.startsWith('data:image/svg+xml;utf8,')).toBe(true);
      expect(decodeURIComponent(uri)).toContain('Final Dish');
    }
  });

  it('maps ingredients to distinct food product icons and category colors', () => {
    expect(getIngredientVisual('Boneless chicken thighs', 'protein').emoji).toBe('🍗');
    expect(getIngredientVisual('Ripe Roma tomatoes', 'produce').emoji).toBe('🍅');
    expect(getIngredientVisual('Aged Basmati rice', 'grain').emoji).toBe('🍚');
    expect(getIngredientVisual('Fresh grated coconut', 'produce').emoji).toBe('🥥');
    expect(getIngredientVisual('Desi ghee', 'dairy').emoji).toBe('🧈');
    expect(getIngredientVisual('Boiled potatoes (roughly mashed)', 'produce').emoji).toBe('🥔');
    expect(getIngredientVisual('Fermented dosa batter (3:1 rice to urad dal + methi)', 'grain').emoji).toBe('🫓');
    expect(getIngredientVisual('Large eggplant + 2 tomatoes', 'produce').emoji).toBe('🍆');
  });

  it('maps cooking steps accurately to prep, temper, sear, simmer, steam, and plate scenes with emojis', () => {
    const dosa = CURATED_DISHES.find((d) => d.id === 'in-south-masala-dosa')!;
    expect(getStepSceneMeta(dosa.steps[0]).scene).toBe('temper');
    expect(getStepSceneMeta(dosa.steps[0]).emoji).toBe('🫗');
    expect(getStepSceneMeta(dosa.steps[1]).scene).toBe('sear');
    expect(getStepSceneMeta(dosa.steps[1]).emoji).toBe('🍳');
    expect(getStepSceneMeta(dosa.steps[2]).scene).toBe('sear');
    expect(getStepSceneMeta(dosa.steps[2]).heatEmoji).toBe('🔥');
  });

  it('formats product names in Kannada · Kanglish · Hindi order', () => {
    expect(formatMultilingualProductLine('Boiled potatoes (roughly mashed)')).toBe(
      'ಆಲೂಗಡ್ಡೆ · Alugadde · आलू',
    );
    expect(formatMultilingualProductLine('Desi ghee')).toBe('ತುಪ್ಪ · Tuppa · घी');
    expect(formatMultilingualProductLine('Boneless chicken thighs')).toBe(
      'ಕೋಳಿ ಮಾಂಸ · Koli mamsa · चिकन',
    );
  });
});
