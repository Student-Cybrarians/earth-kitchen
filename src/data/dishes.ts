import { EXTRA_REGIONAL_DISHES } from './extraRegionalDishes';
import { GLOBAL_DISHES } from './globalDishes';
import { INDIAN_DISHES } from './indianDishes';
import type { Dish } from '../types/culinary';

export const CURATED_DISHES: Dish[] = [
  ...INDIAN_DISHES,
  ...GLOBAL_DISHES,
  ...EXTRA_REGIONAL_DISHES,
];
