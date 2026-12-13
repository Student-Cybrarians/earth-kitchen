import { Languages } from 'lucide-react';
import type { AppLanguageCode, LanguageScopeMode } from '../types/culinary';
import { LANGUAGE_OPTIONS, LANGUAGE_SCOPE_OPTIONS } from '../utils/i18n';

interface LanguageControlsProps {
  languageCode: AppLanguageCode;
  languageScope: LanguageScopeMode;
  onChangeLanguage: (code: AppLanguageCode) => void;
  onChangeScope: (scope: LanguageScopeMode) => void;
  languageLabel?: string;
  scopeLabel?: string;
}

export function LanguageControls({
  languageCode,
  languageScope,
  onChangeLanguage,
  onChangeScope,
  languageLabel = 'Language',
  scopeLabel = 'Apply To',
}: LanguageControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-stone-800/90 bg-stone-950/70 px-3 py-2">
      <div className="flex items-center gap-1.5 text-xs text-stone-300">
        <Languages className="h-4 w-4 text-orange-400 shrink-0" />
        <label htmlFor="ek-lang-select" className="text-[11px] font-semibold text-stone-400">
          {languageLabel}:
        </label>
        <select
          id="ek-lang-select"
          value={languageCode}
          onChange={(e) => onChangeLanguage(e.target.value as AppLanguageCode)}
          className="rounded-lg border border-stone-700 bg-stone-900 px-2.5 py-1 text-xs font-semibold text-stone-100 focus:border-orange-500 focus:outline-none cursor-pointer"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.nativeLabel === opt.label
                ? opt.label
                : `${opt.nativeLabel} (${opt.label})`}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-stone-300">
        <label htmlFor="ek-scope-select" className="text-[11px] font-semibold text-stone-400">
          {scopeLabel}:
        </label>
        <select
          id="ek-scope-select"
          value={languageScope}
          onChange={(e) => onChangeScope(e.target.value as LanguageScopeMode)}
          title={LANGUAGE_SCOPE_OPTIONS.find((s) => s.id === languageScope)?.desc}
          className="rounded-lg border border-stone-700 bg-stone-900 px-2.5 py-1 text-xs font-semibold text-orange-200 focus:border-orange-500 focus:outline-none cursor-pointer"
        >
          {LANGUAGE_SCOPE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
