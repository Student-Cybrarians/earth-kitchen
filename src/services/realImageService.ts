import type { Dish, IngredientItem } from '../types/culinary';
import type { StepSceneType } from '../utils/stepVisuals';

const CACHE_KEY = 'ek_real_images_cache_v1';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface ImageCachePayload {
  savedAt: number;
  dishes: Record<string, string>;
  scenes: Partial<Record<StepSceneType, string>>;
  ingredients: Record<string, string>;
  mealDbIngredients: string[];
}

/**
 * Curated Wikipedia article titles for instant 1-batch photo lookup across
 * all curated Indian (N/S/E/W) & Global dishes.
 */
export const DISH_WIKI_TITLES: Record<string, string> = {
  'in-north-butter-chicken': 'Butter chicken',
  'in-north-pindi-chole': 'Chana masala',
  'in-north-dal-baati': 'Bati (bread)',
  'in-north-rogan-josh': 'Rogan josh',
  'in-south-masala-dosa': 'Masala dosa',
  'in-south-chettinad': 'Chicken Chettinad',
  'in-south-hyderabadi-biryani': 'Hyderabadi biryani',
  'in-south-kerala-avial': 'Avial',
  'in-east-shorshe': 'Shorshe ilish',
  'in-east-odisha-dalma': 'Dal',
  'in-east-litti-chokha': 'Litti (cuisine)',
  'in-west-misal-pav': 'Misal pav',
  'in-west-dhokla': 'Dhokla',
  'in-west-goan-curry': 'Fish curry',
  'gl-asia-miso-ramen': 'Ramen',
  'gl-asia-pad-thai': 'Pad thai',
  'gl-asia-bibimbap': 'Bibimbap',
  'gl-eu-cacio-e-pepe': 'Cacio e pepe',
  'gl-eu-paella': 'Paella',
  'gl-af-jollof': 'Jollof rice',
  'gl-af-doro-wat': 'Wat (food)',
  'gl-na-tacos-pastor': 'Al pastor',
  'gl-sa-ceviche': 'Ceviche',
  'gl-oc-barramundi': 'Barramundi',
  'in-south-kori-rotti': 'Kori rotti',
  'in-south-neer-dosa-gojju': 'Neer dosa',
  'in-north-chana-madra': 'Dham (feast)',
  'in-east-masor-tenga': 'Assamese cuisine',
  'in-west-pithla-bhakri': 'Bhakri',
  'gl-eu-ratatouille': 'Ratatouille',
  'gl-na-jambalaya': 'Jambalaya',
  'gl-asia-falafel-bowl': 'Falafel',
};

export const SCENE_WIKI_TITLES: Record<StepSceneType, string> = {
  prep: 'Mortar and pestle',
  temper: 'Tempering (spices)',
  sear: 'Wok',
  simmer: 'Simmering',
  steam: 'Steaming',
  plate: 'Food presentation',
};

const INDIAN_ING_WIKI_MAP: { pattern: RegExp; wikiTitle: string }[] = [
  { pattern: /\bpaneer|chhena\b/i, wikiTitle: 'Paneer' },
  { pattern: /\bghee|kibbeh\b/i, wikiTitle: 'Ghee' },
  { pattern: /\bcurry leaves\b/i, wikiTitle: 'Curry tree' },
  { pattern: /\bkokum\b/i, wikiTitle: 'Garcinia indica' },
  { pattern: /\bsattu|besan\b/i, wikiTitle: 'Gram flour' },
  { pattern: /\bkasuri methi|methi\b/i, wikiTitle: 'Fenugreek' },
  { pattern: /\bmustard oil\b/i, wikiTitle: 'Mustard oil' },
  { pattern: /\bjaggery\b/i, wikiTitle: 'Jaggery' },
  { pattern: /\bdrumstick\b/i, wikiTitle: 'Moringa oleifera' },
  { pattern: /\bpanch phoron\b/i, wikiTitle: 'Panch phoron' },
  { pattern: /\bhing|asafoetida\b/i, wikiTitle: 'Asafoetida' },
  { pattern: /\bkalonji|nigella\b/i, wikiTitle: 'Nigella sativa' },
  { pattern: /\bajwain|carom\b/i, wikiTitle: 'Ajwain' },
  { pattern: /\btoor dal|moong|urad\b/i, wikiTitle: 'Dal' },
  { pattern: /\bgochujang\b/i, wikiTitle: 'Gochujang' },
  { pattern: /\bmiso\b/i, wikiTitle: 'Miso' },
  { pattern: /\bcoconut\b/i, wikiTitle: 'Coconut' },
];

