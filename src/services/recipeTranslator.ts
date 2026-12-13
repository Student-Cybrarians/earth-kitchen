import { GoogleGenAI } from '@google/genai';
import type { ResolvedAiCredential } from '../types/auth';
import type { AppLanguageCode, Dish } from '../types/culinary';
import { getLanguageMeta } from '../utils/i18n';
import { checkClientRateLimit } from '../utils/security';

const memoryCache = new Map<string, Dish>();
const STORAGE_CACHE_KEY = 'ek_translated_dishes_cache_v1';

function readPersistedCache(): Record<string, Dish> {
  try {
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Dish>) : {};
  } catch {
    return {};
  }
}

function writePersistedCache(key: string, dish: Dish): void {
  try {
    const current = readPersistedCache();
    const keys = Object.keys(current);
    // Keep cache compact (max 15 translated dishes)
    if (keys.length >= 15) {
      delete current[keys[0]];
    }
    current[key] = dish;
    localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(current));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function getCachedTranslatedDish(
  dishId: string,
  targetLang: AppLanguageCode,
): Dish | null {
  if (targetLang === 'en') return null;
  const cacheKey = `${dishId}:${targetLang}`;
  const inMem = memoryCache.get(cacheKey);
  if (inMem) return inMem;
  const persisted = readPersistedCache()[cacheKey];
  if (persisted) {
    memoryCache.set(cacheKey, persisted);
    return persisted;
  }
  return null;
}

interface TranslatedPatch {
  name: string;
  tagline: string;
  culturalStory: string;
  cookingMethods: string[];
  ingredients: { id: string; name: string }[];
  steps: {
    stepNumber: number;
    title: string;
    instruction: string;
    technique: string;
    sensoryCue: string;
    tip?: string;
  }[];
}

export async function translateDishWithGemini(params: {
  dish: Dish;
  targetLang: AppLanguageCode;
  credential: ResolvedAiCredential;
  model?: string;
}): Promise<Dish> {
  const { dish, targetLang, credential, model = 'gemini-4-hydrogen' } = params;
  if (targetLang === 'en') return dish;

  const cached = getCachedTranslatedDish(dish.id, targetLang);
  if (cached) return cached;

  if (credential.mode === 'none') {
    return dish;
  }

  if (!checkClientRateLimit('gemini_translate', 15, 60_000)) {
    return dish;
  }

  const langMeta = getLanguageMeta(targetLang);
  const payload = {
    name: dish.name,
    tagline: dish.tagline,
    culturalStory: dish.culturalStory,
    cookingMethods: dish.cookingMethods,
    ingredients: dish.ingredients.map((i) => ({ id: i.id, name: i.name })),
    steps: dish.steps.map((s) => ({
      stepNumber: s.stepNumber,
      title: s.title,
      instruction: s.instruction,
      technique: s.technique,
      sensoryCue: s.sensoryCue,
      tip: s.tip,
    })),
  };

  const prompt = `Translate this complete recipe naturally and accurately into ${langMeta.geminiName} for home cooks.
Keep ingredient "id" and step "stepNumber" exact and unchanged. Keep culinary measurements clear.
Return STRICT VALID JSON with this exact shape:
${JSON.stringify(payload, null, 2)}`;

  let rawText = '';
  if (credential.mode === 'api-key') {
    const ai = new GoogleGenAI({ apiKey: credential.apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { temperature: 0.2, responseMimeType: 'application/json' },
    });
    rawText = response.text ?? '';
  } else {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${credential.accessToken}`,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
        }),
      },
    );
    if (!res.ok) return dish;
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }

  const start = rawText.indexOf('{');
  const end = rawText.lastIndexOf('}');
  if (start === -1 || end === -1) return dish;

  try {
    const patch = JSON.parse(rawText.slice(start, end + 1)) as TranslatedPatch;
    const ingNameById = new Map(patch.ingredients.map((i) => [i.id, i.name]));
    const stepByNum = new Map(patch.steps.map((s) => [s.stepNumber, s]));

    const translated: Dish = {
      ...dish,
      name: patch.name || dish.name,
      tagline: patch.tagline || dish.tagline,
      culturalStory: patch.culturalStory || dish.culturalStory,
      cookingMethods:
        Array.isArray(patch.cookingMethods) && patch.cookingMethods.length > 0
          ? patch.cookingMethods
          : dish.cookingMethods,
      ingredients: dish.ingredients.map((ing) => ({
        ...ing,
        name: ingNameById.get(ing.id) || ing.name,
      })),
      steps: dish.steps.map((st) => {
        const tr = stepByNum.get(st.stepNumber);
        if (!tr) return st;
        return {
          ...st,
          title: tr.title || st.title,
          instruction: tr.instruction || st.instruction,
          technique: tr.technique || st.technique,
          sensoryCue: tr.sensoryCue || st.sensoryCue,
          tip: tr.tip ?? st.tip,
        };
      }),
    };

    const cacheKey = `${dish.id}:${targetLang}`;
    memoryCache.set(cacheKey, translated);
    writePersistedCache(cacheKey, translated);
    return translated;
  } catch {
    return dish;
  }
}
