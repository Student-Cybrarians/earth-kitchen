import { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChefHat,
  Download,
  History,
  MessageSquare,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UserCircle2,
  X,
} from 'lucide-react';
import type { HistoryEventType, UserHistoryEntry } from '../utils/historyDb';

interface HistoryModalProps {
  open: boolean;
  onClose: () => void;
  userName: string;
  userEmail?: string;
  userId: string;
  entries: UserHistoryEntry[];
  allUsers: { userId: string; userName: string; count: number }[];
  onOpenDishById: (dishId: string) => void;
  onClearHistory: () => void;
  guestHistoryCount?: number;
  onMergeGuestHistory?: () => void;
}

const EVENT_META: Record<
  HistoryEventType,
  { label: string; badgeClass: string; icon: typeof ChefHat }
> = {
  dish_opened: {
    label: 'Cooked / Viewed',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    icon: ChefHat,
  },
  step_completed: {
    label: 'Step Done',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    icon: CheckCircle2,
  },
  ai_dish_generated: {
    label: 'AI Recipe Crafted',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    icon: Sparkles,
  },
  chef_question: {
    label: 'Chef Q&A',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    icon: MessageSquare,
  },
  fridge_scan: {
    label: 'Fridge Scan',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
    icon: Camera,
  },
  app_updated: {
    label: 'App Updated',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    icon: RefreshCw,
  },
};

export function HistoryModal({
  open,
  onClose,
  userName,
  userEmail,
  userId,
  entries,
  allUsers,
  onOpenDishById,
  onClearHistory,
  guestHistoryCount = 0,
  onMergeGuestHistory,
}: HistoryModalProps) {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<HistoryEventType | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (filterType !== 'all' && e.eventType !== filterType) return false;
      if (!q) return true;
      return (
        (e.dishName?.toLowerCase().includes(q) ?? false) ||
        (e.region?.toLowerCase().includes(q) ?? false) ||
        (e.detail?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [entries, filterType, query]);

  const stats = useMemo(() => {
    const dishesCooked = new Set(
      entries.filter((e) => e.eventType === 'dish_opened' && e.dishId).map((e) => e.dishId),
    ).size;
    const stepsDone = entries.filter((e) => e.eventType === 'step_completed').length;
    const aiDishes = entries.filter((e) => e.eventType === 'ai_dish_generated').length;
    const questions = entries.filter((e) => e.eventType === 'chef_question').length;
    return { dishesCooked, stepsDone, aiDishes, questions };
  }, [entries]);

  if (!open) return null;

  const handleExportJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          { exportedAt: new Date().toISOString(), userId, userName, entries },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `earthkitchen-history-${userId.replace(/[^a-z0-9_-]/gi, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-2xl max-h-[90vh] flex-col rounded-2xl border border-stone-800 bg-stone-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-orange-400" />
            <div>
              <h2 className="text-base font-bold text-stone-100">
                User Cooking History Database
              </h2>
              <p className="flex items-center gap-1.5 text-[11px] text-stone-400">
                <UserCircle2 className="h-3.5 w-3.5 text-sky-400" />
                <span>
                  Profile: <strong className="text-stone-200">{userName}</strong>
                  {userEmail ? ` (${userEmail})` : ''} · {allUsers.length || 1} local profile(s)
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary Stats */}
        {userId !== 'guest' && guestHistoryCount > 0 && onMergeGuestHistory && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 bg-amber-500/10 px-5 py-2.5 text-xs text-amber-200">
            <span>
              <strong>{guestHistoryCount}</strong> guest cooking event(s) available to merge into your account history.
            </span>
            <button
              type="button"
              onClick={onMergeGuestHistory}
              className="rounded-lg bg-amber-400 px-3 py-1 text-[11px] font-bold text-stone-950 hover:bg-amber-300 cursor-pointer"
            >
              Merge Guest History
            </button>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 border-b border-stone-800/80 bg-stone-950/50 px-5 py-3 text-center">
          <div className="rounded-xl border border-stone-800 bg-stone-900/90 py-2">
            <div className="text-base font-extrabold text-orange-400">{stats.dishesCooked}</div>
            <div className="text-[10px] text-stone-400">Dishes Opened</div>
          </div>
          <div className="rounded-xl border border-stone-800 bg-stone-900/90 py-2">
            <div className="text-base font-extrabold text-emerald-400">{stats.stepsDone}</div>
            <div className="text-[10px] text-stone-400">Steps Completed</div>
          </div>
          <div className="rounded-xl border border-stone-800 bg-stone-900/90 py-2">
            <div className="text-base font-extrabold text-amber-300">{stats.aiDishes}</div>
            <div className="text-[10px] text-stone-400">AI Crafted</div>
          </div>
          <div className="rounded-xl border border-stone-800 bg-stone-900/90 py-2">
            <div className="text-base font-extrabold text-sky-400">{stats.questions}</div>
            <div className="text-[10px] text-stone-400">Chef Q&amp;A</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 border-b border-stone-800/80 px-5 py-3">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your dish, region, or chef Q&A..."
              className="w-full rounded-xl border border-stone-800 bg-stone-950 pl-8 pr-3 py-1.5 text-xs text-stone-100 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as HistoryEventType | 'all')}
            className="rounded-xl border border-stone-800 bg-stone-950 px-3 py-1.5 text-xs text-stone-200"
          >
            <option value="all">All Activity ({entries.length})</option>
            <option value="dish_opened">Dishes Viewed</option>
            <option value="step_completed">Steps Completed</option>
            <option value="ai_dish_generated">AI Recipes</option>
            <option value="chef_question">Chef Questions</option>
            <option value="fridge_scan">Fridge Scans</option>
            <option value="app_updated">Updates</option>
          </select>
        </div>

        {/* Timeline List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-stone-800 bg-stone-950/60 p-8 text-center text-xs text-stone-400">
              No cooking history recorded for <strong>{userName}</strong> yet. Open any dish, complete a step, or ask Gemini Chef to populate your personal timeline!
            </div>
          ) : (
            filtered.map((item) => {
              const meta = EVENT_META[item.eventType];
              const Icon = meta.icon;
              return (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-stone-800 bg-stone-950/75 p-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                      >
                        <Icon className="h-3 w-3" />
                        {meta.label}
                      </span>
                      <span className="text-[10px] text-stone-500">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                    {item.dishName && (
                      <div className="text-xs font-bold text-stone-100">
                        {item.dishName}
                        {item.region && (
                          <span className="ml-1.5 font-normal text-stone-400">
                            · {item.region}
                          </span>
                        )}
                      </div>
                    )}
                    {item.detail && (
                      <p className="text-xs text-stone-300 break-words">{item.detail}</p>
                    )}
                    {item.macroMode && (
                      <div className="text-[10px] text-stone-500">
                        Mode: {item.macroMode.toUpperCase()}
                        {item.servings ? ` · ${item.servings} servings` : ''}
                        {item.spiceLevel ? ` · ${item.spiceLevel}` : ''}
                      </div>
                    )}
                  </div>

                  {item.dishId && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenDishById(item.dishId!);
                        onClose();
                      }}
                      className="shrink-0 rounded-lg bg-orange-500/15 px-2.5 py-1 text-[11px] font-semibold text-orange-300 hover:bg-orange-500 hover:text-stone-950 cursor-pointer"
                    >
                      Open →
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-800 bg-stone-950/70 px-5 py-3">
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800 disabled:opacity-40 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export My History (JSON)
          </button>

          <button
            type="button"
            disabled={entries.length === 0}
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear My History
          </button>
        </div>
      </div>
    </div>
  );
}