function loadCache(): ImageCachePayload {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ImageCachePayload;
      if (Date.now() - parsed.savedAt < CACHE_TTL_MS) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return {
    savedAt: Date.now(),
    dishes: {},
    scenes: {},
    ingredients: {},
    mealDbIngredients: [],
  };
}

function saveCache(cache: ImageCachePayload): void {
  try {
    cache.savedAt = Date.now();
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

interface WikiBatchPage {
  title?: string;
  thumbnail?: { source?: string };
}

interface WikiBatchResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
    pages?: Record<string, WikiBatchPage>;
  };
}

export async function fetchWikipediaThumbnailsBatch(
  titles: string[],
  thumbSize = 640,
): Promise<Record<string, string>> {
  const unique = Array.from(new Set(titles.map((t) => t.trim()).filter(Boolean))).slice(0, 48);
  if (unique.length === 0) return {};

  const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    unique.join('|'),
  )}&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=${thumbSize}&format=json&origin=*`;

  const res = await fetch(url);
  if (!res.ok) return {};
  const data = (await res.json()) as WikiBatchResponse;
  const pages = Object.values(data.query?.pages ?? {});

  const titleToThumb = new Map<string, string>();
  for (const p of pages) {
    if (p.title && p.thumbnail?.source) {
      titleToThumb.set(p.title.toLowerCase(), p.thumbnail.source);
    }
  }

  // Trace normalized + redirected names back to original requested title
  const aliasMap = new Map<string, string>();
  for (const n of data.query?.normalized ?? []) {
    aliasMap.set(n.from.toLowerCase(), n.to.toLowerCase());
  }
  for (const r of data.query?.redirects ?? []) {
    aliasMap.set(r.from.toLowerCase(), r.to.toLowerCase());
  }

  const out: Record<string, string> = {};
  for (const orig of unique) {
    let cur = orig.toLowerCase();
    for (let hop = 0; hop < 4; hop++) {
      const thumb = titleToThumb.get(cur);
      if (thumb) {
        out[orig] = thumb;
        break;
      }
      const next = aliasMap.get(cur);
      if (!next) break;
      cur = next;
    }
  }
  return out;
}

export function matchTheMealDbIngredientName(
  rawIngredientName: string,
  catalog: string[],
): string | null {
  if (catalog.length === 0) return null;
  const clean = rawIngredientName
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Direct phrase or word match against TheMealDB 992-ingredient catalog
  const catalogLower = catalog.map((c) => ({ orig: c, lower: c.toLowerCase() }));

  for (const item of catalogLower) {
    if (clean === item.lower) return item.orig;
  }

  // Prefer multi-word or longest specific matches inside the ingredient description
  const sorted = [...catalogLower].sort((a, b) => b.lower.length - a.lower.length);
  for (const item of sorted) {
    if (item.lower.length < 3) continue;
    const escaped = item.lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(clean)) {
      return item.orig;
    }
  }

  // Singular/plural fallback
  const words = clean.split(' ').filter((w) => w.length >= 3);
  for (const w of words) {
    const match = catalogLower.find(
      (c) => c.lower === w || c.lower === `${w}s` || `${c.lower}s` === w,
    );
    if (match) return match.orig;
  }
  return null;
}

export function getTheMealDbIngredientImageUrl(ingredientName: string): string {
  return `https://www.themealdb.com/images/ingredients/${encodeURIComponent(ingredientName)}-Small.png`;
}

let bootstrapPromise: Promise<{
  dishes: Record<string, string>;
  scenes: Partial<Record<StepSceneType, string>>;
}> | null = null;

export async function loadCuratedRealDishAndScenePhotos(): Promise<{
  dishes: Record<string, string>;
  scenes: Partial<Record<StepSceneType, string>>;
}> {
  const cache = loadCache();
  const missingDishEntries = Object.entries(DISH_WIKI_TITLES).filter(
    ([id]) => !cache.dishes[id],
  );
  const missingSceneEntries = Object.entries(SCENE_WIKI_TITLES).filter(
    ([scene]) => !cache.scenes[scene as StepSceneType],
  );

  if (missingDishEntries.length === 0 && missingSceneEntries.length === 0) {
    return { dishes: cache.dishes, scenes: cache.scenes };
  }

  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    try {
      const titles = [
        ...missingDishEntries.map(([, title]) => title),
        ...missingSceneEntries.map(([, title]) => title),
      ];
      const thumbs = await fetchWikipediaThumbnailsBatch(titles, 640);

      for (const [id, title] of missingDishEntries) {
        if (thumbs[title]) cache.dishes[id] = thumbs[title];
      }
      for (const [scene, title] of missingSceneEntries) {
        if (thumbs[title]) cache.scenes[scene as StepSceneType] = thumbs[title];
      }
      saveCache(cache);
    } catch {
      // Offline or transient failure: fallback artwork remains active
    } finally {
      bootstrapPromise = null;
    }
    return { dishes: cache.dishes, scenes: cache.scenes };
  })();

  return bootstrapPromise;
}

