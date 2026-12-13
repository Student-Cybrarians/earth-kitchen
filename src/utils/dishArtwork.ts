import type { Dish } from '../types/culinary';
import { getIngredientVisual } from './ingredientVisuals';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

type PlatedStyle = 'curry-bowl' | 'dosa-platter' | 'biryani-handi' | 'noodle-bowl' | 'skillet-tacos' | 'plate-fillet' | 'steamed-snack';

function pickPlatedStyle(dish: Dish): PlatedStyle {
  const hay = `${dish.name} ${dish.cookingMethods.join(' ')} ${dish.tagline}`.toLowerCase();
  if (/dosa|pesarattu|appam|crepe/.test(hay)) return 'dosa-platter';
  if (/biryani|paella|jollof|rice|dalma|tehr/.test(hay)) return 'biryani-handi';
  if (/ramen|pad thai|pasta|cacio|bibimbap|noodle/.test(hay)) return 'noodle-bowl';
  if (/taco|litti|baati|misal|ceviche/.test(hay)) return 'skillet-tacos';
  if (/dhokla|avial|idli|momo/.test(hay)) return 'steamed-snack';
  if (/barramundi|fish|shorshe|roast|pepper/.test(hay)) return 'plate-fillet';
  return 'curry-bowl';
}

function getZoneGradient(dish: Dish): [string, string] {
  if (dish.indiaZone === 'South') return ['#064e3b', '#0f172a'];
  if (dish.indiaZone === 'East') return ['#0c4a6e', '#1c1917'];
  if (dish.indiaZone === 'West') return ['#881337', '#1c1917'];
  if (dish.indiaZone === 'North') return ['#7c2d12', '#1c1917'];
  if (dish.continent === 'Europe') return ['#713f12', '#1c1917'];
  if (dish.continent === 'Africa') return ['#7f1d1d', '#1c1917'];
  if (dish.continent === 'South America' || dish.continent === 'Oceania') return ['#164e63', '#1c1917'];
  return ['#431407', '#1c1917'];
}

