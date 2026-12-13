import { GoogleGenAI } from '@google/genai';
import type { ResolvedAiCredential } from '../types/auth';
import type {
  AppLanguageCode,
  ChatMessage,
  ContinentId,
  CookingStep,
  DietType,
  Dish,
  FridgeScanResult,
  IndiaZone,
  MacroMode,
  SpiceLevel,
} from '../types/culinary';
import { getLanguageMeta } from '../utils/i18n';
import { extractInlineImageMimeAndData } from '../utils/mediaUpload';
import { adaptDish } from '../utils/recipeEngine';
import { checkClientRateLimit, sanitizeUserText } from '../utils/security';

type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

async function runGenerateContent(params: {
  credential: ResolvedAiCredential;
  model: string;
  parts: GeminiPart[];
  temperature: number;
  responseMimeType?: string;
}): Promise<string> {
  const { credential, model, parts, temperature, responseMimeType } = params;

  if (credential.mode === 'none') {
    throw new Error(
      'Please sign in with Google or add your optional Gemini API key in Account & AI Settings.',
    );
  }

  if (!checkClientRateLimit('gemini_calls', 25, 60_000)) {
    throw new Error('Rate limit guard: too many AI requests in 1 minute. Please pause briefly.');
  }

  if (credential.mode === 'api-key' && credential.apiKey) {
    const ai = new GoogleGenAI({ apiKey: credential.apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts }],
      config: {
        temperature,
        ...(responseMimeType ? { responseMimeType } : {}),
      },
    });
    return response.text ?? '';
  }

  if (credential.mode === 'google-oauth' && credential.accessToken) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${credential.accessToken}`,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature,
          ...(responseMimeType ? { responseMimeType } : {}),
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      let cleanMsg = '';
      try {
        const parsedErr = JSON.parse(errBody) as { error?: { message?: string } };
        cleanMsg = parsedErr.error?.message ?? '';
      } catch {
        cleanMsg = errBody;
      }
      throw new Error(
        `Google OAuth Gemini request failed (${res.status}): ${
          cleanMsg || 'Enable Gemini API in your Google Cloud project or add an optional API key in Settings.'
        }`,
      );
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return (
      json.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('') ?? ''
    );
  }

  throw new Error('No valid Gemini credential configured.');
}

function extractJson<T>(text: string): T {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('AI response did not return structured JSON.');
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as T;
}

export interface GenerateDishParams {
  query: string;
  continent?: ContinentId;
  country?: string;
  state?: string;
  indiaZone?: IndiaZone;
  dietPreference?: DietType | 'Any';
  pantryIngredients?: string[];
  macroMode?: MacroMode;
  recipeLanguage?: AppLanguageCode;
  credential: ResolvedAiCredential;
  model?: string;
}

export async function generateRegionalDish(params: GenerateDishParams): Promise<Dish> {
  const model = params.model || 'gemini-4-hydrogen';

  const safePantry = (params.pantryIngredients ?? [])
    .map((item) => sanitizeUserText(item, 60))
    .filter(Boolean)
    .slice(0, 40);

  const regionPrompt = [
    params.continent ? `Continent: ${params.continent}` : '',
    params.country ? `Country: ${params.country}` : '',
    params.state ? `State/Region: ${params.state}` : '',
    params.indiaZone ? `India Zone: ${params.indiaZone}` : '',
    params.dietPreference && params.dietPreference !== 'Any'
      ? `Diet preference: ${params.dietPreference}`
      : '',
    params.macroMode && params.macroMode !== 'none'
      ? `Optimize especially for macro mode: ${params.macroMode.toUpperCase()}`
      : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const pantryConstraint =
    safePantry.length > 0
      ? `\nAvailable Kitchen Pantry Ingredients (PRIORITIZE using these exact items as core ingredients; keep extra staples minimal):\n- ${safePantry.join(', ')}`
      : '';

  const langConstraint =
    params.recipeLanguage && params.recipeLanguage !== 'en'
      ? `\nLanguage Requirement: Write "name", "tagline", "culturalStory", "cookingMethods", "ingredients[].name", and all "steps[]" text strictly in ${getLanguageMeta(params.recipeLanguage).geminiName} while keeping JSON property keys in English.`
      : '';

  const safeQuery = sanitizeUserText(params.query, 240);

  const prompt = `You are a master regional chef & culinary nutritionist covering every continent, country, and state on Earth, with extraordinary depth in Indian North, South, East, and West state cuisines.

Create a deeply authentic, step-by-step recipe for: "${safeQuery}"
${regionPrompt ? `Target Geography & Constraints: ${regionPrompt}` : ''}${pantryConstraint}${langConstraint}

