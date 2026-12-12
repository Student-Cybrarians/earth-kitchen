import { INDIAN_DISHES } from './indianDishes';
import { GLOBAL_DISHES } from './globalDishes';
import type { Dish } from '../types/culinary';

export const CURATED_DISHES: Dish[] = [...INDIAN_DISHES, ...GLOBAL_DISHES];
