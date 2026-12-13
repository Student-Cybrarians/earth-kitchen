import { useRef, useState } from 'react';
import { Camera, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { scanFridgeAndSuggest } from '../services/geminiService';
import type { ResolvedAiCredential } from '../types/auth';
import type { FridgeScanResult, MacroMode } from '../types/culinary';
import { ACCEPTED_IMAGE_INPUT, readImageFileAsDataUrl } from '../utils/mediaUpload';

interface FridgeScannerModalProps {
  open: boolean;
  onClose: () => void;
  macroMode: MacroMode;
  credential: ResolvedAiCredential;
  textModel: string;
  onOpenSettings: () => void;
  onGenerateDishFromScan: (dishName: string, region: string) => void;
}

export function FridgeScannerModal({
  open,
  onClose,
  macroMode,
  credential,
  textModel,
  onOpenSettings,
  onGenerateDishFromScan,
}: FridgeScannerModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [regionHint, setRegionHint] = useState('Indian regional or global');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FridgeScanResult | null>(null);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFile = (file?: File) => {
    if (!file) return;
    setError('');
    void readImageFileAsDataUrl(file)
      .then((dataUrl) => {
        setPreviewUrl(dataUrl);
        setResult(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load image.'));
  };

  const handleAnalyze = async () => {
    if (credential.mode === 'none') {
      onOpenSettings();
      return;
    }
    if (!previewUrl) return;
    setLoading(true);
    setError('');
    try {
      const scan = await scanFridgeAndSuggest({
        imageBase64: previewUrl,
        regionHint,
        macroMode,
        credential,
        model: textModel,
      });
      setResult(scan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan fridge photo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-bold text-stone-100">
              Fridge & Spice-Rack Vision Scanner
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
          Snap your fridge shelf, vegetable basket, or Indian masala dabba. Gemini Vision detects every ingredient and recommends dishes tuned to your active <strong>{macroMode.toUpperCase()}</strong> mode.
        </p>

        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED_IMAGE_INPUT}
          capture="environment"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="hidden"
        />

        <div
          onClick={() => fileRef.current?.click()}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-stone-700 bg-stone-950/60 p-5 text-center hover:border-emerald-500/60 cursor-pointer"
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Fridge preview"
              className="max-h-52 rounded-xl object-contain"
            />
          ) : (
            <>
              <Upload className="h-8 w-8 text-stone-500" />
              <span className="text-xs font-semibold text-stone-300">
                Tap to take photo or upload fridge / spice box image
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={regionHint}
            onChange={(e) => setRegionHint(e.target.value)}
            placeholder="Preferred style (e.g., South Indian, Bengali, Mexican)"
            className="flex-1 rounded-xl border border-stone-800 bg-stone-950 px-3 py-2 text-xs text-stone-100"
          />
          <button
            type="button"
            disabled={!previewUrl || loading}
            onClick={() => void handleAnalyze()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-emerald-400 disabled:opacity-40 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? 'Scanning...' : 'Detect & Match Dishes'}
          </button>
        </div>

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

        {result && (
          <div className="space-y-3 border-t border-stone-800 pt-3">
            <div>
              <div className="text-xs font-bold text-stone-300 mb-1.5">Detected Ingredients</div>
              <div className="flex flex-wrap gap-1.5">
                {result.detectedIngredients.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] text-emerald-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-xs text-amber-100">
              <strong>15-Min Zero-Waste Idea:</strong> {result.quickCustomIdea}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-stone-300">Best Matching Dishes</div>
              {result.suggestedDishes.map((d) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-stone-800 bg-stone-950 p-3"
                >
                  <div>
                    <div className="text-sm font-bold text-stone-100">{d.name}</div>
                    <div className="text-[11px] text-orange-400">{d.region}</div>
                    <p className="text-xs text-stone-400 mt-0.5">{d.matchReason}</p>
                    {d.missingKeyItems.length > 0 && (
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Optional missing: {d.missingKeyItems.join(', ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onGenerateDishFromScan(d.name, d.region);
                      onClose();
                    }}
                    className="shrink-0 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-orange-400 cursor-pointer"
                  >
                    Cook This →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