export async function resolveRealPhotoForDish(dish: Dish): Promise<string | null> {
  if (dish.imageUrl) return dish.imageUrl;
  const cache = loadCache();
  if (cache.dishes[dish.id]) return cache.dishes[dish.id];

  // Try TheMealDB first (zero rate limit)
  try {
    const mdbRes = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(dish.name)}`,
    );
    if (mdbRes.ok) {
      const json = (await mdbRes.json()) as { meals: Array<{ strMealThumb?: string }> | null };
      const thumb = json.meals?.[0]?.strMealThumb;
      if (thumb) {
        cache.dishes[dish.id] = thumb;
        saveCache(cache);
        return thumb;
      }
    }
  } catch {
    // Continue to Wikipedia fallback
  }

  // Wikipedia search fallback (1 query)
  try {
    const query = `${dish.name} ${dish.country} food`;
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      query,
    )}&gsrlimit=2&prop=pageimages&piprop=thumbnail&pithumbsize=640&format=json&origin=*`;
    const res = await fetch(url);
    if (res.ok) {
      const data = (await res.json()) as WikiBatchResponse;
      const pages = Object.values(data.query?.pages ?? {});
      const thumb = pages.find((p) => p.thumbnail?.source)?.thumbnail?.source;
      if (thumb) {
        cache.dishes[dish.id] = thumb;
        saveCache(cache);
        return thumb;
      }
    }
  } catch {
    // Offline fallback
  }

  return null;
}

export async function resolveRealIngredientPhotos(
  ingredients: IngredientItem[],
): Promise<Record<string, string>> {
  const cache = loadCache();
  const out: Record<string, string> = {};

  // Ensure TheMealDB catalog is loaded once & cached
  if (cache.mealDbIngredients.length === 0) {
    try {
      const res = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
      if (res.ok) {
        const data = (await res.json()) as { meals?: Array<{ strIngredient?: string }> };
        cache.mealDbIngredients = (data.meals ?? [])
          .map((m) => m.strIngredient?.trim() ?? '')
          .filter(Boolean);
        saveCache(cache);
      }
    } catch {
      // Offline
    }
  }

  const wikiNeeded: { ingKey: string; wikiTitle: string }[] = [];

  for (const ing of ingredients) {
    const normKey = ing.name.toLowerCase().trim();
    if (cache.ingredients[normKey]) {
      out[ing.id] = cache.ingredients[normKey];
      continue;
    }

    // 1. Check Indian-specific Wikipedia map first for authentic local items (paneer, ghee, kokum, etc.)
    const indianRule = INDIAN_ING_WIKI_MAP.find((r) => r.pattern.test(ing.name));
    if (indianRule) {
      wikiNeeded.push({ ingKey: normKey, wikiTitle: indianRule.wikiTitle });
      out[ing.id] = ''; // placeholder until batch finishes
      continue;
    }

    // 2. Match against TheMealDB 992 real transparent ingredient PNGs
    const mdbName = matchTheMealDbIngredientName(ing.name, cache.mealDbIngredients);
    if (mdbName) {
      const url = getTheMealDbIngredientImageUrl(mdbName);
      cache.ingredients[normKey] = url;
      out[ing.id] = url;
    }
  }

  if (wikiNeeded.length > 0) {
    try {
      const thumbs = await fetchWikipediaThumbnailsBatch(
        wikiNeeded.map((w) => w.wikiTitle),
        320,
      );
      for (const ing of ingredients) {
        const normKey = ing.name.toLowerCase().trim();
        const rule = wikiNeeded.find((w) => w.ingKey === normKey);
        if (rule && thumbs[rule.wikiTitle]) {
          cache.ingredients[normKey] = thumbs[rule.wikiTitle];
          out[ing.id] = thumbs[rule.wikiTitle];
        }
      }
      saveCache(cache);
    } catch {
      // Keep fallback emoji badges
    }
  } else {
    saveCache(cache);
  }

  return out;
}