Return STRICT VALID JSON matching this exact TypeScript shape (no markdown commentary):
{
  "name": "string",
  "nativeName": "string (optional local script name)",
  "tagline": "string (one evocative sentence)",
  "continent": "Asia | Europe | Africa | North America | South America | Oceania",
  "country": "string",
  "state": "string (specific state or region)",
  "indiaZone": "North | South | East | West (ONLY include if country is India)",
  "diet": "Veg | Vegan | Non-Veg | Eggetarian",
  "prepMinutes": number,
  "cookMinutes": number,
  "baseServings": number,
  "difficulty": "Easy | Medium | Chef",
  "cookingMethods": ["string", "string"],
  "equipment": ["string", "string"],
  "flavorProfile": { "heat": 1-5, "tang": 1-5, "richness": 1-5, "aroma": 1-5, "umami": 1-5 },
  "baseMacros": { "calories": number, "proteinG": number, "carbsG": number, "fatG": number, "fiberG": number },
  "culturalStory": "string (2 concise authentic sentences)",
  "accentColor": "#EA580C",
  "ingredients": [
    {
      "id": "ing-1",
      "name": "string",
      "amount": number,
      "unit": "g | ml | tbsp | tsp | cup | pcs",
      "category": "produce | protein | spice | grain | dairy | pantry",
      "scalable": true,
      "spiceScale": false
    }
  ],
  "steps": [
    {
      "stepNumber": 1,
      "title": "string",
      "instruction": "string (precise, clear teaching)",
      "technique": "string",
      "heat": "Off | Low | Medium | Medium-High | High",
      "durationSeconds": number,
      "sensoryCue": "string (exact visual/aroma/sound cue)",
      "tip": "string"
    }
  ],
  "macroVariants": {
    "protein": {
      "label": "High-Protein Adaptation",
      "summary": "string",
      "swaps": [{ "replace": "string", "with": "string", "note": "string" }],
      "bonusIngredients": [{ "id": "p-1", "name": "string", "amount": number, "unit": "g", "category": "protein", "scalable": true }],
      "stepTips": ["string"],
      "macrosPerServing": { "calories": number, "proteinG": number, "carbsG": number, "fatG": number, "fiberG": number }
    },
    "carbs": {
      "label": "Carbs Energy Adaptation",
      "summary": "string",
      "swaps": [],
      "bonusIngredients": [{ "id": "c-1", "name": "string", "amount": number, "unit": "g", "category": "grain", "scalable": true }],
      "stepTips": ["string"],
      "macrosPerServing": { "calories": number, "proteinG": number, "carbsG": number, "fatG": number, "fiberG": number }
    },
    "mix": {
      "label": "Balanced Protein + Carbs Mix",
      "summary": "string",
      "swaps": [],
      "bonusIngredients": [],
      "stepTips": ["string"],
      "macrosPerServing": { "calories": number, "proteinG": number, "carbsG": number, "fatG": number, "fiberG": number }
    }
  }
}`;

  const rawText = await runGenerateContent({
    credential: params.credential,
    model,
    parts: [{ text: prompt }],
    temperature: 0.4,
    responseMimeType: 'application/json',
  });

  const parsed = extractJson<Omit<Dish, 'id' | 'source'>>(rawText);
  return {
    ...parsed,
    id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    source: 'ai-generated',
    accentColor: parsed.accentColor || '#EA580C',
  };
}

export function buildDishSystemContext(
  dish: Dish,
  macroMode: MacroMode,
  servings: number,
  spiceLevel: SpiceLevel,
  currentStepIndex: number,
  recipeLanguage: AppLanguageCode = 'en',
): string {
  const adapted = adaptDish(dish, macroMode, servings, spiceLevel);
  const currentStep = dish.steps[currentStepIndex];
  const langLine =
    recipeLanguage !== 'en'
      ? `\n- Reply Language: Strictly reply in ${getLanguageMeta(recipeLanguage).geminiName}.`
      : '';

  return `You are Earth's Kitchen (Bhumiya Adugemane) Live Chef — a warm, razor-sharp culinary instructor guiding the user hands-on while they cook.
ACTIVE DISH CONTEXT:
- Dish: ${dish.name} (${dish.nativeName || ''})
- Origin: ${dish.continent} > ${dish.country} > ${dish.state}${dish.indiaZone ? ` (${dish.indiaZone} India)` : ''}
- Diet: ${dish.diet} | Ways to cook: ${dish.cookingMethods.join(', ')}
- Active Macro Mode: ${macroMode.toUpperCase()} (${adapted.macroLabel}: ${adapted.macroSummary})
- Macros per serving: ${adapted.macrosPerServing.calories} kcal | Protein ${adapted.macrosPerServing.proteinG}g | Carbs ${adapted.macrosPerServing.carbsG}g | Fat ${adapted.macrosPerServing.fatG}g
- Servings: ${servings} | Spice Level: ${spiceLevel}
- Scaled Ingredients: ${adapted.ingredients.map((i) => `${i.name} (${i.displayAmount})`).join('; ')}
- Active Swaps: ${adapted.swaps.map((s) => `${s.replace ?? 'Add'} -> ${s.with}`).join('; ') || 'None'}
- Current Step (${currentStepIndex + 1}/${dish.steps.length}): ${currentStep ? `${currentStep.title} — ${currentStep.instruction} [Heat: ${currentStep.heat}] [Cue: ${currentStep.sensoryCue}]` : 'Overview'}${langLine}