function renderPlatingVector(style: PlatedStyle, accent: string): string {
  switch (style) {
    case 'dosa-platter':
      return `
        <ellipse cx="240" cy="142" rx="135" ry="62" fill="#15803d" opacity="0.92" stroke="#4ade80" stroke-width="2"/>
        <polygon points="130,152 340,108 320,170 148,176" fill="#d97706" stroke="#fde68a" stroke-width="2.5"/>
        <circle cx="170" cy="108" r="24" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="170" cy="108" r="17" fill="#fef3c7"/>
        <circle cx="235" cy="96" r="24" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="235" cy="96" r="17" fill="#dc2626"/>
        <circle cx="300" cy="106" r="24" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="300" cy="106" r="17" fill="#b45309"/>
      `;
    case 'biryani-handi':
      return `
        <ellipse cx="240" cy="158" rx="108" ry="44" fill="#78350f" stroke="#f59e0b" stroke-width="3"/>
        <ellipse cx="240" cy="130" rx="94" ry="38" fill="#fef3c7"/>
        <ellipse cx="240" cy="128" rx="82" ry="30" fill="#fbbf24" opacity="0.85"/>
        <circle cx="215" cy="122" r="11" fill="#ea580c"/>
        <circle cx="255" cy="130" r="12" fill="#dc2626"/>
        <circle cx="272" cy="116" r="9" fill="#f8fafc"/>
        <path d="M225 112 q12-10 24 0" stroke="#16a34a" stroke-width="4" fill="none" stroke-linecap="round"/>
      `;
    case 'noodle-bowl':
      return `
        <path d="M138 122 C138 192 342 192 342 122 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="3"/>
        <ellipse cx="240" cy="122" rx="102" ry="34" fill="#b45309"/>
        <path d="M168 124 q36-18 72 0 t72 0" stroke="#fde047" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M178 134 q32-16 64 0 t60 0" stroke="#facc15" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <circle cx="205" cy="112" r="16" fill="#ffffff"/>
        <circle cx="205" cy="112" r="9" fill="#f97316"/>
        <rect x="255" y="100" width="32" height="22" rx="6" fill="#22c55e" opacity="0.9"/>
      `;
    case 'skillet-tacos':
      return `
        <ellipse cx="240" cy="136" rx="115" ry="54" fill="#292524" stroke="#78716c" stroke-width="3"/>
        <rect x="348" y="128" width="52" height="14" rx="7" fill="#57534e"/>
        <ellipse cx="202" cy="134" rx="34" ry="20" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
        <ellipse cx="250" cy="124" rx="34" ry="20" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
        <ellipse cx="282" cy="144" rx="34" ry="20" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
        <circle cx="202" cy="132" r="8" fill="#ef4444"/>
        <circle cx="252" cy="122" r="8" fill="#16a34a"/>
        <circle cx="282" cy="142" r="8" fill="#ea580c"/>
      `;
    case 'steamed-snack':
      return `
        <ellipse cx="240" cy="142" rx="112" ry="50" fill="#e2e8f0" stroke="#94a3b8" stroke-width="3"/>
        <rect x="176" y="112" width="46" height="36" rx="6" fill="#facc15" stroke="#eab308" stroke-width="2"/>
        <rect x="230" y="104" width="46" height="36" rx="6" fill="#fde047" stroke="#eab308" stroke-width="2"/>
        <rect x="204" y="132" width="46" height="36" rx="6" fill="#facc15" stroke="#eab308" stroke-width="2"/>
        <circle cx="195" cy="124" r="2.5" fill="#1c1917"/>
        <circle cx="248" cy="118" r="2.5" fill="#1c1917"/>
        <path d="M250 110 q8-6 14 2" stroke="#16a34a" stroke-width="3" fill="none" stroke-linecap="round"/>
      `;
    case 'plate-fillet':
      return `
        <ellipse cx="240" cy="138" rx="118" ry="52" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
        <ellipse cx="240" cy="138" rx="92" ry="38" fill="#ea580c" opacity="0.25"/>
        <ellipse cx="236" cy="132" rx="58" ry="24" fill="#d97706" stroke="#fde68a" stroke-width="2"/>
        <circle cx="294" cy="144" r="14" fill="#facc15"/>
        <path d="M180 150 q20-12 40 0" stroke="#16a34a" stroke-width="5" fill="none" stroke-linecap="round"/>
      `;
    default: // curry-bowl
      return `
        <ellipse cx="240" cy="148" rx="108" ry="48" fill="#b45309" stroke="#fbbf24" stroke-width="3"/>
        <ellipse cx="240" cy="130" rx="92" ry="36" fill="${accent}"/>
        <path d="M204 128 q36-18 72 0 q-36 16-72 0" fill="#fef3c7" opacity="0.72"/>
        <circle cx="218" cy="126" r="10" fill="#fffbeb" opacity="0.9"/>
        <circle cx="262" cy="134" r="9" fill="#991b1b" opacity="0.7"/>
        <path d="M232 118 q10-12 20 0" stroke="#22c55e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      `;
  }
}

/**
 * Builds an instant, zero-network SVG data URI representing the final plated dish
 * with regional color palette, steam lines, and top ingredient visual badges.
 */
export function getDishArtworkDataUri(dish: Dish): string {
  const [g1, g2] = getZoneGradient(dish);
  const style = pickPlatedStyle(dish);
  const accent = dish.accentColor || '#ea580c';
  const regionLabel = dish.indiaZone
    ? `${dish.indiaZone} India · ${dish.state}`
    : `${dish.country} · ${dish.state}`;

  const topIngredients = dish.ingredients.slice(0, 4).map((i) => getIngredientVisual(i.name, i.category).emoji);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 240">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${g1}"/>
        <stop offset="100%" stop-color="${g2}"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="55%" r="48%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="480" height="240" fill="url(#bg)"/>
    <circle cx="240" cy="135" r="145" fill="url(#glow)"/>
    <path d="M205 78 q-6-14 2-26M240 72 q-6-14 2-26M275 78 q-6-14 2-26" stroke="#fde68a" stroke-opacity="0.55" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${renderPlatingVector(style, accent)}
    <rect x="16" y="194" width="448" height="32" rx="10" fill="#0c0a09" fill-opacity="0.72"/>
    <text x="28" y="214" font-family="system-ui,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="#fde68a">Final Dish · ${escapeXml(regionLabel)}</text>
    <text x="450" y="215" text-anchor="end" font-family="system-ui,Segoe UI Emoji,sans-serif" font-size="15">${topIngredients.join(' ')}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
