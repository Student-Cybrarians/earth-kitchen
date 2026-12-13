import { Check, Copy, Printer, Share2, ShoppingCart, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { GroceryItem } from '../types/culinary';
import { buildWhatsAppGroceryUrl, formatGroceryPlainText } from '../utils/recipeEngine';
import { sanitizeExternalUrl } from '../utils/security';

interface GroceryDrawerProps {
  open: boolean;
  onClose: () => void;
  items: GroceryItem[];
  onToggleItem: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

export function GroceryDrawer({
  open,
  onClose,
  items,
  onToggleItem,
  onRemoveItem,
  onClearAll,
}: GroceryDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatGroceryPlainText(items));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm no-print">
      <div className="flex h-full w-full max-w-md flex-col border-l border-stone-800 bg-stone-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-orange-400" />
            <h2 className="text-base font-bold text-stone-100">
              Smart Grocery List ({items.filter((i) => !i.checked).length})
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

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-stone-800 bg-stone-950/60 p-6 text-center text-xs text-stone-400">
              Open any dish and click <strong>"Add Unchecked to Grocery"</strong> to collect missing ingredients automatically scaled to your servings & macro mode.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                  item.checked
                    ? 'border-stone-800/50 bg-stone-950/40 text-stone-500 line-through'
                    : 'border-stone-800 bg-stone-950/80 text-stone-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  className="flex flex-1 items-center gap-2.5 text-left min-w-0 cursor-pointer"
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      item.checked
                        ? 'border-emerald-500 bg-emerald-500 text-stone-950'
                        : 'border-stone-600'
                    }`}
                  >
                    {item.checked && <Check className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{item.name}</div>
                    <div className="text-[10px] text-stone-400">
                      {item.amountText} · {item.dishName}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="rounded p-1 text-stone-500 hover:text-rose-400 cursor-pointer"
                  aria-label="Remove grocery item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-800 bg-stone-950/70 p-4 space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              <a
                href={sanitizeExternalUrl(buildWhatsAppGroceryUrl(items)) ?? '#'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Share2 className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-800 py-2 text-xs font-semibold text-stone-100 hover:bg-stone-700 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-800 py-2 text-xs font-semibold text-stone-100 hover:bg-stone-700 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                PDF/Print
              </button>
            </div>
            <button
              type="button"
              onClick={onClearAll}
              className="w-full rounded-xl border border-stone-800 py-1.5 text-xs text-stone-400 hover:text-rose-300 cursor-pointer"
            >
              Clear Entire List
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