GUIDELINES:
1. Answer doubts concisely, practically, and directly using the active dish, ingredients, and macro mode above.
2. Give instant ingredient substitutions if something is missing, respecting their macro toggle (${macroMode}).
3. If an image/camera frame is attached, inspect color, browning, consistency, smoke, or oil separation and give immediate stove-side advice.`;
}

export async function askDishChef(params: {
  dish: Dish;
  macroMode: MacroMode;
  servings: number;
  spiceLevel: SpiceLevel;
  currentStepIndex: number;
  history: ChatMessage[];
  question: string;
  imageBase64?: string;
  recipeLanguage?: AppLanguageCode;
  credential: ResolvedAiCredential;
  model?: string;
}): Promise<string> {
  const model = params.model || 'gemini-4-hydrogen';
  const systemContext = buildDishSystemContext(
    params.dish,
    params.macroMode,
    params.servings,
    params.spiceLevel,
    params.currentStepIndex,
    params.recipeLanguage ?? 'en',
  );

  const recentTranscript = params.history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Cook' : 'Chef'}: ${sanitizeUserText(m.text, 600)}`)
    .join('\n');

  const safeQuestion = sanitizeUserText(params.question, 1200);
  const promptText = `${systemContext}\n\nRecent conversation:\n${recentTranscript || '(none)'}\n\nCook asks: ${safeQuestion}`;
  const parts: GeminiPart[] = [{ text: promptText }];

  if (params.imageBase64) {
    const inlineImg = extractInlineImageMimeAndData(params.imageBase64);
    parts.push({
      inlineData: {
        mimeType: inlineImg.mimeType,
        data: inlineImg.data,
      },
    });
  }

  const text = await runGenerateContent({
    credential: params.credential,
    model,
    parts,
    temperature: 0.45,
  });

  return text.trim() || 'I could not read that clearly — try asking again!';
}

export async function analyzeStoveFrame(params: {
  imageBase64: string;
  dish: Dish;
  currentStep?: CookingStep;
  macroMode: MacroMode;
  credential: ResolvedAiCredential;
  model?: string;
}): Promise<string> {
  const model = params.model || 'gemini-4-hydrogen';
  const inlineImg = extractInlineImageMimeAndData(params.imageBase64);

  const text = await runGenerateContent({
    credential: params.credential,
    model,
    parts: [
      {
        text: `You are watching the cook's pan/prep live via camera.
Dish: ${params.dish.name} (${params.dish.state}, ${params.dish.country}) | Macro mode: ${params.macroMode}.
Current step: ${params.currentStep ? `${params.currentStep.title} — ${params.currentStep.instruction} (Expected cue: ${params.currentStep.sensoryCue})` : 'General prep'}
Give ONE crisp 1-2 sentence live coaching alert/observation about what you see in the camera frame right now (doneness, heat adjustment, color, consistency, or safety warning if about to burn/boil over). If you don't see food/pan yet, tell them briefly how to aim the camera.`,
      },
      { inlineData: { mimeType: inlineImg.mimeType, data: inlineImg.data } },
    ],
    temperature: 0.3,
  });

  return text.trim() || 'Pan looks steady — keep stirring gently.';
}

export async function scanFridgeAndSuggest(params: {
  imageBase64: string;
  regionHint: string;
  macroMode: MacroMode;
  credential: ResolvedAiCredential;
  model?: string;
}): Promise<FridgeScanResult> {
  const model = params.model || 'gemini-4-hydrogen';
  const inlineImg = extractInlineImageMimeAndData(params.imageBase64);

  const rawText = await runGenerateContent({
    credential: params.credential,
    model,
    parts: [
      {
        text: `Inspect this photo of a fridge, pantry, or spice rack. Identify visible ingredients and suggest 3 authentic dishes (prioritizing ${params.regionHint || 'Indian regional & global dishes'}) tuned for macro mode "${params.macroMode}".
Return STRICT JSON:
{
  "detectedIngredients": ["string"],
  "suggestedDishes": [
    {
      "name": "string",
      "region": "string (e.g. Punjab, North India or Oaxaca, Mexico)",
      "matchReason": "string",
      "missingKeyItems": ["string"]
    }
  ],
  "quickCustomIdea": "string (one fast 15-minute dish using only what is visible)"
}`,
      },
      { inlineData: { mimeType: inlineImg.mimeType, data: inlineImg.data } },
    ],
    temperature: 0.4,
    responseMimeType: 'application/json',
  });

  return extractJson<FridgeScanResult>(rawText);
}
