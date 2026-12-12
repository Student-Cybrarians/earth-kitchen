import { Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import type { ActiveTimer } from '../types/culinary';

interface TimerDockProps {
  timers: ActiveTimer[];
  onToggleTimer: (id: string) => void;
  onResetTimer: (id: string) => void;
  onRemoveTimer: (id: string) => void;
}

function formatSec(total: number): string {
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TimerDock({
  timers,
  onToggleTimer,
  onResetTimer,
  onRemoveTimer,
}: TimerDockProps) {
  if (timers.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex max-w-sm flex-col gap-2 no-print">
      {timers.map((t) => {
        const done = t.remainingSeconds === 0;
        return (
          <div
            key={t.id}
            className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 shadow-xl backdrop-blur-md ${
              done
                ? 'border-emerald-400 bg-emerald-950/90 text-emerald-100 animate-pulse'
                : 'border-stone-700 bg-stone-900/95 text-stone-100'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Timer className={`h-4 w-4 shrink-0 ${done ? 'text-emerald-300' : 'text-orange-400'}`} />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold">{t.label}</div>
                <div className="truncate text-[10px] text-stone-400">{t.dishName}</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-sm font-bold tabular-nums">
                {done ? 'DONE!' : formatSec(t.remainingSeconds)}
              </span>
              {!done && (
                <button
                  type="button"
                  onClick={() => onToggleTimer(t.id)}
                  className="rounded-md bg-stone-800 p-1.5 hover:bg-stone-700 cursor-pointer"
                  aria-label={t.running ? 'Pause timer' : 'Resume timer'}
                >
                  {t.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => onResetTimer(t.id)}
                className="rounded-md bg-stone-800 p-1.5 hover:bg-stone-700 cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onRemoveTimer(t.id)}
                className="rounded-md bg-stone-800 p-1.5 text-stone-400 hover:bg-rose-900/60 hover:text-rose-200 cursor-pointer"
                aria-label="Remove timer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
