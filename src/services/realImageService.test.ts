import { describe, expect, it } from 'vitest';
import {
  getTheMealDbIngredientImageUrl,
  matchTheMealDbIngredientName,
} from './realImageService';

describe('realImageService', () => {
  const sampleCatalog = [
    'Chicken',
    'Chicken Thighs',
    'Tomatoes',
    'Basmati Rice',
    'Butter',
    'Garlic',
    'Ginger',
    'Potatoes',
  ];

  it('matches recipe ingredient strings to exact TheMealDB real PNG names', () => {
    expect(matchTheMealDbIngredientName('Boneless chicken thighs (cubed)', sampleCatalog)).toBe(
      'Chicken Thighs',
    );
    expect(matchTheMealDbIngredientName('Aged long-grain Basmati rice (soaked)', sampleCatalog)).toBe(
      'Basmati Rice',
    );
    expect(matchTheMealDbIngredientName('Boiled potatoes (roughly mashed)', sampleCatalog)).toBe(
      'Potatoes',
    );
    expect(getTheMealDbIngredientImageUrl('Basmati Rice')).toBe(
      'https://www.themealdb.com/images/ingredients/Basmati%20Rice-Small.png',
    );
  });
});
