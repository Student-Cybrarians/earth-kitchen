export type MacroMode = 'none' | 'protein' | 'carbs' | 'mix';

export type SpiceLevel = 'mild' | 'authentic' | 'fiery';

export type IndiaZone = 'North' | 'South' | 'East' | 'West';

export type ContinentId =
  | 'Asia'
  | 'Europe'
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Oceania';

export type DietType = 'Veg' | 'Vegan' | 'Non-Veg' | 'Eggetarian';

export type IngredientCategory =
  | 'produce'
  | 'protein'
  | 'spice'
  | 'grain'
  | 'dairy'
  | 'pantry';

export interface IngredientItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: IngredientCategory;
  scalable?: boolean;
  spiceScale?: boolean;
  optional?: boolean;
  notes?: string;
}

export interface CookingStep {
  stepNumber: number;
  title: string;
  instruction: string;
  technique: string;
  heat: 'Off' | 'Low' | 'Medium' | 'Medium-High' | 'High';
  durationSeconds?: number;
  sensoryCue: string;
  tip?: string;
  mediaUrl?: string;
}

export interface MacroNutrition {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export interface MacroSwap {
  replace?: string;
  with: string;
  note: string;
}

export interface MacroVariant {
  label: string;
  summary: string;
  swaps: MacroSwap[];
  bonusIngredients: IngredientItem[];
  stepTips: string[];
  macrosPerServing: MacroNutrition;
}

export interface FlavorProfile {
  heat: number; // 1-5
  tang: number; // 1-5
  richness: number; // 1-5
  aroma: number; // 1-5
  umami: number; // 1-5
}

export interface Dish {
  id: string;
  name: string;
  nativeName?: string;
  tagline: string;
  continent: ContinentId;
  country: string;
  state: string;
  indiaZone?: IndiaZone;
  diet: DietType;
  prepMinutes: number;
  cookMinutes: number;
  baseServings: number;
  difficulty: 'Easy' | 'Medium' | 'Chef';
  cookingMethods: string[];
  equipment: string[];
  flavorProfile: FlavorProfile;
  baseMacros: MacroNutrition;
  ingredients: IngredientItem[];
  steps: CookingStep[];
  macroVariants: Partial<Record<Exclude<MacroMode, 'none'>, MacroVariant>>;
  culturalStory: string;
  source: 'curated' | 'ai-generated' | 'themealdb';
  accentColor: string;
  imageUrl?: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  amountText: string;
  category: IngredientCategory;
  dishName: string;
  checked: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  imageDataUrl?: string;
  imageName?: string;
}

export interface ActiveTimer {
  id: string;
  label: string;
  dishName: string;
  totalSeconds: number;
  remainingSeconds: number;
  running: boolean;
}

export interface FridgeScanResult {
  detectedIngredients: string[];
  suggestedDishes: {
    name: string;
    region: string;
    matchReason: string;
    missingKeyItems: string[];
  }[];
  quickCustomIdea: string;
}

export type HomeLayoutMode = 'bento' | 'editorial' | 'grid' | 'masonry' | 'compact';

export type StudioPalette = 'saffron' | 'emerald' | 'crimson' | 'ivory';

export type AppSection = 'atlas' | 'pantry' | 'planner';

export type AppLanguageCode =
  | 'en'
  | 'kn'
  | 'kanglish'
  | 'hi'
  | 'hinglish'
  | 'ta'
  | 'te'
  | 'ml'
  | 'es'
  | 'fr'
  | 'ja';

export type LanguageScopeMode = 'both' | 'app-only' | 'recipe-only';

export type PantryCategoryId =
  | 'vegetables'
  | 'fruits'
  | 'nuts'
  | 'dals'
  | 'grains'
  | 'dairy'
  | 'nonveg'
  | 'vegan'
  | 'spices'
  | 'essentials';

export interface PantryCatalogItem {
  id: string;
  name: string;
  kannada: string;
  kanglish: string;
  hindi: string;
  emoji: string;
  category: PantryCategoryId;
  aliases: string[];
  dietTags: DietType[];
}
