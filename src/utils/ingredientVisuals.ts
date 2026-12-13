import type { IngredientCategory } from '../types/culinary';

export interface IngredientVisual {
  emoji: string;
  label: string;
  bgClass: string;
  borderClass: string;
}

const KEYWORD_VISUALS: { pattern: RegExp; emoji: string; label: string }[] = [
  { pattern: /\b(chicken|drumstick|thigh|breast|meat|lamb|goat)\b/i, emoji: '🍗', label: 'Poultry / Meat' },
  { pattern: /\b(fish|rohu|hilsa|pomfret|barramundi|snapper|bass)\b/i, emoji: '🐟', label: 'Fresh Fish' },
  { pattern: /\b(prawn|prawns|shrimp|seafood)\b/i, emoji: '🍤', label: 'Seafood' },
  { pattern: /\b(eggplant|brinjal)\b/i, emoji: '🍆', label: 'Eggplant' },
  { pattern: /\b(egg|eggs)\b/i, emoji: '🥚', label: 'Eggs' },
  { pattern: /\b(paneer|chhena|cheese|pecorino|tofu|tempeh)\b/i, emoji: '🧀', label: 'Paneer / Cheese' },
  { pattern: /\b(yogurt|curd|milk|cream|buttermilk)\b/i, emoji: '🥛', label: 'Dairy' },
  { pattern: /\b(butter|ghee|kibbeh)\b/i, emoji: '🧈', label: 'Butter / Ghee' },
  { pattern: /\b(batter|bread|pav|tortilla|kulcha|injera|appam|flour|atta|besan|sattu|semolina)\b/i, emoji: '🫓', label: 'Batter / Flour' },
  { pattern: /\b(potato|potatoes|camote)\b/i, emoji: '🥔', label: 'Potato' },
  { pattern: /\b(tomato|tomatoes)\b/i, emoji: '🍅', label: 'Tomato' },
  { pattern: /\b(onion|onions|shallot|shallots|scallion|scallions|chive|chives)\b/i, emoji: '🧅', label: 'Onion / Allium' },
  { pattern: /\b(chili|chilies|chile|peppercorn|peppercorns|pepper|peppers|guajillo|aji|berbere|paprika)\b/i, emoji: '🌶️', label: 'Chili / Pepper' },
  { pattern: /\bgarlic\b/i, emoji: '🧄', label: 'Garlic' },
  { pattern: /\bginger\b/i, emoji: '🫚', label: 'Ginger' },
  { pattern: /\boil\b/i, emoji: '🫗', label: 'Cooking Oil' },
  { pattern: /\b(lemon|lime|tamarind|kokum|amchur)\b/i, emoji: '🍋', label: 'Citrus / Tang' },
  { pattern: /\bcoconut\b/i, emoji: '🥥', label: 'Coconut' },
  { pattern: /\b(pumpkin|squash)\b/i, emoji: '🎃', label: 'Pumpkin' },
  { pattern: /\b(carrot|carrots)\b/i, emoji: '🥕', label: 'Carrot' },
  { pattern: /\b(corn|choclo)\b/i, emoji: '🌽', label: 'Sweet Corn' },
  { pattern: /\b(mushroom|mushrooms|shiitake)\b/i, emoji: '🍄', label: 'Mushroom' },
  { pattern: /\bpineapple\b/i, emoji: '🍍', label: 'Pineapple' },
  { pattern: /\bavocado\b/i, emoji: '🥑', label: 'Avocado' },
  { pattern: /\b(spinach|bok choy|greens|mint|cilantro|coriander|curry leaves|basil|thyme|rosemary|methi)\b/i, emoji: '🌿', label: 'Herbs & Greens' },
  { pattern: /\b(rice|basmati|gobindobhog|bomba|quinoa)\b/i, emoji: '🍚', label: 'Rice / Grain' },
  { pattern: /\b(noodle|noodles|ramen|pasta|spaghetti|tonnarelli)\b/i, emoji: '🍝', label: 'Noodles / Pasta' },
  { pattern: /\b(dal|lentil|lentils|chana|chickpea|chickpeas|bean|beans|moong|urad|sprout|sprouts|peanut|peanuts|cashew|cashews|edamame)\b/i, emoji: '🫘', label: 'Lentils & Nuts' },
  { pattern: /\b(honey|jaggery|sugar)\b/i, emoji: '🍯', label: 'Natural Sweetener' },
  { pattern: /\b(tea|broth|stock|water)\b/i, emoji: '🍵', label: 'Stock / Infusion' },
  { pattern: /\b(spice|spices|masala|cumin|turmeric|cardamom|fennel|mustard|kalonji|ajwain|panch|saffron|miso|gochujang|soy|salt)\b/i, emoji: '🫙', label: 'Spices & Pantry' },
];

const CATEGORY_STYLE: Record<IngredientCategory, { bgClass: string; borderClass: string; fallbackEmoji: string }> = {
  produce: {
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/30',
    fallbackEmoji: '🥬',
  },
  protein: {
    bgClass: 'bg-rose-500/15',
    borderClass: 'border-rose-500/30',
    fallbackEmoji: '🥩',
  },
  spice: {
    bgClass: 'bg-amber-500/15',
    borderClass: 'border-amber-500/30',
    fallbackEmoji: '🫙',
  },
  grain: {
    bgClass: 'bg-yellow-500/15',
    borderClass: 'border-yellow-500/30',
    fallbackEmoji: '🌾',
  },
  dairy: {
    bgClass: 'bg-sky-500/15',
    borderClass: 'border-sky-500/30',
    fallbackEmoji: '🧈',
  },
  pantry: {
    bgClass: 'bg-orange-500/15',
    borderClass: 'border-orange-500/30',
    fallbackEmoji: '🥣',
  },
};

export function getIngredientVisual(
  name: string,
  category: IngredientCategory,
): IngredientVisual {
  const catStyle = CATEGORY_STYLE[category] ?? CATEGORY_STYLE.pantry;
  for (const entry of KEYWORD_VISUALS) {
    if (entry.pattern.test(name)) {
      return {
        emoji: entry.emoji,
        label: entry.label,
        bgClass: catStyle.bgClass,
        borderClass: catStyle.borderClass,
      };
    }
  }
  return {
    emoji: catStyle.fallbackEmoji,
    label: category,
    bgClass: catStyle.bgClass,
    borderClass: catStyle.borderClass,
  };
}
