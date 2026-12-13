import { useState } from 'react';
import type { CookingStep } from '../types/culinary';
import { getStepSceneMeta, type StepSceneType } from '../utils/stepVisuals';

interface StepVisualSceneProps {
  step: CookingStep;
  realSceneUrl?: string;
}

function renderSceneArtwork(scene: StepSceneType, heat: CookingStep['heat']) {
  const hasFlame = heat !== 'Off';
  const flameColor =
    heat === 'High'
      ? '#ef4444'
      : heat === 'Medium-High'
        ? '#f97316'
        : heat === 'Medium'
          ? '#f59e0b'
          : '#fbbf24';

  switch (scene) {
    case 'prep':
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24 shrink-0 rounded-xl bg-stone-950/90 border border-purple-500/25">
          <rect x="14" y="42" width="56" height="16" rx="4" fill="#78350f" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="30" cy="40" r="6" fill="#ef4444" />
          <circle cx="44" cy="39" r="5" fill="#22c55e" />
          <circle cx="56" cy="41" r="5" fill="#fde047" />
          <path d="M74 22 L102 36 L98 44 L70 30 Z" fill="#cbd5e1" />
          <rect x="96" y="34" width="14" height="6" rx="2" fill="#475569" transform="rotate(24 96 34)" />
        </svg>
      );
    case 'temper':
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24 shrink-0 rounded-xl bg-stone-950/90 border border-amber-500/30">
          <ellipse cx="52" cy="44" rx="26" ry="12" fill="#451a03" stroke="#f59e0b" strokeWidth="2" />
          <line x1="78" y1="44" x2="108" y2="34" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="44" cy="42" r="2.5" fill="#fef08a" />
          <circle cx="54" cy="38" r="2.5" fill="#1c1917" />
          <circle cx="60" cy="45" r="2.5" fill="#22c55e" />
          <path d="M40 26 q4-8 8 0M54 22 q4-8 8 0" stroke="#fbbf24" strokeWidth="2" fill="none" strokeLinecap="round" />
          {hasFlame && <path d="M40 62 q12-10 24 0" stroke={flameColor} strokeWidth="3.5" fill="none" strokeLinecap="round" />}
        </svg>
      );
    case 'sear':
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24 shrink-0 rounded-xl bg-stone-950/90 border border-rose-500/30">
          <path d="M20 38 C20 54 88 54 88 38 Z" fill="#1c1917" stroke="#78716c" strokeWidth="2" />
          <line x1="88" y1="38" x2="112" y2="28" stroke="#57534e" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="44" cy="36" rx="10" ry="6" fill="#ea580c" />
          <ellipse cx="64" cy="36" rx="10" ry="6" fill="#d97706" />
          <path d="M36 62 l6-8 l6 8 l6-8 l6 8 l6-8 l6 8" stroke={flameColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'steam':
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24 shrink-0 rounded-xl bg-stone-950/90 border border-sky-500/30">
          <rect x="26" y="34" width="68" height="22" rx="6" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          <path d="M24 34 Q60 18 96 34 Z" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="60" cy="22" r="4" fill="#f59e0b" />
          <path d="M44 16 q-4-8 2-12M60 14 q-4-8 2-12M76 16 q-4-8 2-12" stroke="#7dd3fc" strokeWidth="2" fill="none" strokeLinecap="round" />
          {hasFlame && <path d="M42 63 q18-8 36 0" stroke={flameColor} strokeWidth="3" fill="none" strokeLinecap="round" />}
        </svg>
      );
    case 'plate':
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24 shrink-0 rounded-xl bg-stone-950/90 border border-emerald-500/30">
          <ellipse cx="60" cy="42" rx="38" ry="18" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          <ellipse cx="60" cy="42" rx="24" ry="11" fill="#ea580c" opacity="0.85" />
          <circle cx="54" cy="40" r="4" fill="#fde047" />
          <path d="M56 33 q6-6 12 0" stroke="#16a34a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    default: // simmer
      return (
        <svg viewBox="0 0 120 76" className="h-16 w-24 shrink-0 rounded-xl bg-stone-950/90 border border-orange-500/30">
          <path d="M24 30 L96 30 L90 54 C88 58 32 58 30 54 Z" fill="#7c2d12" stroke="#f97316" strokeWidth="2" />
          <ellipse cx="60" cy="30" rx="36" ry="8" fill="#ea580c" />
          <circle cx="48" cy="29" r="3" fill="#fef3c7" opacity="0.85" />
          <circle cx="64" cy="31" r="2.5" fill="#fef3c7" opacity="0.85" />
          <circle cx="72" cy="28" r="2" fill="#fef3c7" opacity="0.85" />
          {hasFlame && <path d="M40 64 q20-8 40 0" stroke={flameColor} strokeWidth="3" fill="none" strokeLinecap="round" />}
        </svg>
      );
  }
}

export function StepVisualScene({ step, realSceneUrl }: StepVisualSceneProps) {
  const meta = getStepSceneMeta(step);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const activeRealUrl = realSceneUrl && realSceneUrl !== brokenUrl ? realSceneUrl : undefined;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-stone-800/80 bg-stone-900/75 p-2.5">
      {activeRealUrl ? (
        <img
          src={activeRealUrl}
          alt={`${meta.phaseLabel} — ${step.technique}`}
          loading="lazy"
          onError={() => setBrokenUrl(activeRealUrl)}
          className="h-16 w-24 shrink-0 rounded-xl border border-stone-700 bg-stone-950 object-cover"
        />
      ) : (
        renderSceneArtwork(meta.scene, step.heat)
      )}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-950"
            style={{ backgroundColor: meta.accentHex }}
          >
            {meta.phaseLabel}
          </span>
          <span className="rounded-md border border-stone-700 bg-stone-950 px-2 py-0.5 text-[10px] font-semibold text-stone-300">
            {meta.actionBadge}
          </span>
        </div>
        <p className="text-[11px] text-stone-400">
          Visual Stage: <strong className="text-stone-200">{step.technique}</strong> · Burner:{' '}
          <strong className="text-amber-300">
            {meta.heatEmoji} {step.heat}
          </strong>
        </p>
      </div>
    </div>
  );
}
