import type { ContinentId, Dish } from '../types/culinary';

interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strMealThumb?: string;
  [key: string]: string | undefined;
}

const AREA_TO_CONTINENT: Record<string, ContinentId> = {
  Indian: 'Asia',
  Japanese: 'Asia',
  Chinese: 'Asia',
  Thai: 'Asia',
  Vietnamese: 'Asia',
  Malaysian: 'Asia',
  Filipino: 'Asia',
  Turkish: 'Asia',
  Italian: 'Europe',
  French: 'Europe',
  Spanish: 'Europe',
  British: 'Europe',
  Greek: 'Europe',
  Polish: 'Europe',
  Portuguese: 'Europe',
  Irish: 'Europe',
  Russian: 'Europe',
  Moroccan: 'Africa',
  Egyptian: 'Africa',
  Tunisian: 'Africa',
  Kenyan: 'Africa',
  American: 'North America',
  Mexican: 'North America',
  Canadian: 'North America',
  Jamaican: 'North America',
  Brazilian: 'South America',
  Peruvian: 'South America',
  Argentinian: 'South America',
  Australian: 'Oceania',
};

export async function searchTheMealDb(query: string): Promise<Dish[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(trimmed)}`,
  );
  if (!res.ok) return [];
  const json = (await res.json()) as { meals: MealDbMeal[] | null };
  if (!json.meals) return [];

  return json.meals.slice(0, 6).map((meal) => {
    const ingredients: Dish['ingredients'] = [];
    for (let i = 1; i <= 20; i++) {
      const name = meal[`strIngredient${i}`]?.trim();
      const measure = meal[`strMeasure${i}`]?.trim();
      if (name) {
        ingredients.push({
          id: `mdb-${meal.idMeal}-${i}`,
          name,
          amount: 1,
          unit: measure || 'to taste',
          category: 'pantry',
          scalable: false,
        });
      }
    }

    const rawSteps = (meal.strInstructions || '')
      .split(/\r?\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 10);

    const steps = (rawSteps.length ? rawSteps : ['Follow regional preparation steps carefully.']).map(
      (instruction, idx) => ({
        stepNumber: idx + 1,
        title: `Step ${idx + 1}`,
        instruction,
        technique: 'Traditional Home Method',
        heat: 'Medium' as const,
        sensoryCue: 'Aromatics soften and ingredients meld cleanly.',
      }),
    );

    const continent = AREA_TO_CONTINENT[meal.strArea] ?? 'Asia';
    const isVeg =
      meal.strCategory?.toLowerCase().includes('vegetarian') ||
      meal.strCategory?.toLowerCase().includes('vegan');

    return {
      id: `themealdb-${meal.idMeal}`,
      name: meal.strMeal,
      tagline: `${meal.strArea || 'Global'} ${meal.strCategory || 'Classic'} via TheMealDB`,
      continent,
      country: meal.strArea || 'Global',
      state: `${meal.strArea || 'Classic'} Style`,
      indiaZone: meal.strArea === 'Indian' ? 'North' : undefined,
      diet: meal.strCategory?.toLowerCase().includes('vegan') ? 'Vegan' : isVeg ? 'Veg' : 'Non-Veg',
      prepMinutes: 15,
      cookMinutes: 30,
      baseServings: 4,
      difficulty: 'Medium',
      cookingMethods: ['Traditional Skillet / Pot Simmer'],
      equipment: ['Chef Knife', 'Skillet or Dutch Oven'],
      flavorProfile: { heat: 2, tang: 2, richness: 3, aroma: 4, umami: 4 },
      baseMacros: { calories: 420, proteinG: 24, carbsG: 44, fatG: 16, fiberG: 5 },
      ingredients,
      steps,
      macroVariants: {
        protein: {
          label: 'High-Protein Boost',
          summary: 'Double primary protein source or add grilled paneer/tofu/chicken breast & reduce refined starch.',
          swaps: [{ with: '+150g lean protein & half starchy sides', note: '+20g protein per serving' }],
          bonusIngredients: [],
          stepTips: ['Keep added cooking fats to 1 tbsp total.'],
          macrosPerServing: { calories: 390, proteinG: 42, carbsG: 25, fatG: 12, fiberG: 5 },
        },
        carbs: {
          label: 'Energy Grain Pairing',
          summary: 'Serve alongside steamed rice, flatbread, or roasted potatoes.',
          swaps: [],
          bonusIngredients: [
            { id: `mdb-c-${meal.idMeal}`, name: 'Steamed rice or flatbread side', amount: 200, unit: 'g', category: 'grain', scalable: true },
          ],
          stepTips: ['Pair with complex grain or potato side for glycogen recovery.'],
          macrosPerServing: { calories: 560, proteinG: 26, carbsG: 76, fatG: 16, fiberG: 6 },
        },
        mix: {
          label: 'Balanced Macro Plate',
          summary: 'Pair with leafy greens and moderate complex carbs.',
          swaps: [],
          bonusIngredients: [],
          stepTips: ['Balance plate as 1/2 veg, 1/4 protein, 1/4 complex carbs.'],
          macrosPerServing: { calories: 440, proteinG: 30, carbsG: 45, fatG: 14, fiberG: 6 },
        },
      },
      culturalStory: `Imported live from TheMealDB open culinary catalog (${meal.strArea} · ${meal.strCategory}). Use Gemini AI Chef anytime for regional state deep-dives or substitutions.`,
      source: 'themealdb',
      accentColor: '#EA580C',
      imageUrl: meal.strMealThumb || undefined,
    };
  });
}
