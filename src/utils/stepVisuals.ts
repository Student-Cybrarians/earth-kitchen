import type { CookingStep } from '../types/culinary';

export type StepSceneType =
  | 'prep'
  | 'temper'
  | 'sear'
  | 'simmer'
  | 'steam'
  | 'plate';

export interface StepVisualMeta {
  scene: StepSceneType;
  phaseLabel: string;
  actionBadge: string;
  accentHex: string;
}

export function getStepSceneMeta(step: CookingStep): StepVisualMeta {
  const hay = `${step.title} ${step.technique} ${step.instruction}`.toLowerCase();

  if (/plate|assemble|serve|garnish|crown|mix with|finish|toss.*table|pour.*syrup|emulsif|drizzle/.test(hay) && step.heat === 'Off') {
    return {
      scene: 'plate',
      phaseLabel: 'Plating & Finishing',
      actionBadge: 'Serve & Garnish',
      accentHex: '#10b981',
    };
  }
  if (/tadka|temper|phoron|bhagar|bloom|pop mustard|smoke mustard/.test(hay)) {
    return {
      scene: 'temper',
      phaseLabel: 'Aromatic Tempering',
      actionBadge: 'Sizzling Tadka',
      accentHex: '#f59e0b',
    };
  }
  if (/sear|char|wok|fry|crisp|socarrat|flame|blister|toast|tawa/.test(hay)) {
    return {
      scene: 'sear',
      phaseLabel: 'High-Heat Cooking',
      actionBadge: 'Sear & Caramelize',
      accentHex: '#ef4444',
    };
  }
  if (/steam|dum|bake|roast|ferment|seal lid/.test(hay)) {
    return {
      scene: 'steam',
      phaseLabel: 'Steam / Dum / Bake',
      actionBadge: 'Covered Heat',
      accentHex: '#38bdf8',
    };
  }
  if (/simmer|boil|braise|poach|pressure|reduce|reduction|stew|sweat/.test(hay)) {
    return {
      scene: 'simmer',
      phaseLabel: 'Simmer & Infuse',
      actionBadge: 'Pot Simmering',
      accentHex: '#f97316',
    };
  }
  return {
    scene: 'prep',
    phaseLabel: 'Preparing & Blending',
    actionBadge: 'Prep & Marinate',
    accentHex: '#a855f7',
  };
}
