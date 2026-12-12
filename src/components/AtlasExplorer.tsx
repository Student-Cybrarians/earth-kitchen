import { Compass, Globe2, MapPin, Sparkles } from 'lucide-react';
import { INDIA_ZONES, WORLD_ATLAS } from '../data/geography';
import type { ContinentId, IndiaZone } from '../types/culinary';

interface AtlasExplorerProps {
  selectedContinent: ContinentId | 'All';
  selectedCountry: string | 'All';
  selectedState: string | 'All';
  selectedIndiaZone: IndiaZone | 'All';
  onSelectContinent: (c: ContinentId | 'All') => void;
  onSelectCountry: (country: string | 'All') => void;
  onSelectState: (state: string | 'All') => void;
  onSelectIndiaZone: (zone: IndiaZone | 'All') => void;
  onOpenAiGenerator: (prefillRegion?: {
    continent?: ContinentId;
    country?: string;
    state?: string;
    indiaZone?: IndiaZone;
  }) => void;
}

export function AtlasExplorer({
  selectedContinent,
  selectedCountry,
  selectedState,
  selectedIndiaZone,
  onSelectContinent,
  onSelectCountry,
  onSelectState,
  onSelectIndiaZone,
  onOpenAiGenerator,
}: AtlasExplorerProps) {
  const activeContinent = WORLD_ATLAS.find((c) => c.id === selectedContinent);
  const activeCountry = activeContinent?.countries.find((ct) => ct.name === selectedCountry);

  return (
    <section className="space-y-4 rounded-2xl border border-stone-800/90 bg-stone-900/50 p-4 sm:p-5">
      {/* India Quadrant Focus */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/20 text-sm">
              🇮🇳
            </span>
            <div>
              <h2 className="text-sm font-bold text-stone-100 sm:text-base">
                India Culinary Quadrants (North · South · East · West)
              </h2>
              <p className="text-xs text-stone-400">
                Deep regional state techniques, tempering fats & spice DNA
              </p>
            </div>
          </div>
          {selectedIndiaZone !== 'All' && (
            <button
              type="button"
              onClick={() => {
                onSelectIndiaZone('All');
                onSelectState('All');
              }}
              className="text-xs font-medium text-orange-400 hover:text-orange-300 cursor-pointer"
            >
              Reset India Zone
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {INDIA_ZONES.map((z) => {
            const active = selectedIndiaZone === z.zone;
            return (
              <button
                key={z.zone}
                type="button"
                onClick={() => {
                  onSelectContinent('Asia');
                  onSelectCountry('India');
                  onSelectState('All');
                  onSelectIndiaZone(active ? 'All' : z.zone);
                }}
                className={`group rounded-xl border p-3 text-left transition cursor-pointer bg-gradient-to-br ${z.gradient} ${
                  active
                    ? 'border-orange-400 ring-1 ring-orange-400/40'
                    : 'border-stone-800 hover:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-stone-100">{z.title}</span>
                  <Compass
                    className={`h-4 w-4 ${
                      active ? 'text-orange-400' : 'text-stone-500 group-hover:text-stone-300'
                    }`}
                  />
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-stone-300">{z.subtitle}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {z.states.slice(0, 4).map((st) => (
                    <span
                      key={st}
                      className="rounded bg-stone-950/60 px-1.5 py-0.5 text-[10px] text-stone-300"
                    >
                      {st}
                    </span>
                  ))}
                  {z.states.length > 4 && (
                    <span className="rounded bg-stone-950/60 px-1.5 py-0.5 text-[10px] text-stone-400">
                      +{z.states.length - 4}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* World Continent -> Country -> State Drilldown */}
      <div className="border-t border-stone-800/80 pt-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
            <Globe2 className="h-4 w-4 text-amber-400" />
            All Continents → Countries → States
          </div>
          <button
            type="button"
            onClick={() =>
              onOpenAiGenerator({
                continent: selectedContinent === 'All' ? undefined : selectedContinent,
                country: selectedCountry === 'All' ? undefined : selectedCountry,
                state: selectedState === 'All' ? undefined : selectedState,
                indiaZone: selectedIndiaZone === 'All' ? undefined : selectedIndiaZone,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-xs font-bold text-stone-950 shadow-sm hover:brightness-110 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Cook Any State/Dish with AI
          </button>
        </div>

        {/* Continents Row */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              onSelectContinent('All');
              onSelectCountry('All');
              onSelectState('All');
              onSelectIndiaZone('All');
            }}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              selectedContinent === 'All'
                ? 'bg-stone-100 text-stone-950'
                : 'bg-stone-800/80 text-stone-300 hover:bg-stone-700'
            }`}
          >
            All Earth
          </button>
          {WORLD_ATLAS.map((cont) => (
            <button
              key={cont.id}
              type="button"
              onClick={() => {
                onSelectContinent(cont.id);
                onSelectCountry('All');
                onSelectState('All');
                if (cont.id !== 'Asia') onSelectIndiaZone('All');
              }}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                selectedContinent === cont.id
                  ? 'bg-orange-500 text-stone-950'
                  : 'bg-stone-800/80 text-stone-300 hover:bg-stone-700'
              }`}
            >
              {cont.id}
            </button>
          ))}
        </div>

        {/* Countries Row */}
        {activeContinent && (
          <div className="flex flex-wrap items-center gap-1.5 pl-1">
            <span className="text-[11px] font-medium text-stone-500 mr-1">Country:</span>
            <button
              type="button"
              onClick={() => {
                onSelectCountry('All');
                onSelectState('All');
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                selectedCountry === 'All'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-stone-800/60 text-stone-300 hover:bg-stone-800'
              }`}
            >
              All {activeContinent.id}
            </button>
            {activeContinent.countries.map((ct) => (
              <button
                key={ct.name}
                type="button"
                onClick={() => {
                  onSelectCountry(ct.name);
                  onSelectState('All');
                  if (ct.name !== 'India') onSelectIndiaZone('All');
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  selectedCountry === ct.name
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-stone-800/60 text-stone-300 hover:bg-stone-800'
                }`}
              >
                {ct.flag} {ct.name}
              </button>
            ))}
          </div>
        )}

        {/* States Row */}
        {activeCountry && (
          <div className="flex flex-wrap items-center gap-1.5 pl-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 mr-1">
              <MapPin className="h-3 w-3" /> State:
            </span>
            <button
              type="button"
              onClick={() => onSelectState('All')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                selectedState === 'All'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-stone-800/60 text-stone-300 hover:bg-stone-800'
              }`}
            >
              All States
            </button>
            {activeCountry.states
              .filter(
                (st) =>
                  selectedIndiaZone === 'All' ||
                  activeCountry.name !== 'India' ||
                  st.indiaZone === selectedIndiaZone,
              )
              .map((st) => (
                <button
                  key={st.name}
                  type="button"
                  onClick={() => onSelectState(st.name)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    selectedState === st.name
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-stone-800/60 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  {st.name}
                </button>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
