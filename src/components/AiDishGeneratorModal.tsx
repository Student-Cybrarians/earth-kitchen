import { useState } from 'react';
import { Globe2, Loader2, Sparkles, X } from 'lucide-react';
import { generateRegionalDish } from '../services/geminiService';
import type { ResolvedAiCredential } from '../types/auth';
import type {
  AppLanguageCode,
  ContinentId,
  DietType,
  Dish,
  IndiaZone,
} from '../types/culinary';

interface AiDishGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  prefill?: {
    continent?: ContinentId;
    country?: string;
    state?: string;
    indiaZone?: IndiaZone;
    query?: string;
  };
  credential: ResolvedAiCredential;
  textModel: string;
  recipeLanguage?: AppLanguageCode;
  onOpenSettings: () => void;
  onDishGenerated: (dish: Dish) => void;
}

const CONTINENTS: ContinentId[] = [
  'Asia',
  'Europe',
  'Africa',
  'North America',
  'South America',
  'Oceania',
];

export function AiDishGeneratorModal({
  open,
  onClose,
  prefill,
  credential,
  textModel,
  recipeLanguage = 'en',
  onOpenSettings,
  onDishGenerated,
}: AiDishGeneratorModalProps) {
  const [dishQuery, setDishQuery] = useState(prefill?.query ?? '');
  const [continent, setContinent] = useState<ContinentId>(prefill?.continent ?? 'Asia');
  const [country, setCountry] = useState(prefill?.country ?? 'India');
  const [state, setState] = useState(prefill?.state ?? '');
  const [indiaZone, setIndiaZone] = useState<IndiaZone | ''>(prefill?.indiaZone ?? '');
  const [diet, setDiet] = useState<DietType | 'Any'>('Any');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (credential.mode === 'none') {
      onOpenSettings();
      return;
    }
    if (!dishQuery.trim()) return;
    setError('');
    setLoading(true);
    try {
      const dish = await generateRegionalDish({
        query: dishQuery.trim(),
        continent,
        country: country.trim() || undefined,
        state: state.trim() || undefined,
        indiaZone: country.trim().toLowerCase() === 'india' && indiaZone ? indiaZone : undefined,
        dietPreference: diet,
        recipeLanguage,
        credential,
        model: textModel,
      });
      onDishGenerated(dish);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate dish');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-orange-400" />
            <h2 className="text-base font-bold text-stone-100">
              AI Chef: Cook Any State or Dish on Earth
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-stone-400">
          Enter any dish from any continent, country, or Indian state. Generated recipes include step-by-step sensory cues, ways to cook, Protein/Carbs/Mix variants, and save automatically to your offline cookbook!
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">
              Dish Name or Craving *
            </label>
            <input
              type="text"
              required
              value={dishQuery}
              onChange={(e) => setDishQuery(e.target.value)}
              placeholder="e.g., Assamese Masor Tenga, Oaxacan Mole Negro, Andhra Gongura Pappu"
              className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Continent</label>
              <select
                value={continent}
                onChange={(e) => setContinent(e.target.value as ContinentId)}
                className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100"
              >
                {CONTINENTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="India, Japan, Mexico..."
                className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">
                State / Province / Region
              </label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Assam, Odisha, Hokkaido, Oaxaca..."
                className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">
                Diet Preference
              </label>
              <select
                value={diet}
                onChange={(e) => setDiet(e.target.value as DietType | 'Any')}
                className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100"
              >
                <option value="Any">Authentic (Any)</option>
                <option value="Veg">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Eggetarian">Eggetarian</option>
                <option value="Non-Veg">Non-Veg</option>
              </select>
            </div>
          </div>

          {country.trim().toLowerCase() === 'india' && (
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">
                India Zone (Optional)
              </label>
              <div className="flex gap-2">
                {(['North', 'South', 'East', 'West'] as IndiaZone[]).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setIndiaZone(indiaZone === z ? '' : z)}
                    className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold cursor-pointer ${
                      indiaZone === z
                        ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                        : 'border-stone-800 bg-stone-950 text-stone-400'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200 space-y-2">
              <p className="break-words">{error}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="rounded-lg bg-stone-800 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-stone-700 cursor-pointer"
              >
                Open Account / API Key Settings
              </button>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-700 px-4 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !dishQuery.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-bold text-stone-950 hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Crafting Recipe...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Teach Me This Dish
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
