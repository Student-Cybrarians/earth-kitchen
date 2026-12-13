import type { AppLanguageCode, LanguageScopeMode } from '../types/culinary';

export interface LanguageOption {
  code: AppLanguageCode;
  label: string;
  nativeLabel: string;
  geminiName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', geminiName: 'English' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', geminiName: 'Kannada (ಕನ್ನಡ)' },
  { code: 'kanglish', label: 'Kanglish', nativeLabel: 'Kanglish', geminiName: 'Kanglish (Kannada written in English/Latin script)' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', geminiName: 'Hindi (हिन्दी)' },
  { code: 'hinglish', label: 'Hinglish', nativeLabel: 'Hinglish', geminiName: 'Hinglish (Hindi written in English/Latin script)' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', geminiName: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', geminiName: 'Telugu (తెలుగు)' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', geminiName: 'Malayalam (മലയാളം)' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', geminiName: 'Spanish (Español)' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', geminiName: 'French (Français)' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', geminiName: 'Japanese (日本語)' },
];

export const LANGUAGE_SCOPE_OPTIONS: {
  id: LanguageScopeMode;
  label: string;
  desc: string;
}[] = [
  { id: 'both', label: 'Both App & Recipes', desc: 'Translate entire app UI, dishes, ingredients & steps' },
  { id: 'app-only', label: 'Whole App Only', desc: 'Translate menus, buttons & labels; keep recipes English' },
  { id: 'recipe-only', label: 'Steps & Recipes Only', desc: 'Keep menus English; translate recipes, steps & Chef AI' },
];

export interface UiStrings {
  brandTitle: string;
  brandMean: string;
  atlasTab: string;
  pantryTab: string;
  fridgeScan: string;
  grocery: string;
  history: string;
  profile: string;
  about: string;
  feedback: string;
  searchPlaceholder: string;
  mastheadEyebrow: string;
  mastheadHeadline: string;
  mastheadSubtext: string;
  languageLabel: string;
  scopeLabel: string;
  backToRecipes: string;
  cookGuide: string;
  ingredientsHeading: string;
  waysToCookHeading: string;
  stepsHeading: string;
  stepsSubheading: string;
  sensoryCueLabel: string;
  proTipLabel: string;
  previousStep: string;
  nextStep: string;
  notesHeading: string;
  addAllGrocery: string;
  readStepAloud: string;
  stopReading: string;
  translatingBanner: string;
}

const EN_STRINGS: UiStrings = {
  brandTitle: "Earth's Kitchen",
  brandMean: 'Bhumiya Adugemane · ಭೂಮಿಯ ಅಡುಗೆಮನೆ · भूमिया अडुगेमने',
  atlasTab: 'Culinary Atlas',
  pantryTab: 'Pantry Menu',
  fridgeScan: 'Fridge Scan',
  grocery: 'Grocery',
  history: 'History',
  profile: 'Profile',
  about: 'About',
  feedback: 'Feedback',
  searchPlaceholder: 'Search dish, state, spice, or India zone...',
  mastheadEyebrow: "Earth's Kitchen · Bhumiya Adugemane",
  mastheadHeadline: 'Cook Every State, Continent & Kitchen Classic',
  mastheadSubtext: 'Switch viewing layouts, pick your preferred language, or open the',
  languageLabel: 'Language',
  scopeLabel: 'Apply To',
  backToRecipes: 'Back to All Recipes',
  cookGuide: 'Cook Guide →',
  ingredientsHeading: 'Ingredients',
  waysToCookHeading: 'Ways to Cook',
  stepsHeading: 'Step-by-Step Cooking Guide',
  stepsSubheading: 'Tap any step to focus · Chef AI automatically follows your active step',
  sensoryCueLabel: 'Sensory Cue',
  proTipLabel: 'Pro Tip',
  previousStep: '← Previous Step',
  nextStep: 'Next Step →',
  notesHeading: 'My Kitchen Notes (Saved Offline)',
  addAllGrocery: 'Add Unchecked to Grocery',
  readStepAloud: 'Read Step Aloud',
  stopReading: 'Stop Reading',
  translatingBanner: 'Translating recipe, ingredients & steps...',
};

const TRANSLATIONS: Record<AppLanguageCode, Partial<UiStrings>> = {
  en: EN_STRINGS,
  kn: {
    brandTitle: 'ಭೂಮಿಯ ಅಡುಗೆಮನೆ',
    brandMean: "Earth's Kitchen · Bhumiya Adugemane · भूमिया अडुगेमने",
    atlasTab: 'ಅಡುಗೆ ಅಟ್ಲಾಸ್',
    pantryTab: 'ಪದಾರ್ಥಗಳ ಮೆನು',
    fridgeScan: 'ಫ್ರಿಜ್ ಸ್ಕ್ಯಾನ್',
    grocery: 'ದಿನಸಿ ಪಟ್ಟಿ',
    history: 'ಇತಿಹಾಸ',
    profile: 'ಪ್ರೊಫೈಲ್',
    about: 'ಬಗ್ಗೆ',
    feedback: 'ಪ್ರತಿಕ್ರಿಯೆ',
    searchPlaceholder: 'ಅಡುಗೆ, ರಾಜ್ಯ, ಮಸಾಲೆ ಅಥವಾ ಭಾರತೀಯ ವಲಯ ಹುಡುಕಿ...',
    mastheadEyebrow: 'ಭೂಮಿಯ ಅಡುಗೆಮನೆ · ಜಾಗತಿಕ ಮತ್ತು ಭಾರತೀಯ ಸ್ಟುಡಿಯೋ',
    mastheadHeadline: 'ಪ್ರತಿ ರಾಜ್ಯ, ಖಂಡ ಮತ್ತು ಅಡುಗೆಮನೆಯ ರುಚಿಯನ್ನು ತಯಾರಿಸಿ',
    mastheadSubtext: 'ಹೋಮ್ ಲೇಔಟ್ ಬದಲಾಯಿಸಿ, ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ತೆರೆಯಿರಿ',
    languageLabel: 'ಭಾಷೆ',
    scopeLabel: 'ಅನ್ವಯಿಸಿ',
    backToRecipes: 'ಎಲ್ಲಾ ಅಡುಗೆಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
    cookGuide: 'ಅಡುಗೆ ಮಾರ್ಗದರ್ಶಿ →',
    ingredientsHeading: 'ಬೇಕಾಗುವ ಸಾಮಗ್ರಿಗಳು',
    waysToCookHeading: 'ಅಡುಗೆ ವಿಧಾನಗಳು',
    stepsHeading: 'ಹಂತ-ಹಂತದ ಅಡುಗೆ ಮಾರ್ಗದರ್ಶಿ',
    stepsSubheading: 'ಯಾವುದೇ ಹಂತವನ್ನು ಟ್ಯಾಪ್ ಮಾಡಿ · AI ಚೆಫ್ ನಿಮ್ಮ ಜೊತೆಗಿರುತ್ತದೆ',
    sensoryCueLabel: 'ಸಂವೇದನಾ ಸೂಚನೆ',
    proTipLabel: 'ಚೆಫ್ ಸಲಹೆ',
    previousStep: '← ಹಿಂದಿನ ಹಂತ',
    nextStep: 'ಮುಂದಿನ ಹಂತ →',
    notesHeading: 'ನನ್ನ ಅಡುಗೆ ಟಿಪ್ಪಣಿಗಳು (ಆಫ್‌ಲೈನ್)',
    addAllGrocery: 'ದಿನಸಿ ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ',
    readStepAloud: 'ಹಂತವನ್ನು ಓದಿ',
    stopReading: 'ನಿಲ್ಲಿಸಿ',
    translatingBanner: 'ಅಡುಗೆ ಮತ್ತು ಹಂತಗಳನ್ನು ಕನ್ನಡಕ್ಕೆ ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...',
  },
  kanglish: {
    brandTitle: 'Bhumiya Adugemane',
    brandMean: "Earth's Kitchen · ಭೂಮಿಯ ಅಡುಗೆಮನೆ · भूमिया अडुगेमने",
    atlasTab: 'Aduge Atlas',
    pantryTab: 'Samagri Menu',
    fridgeScan: 'Fridge Scan',
    grocery: 'Dinasi List',
    history: 'Itihaasa',
    profile: 'Profile',
    about: 'App Bagge',
    feedback: 'Feedback',
    searchPlaceholder: 'Aduge, rajya, masala athava zone huduki...',
    mastheadEyebrow: "Bhumiya Adugemane · Earth's Kitchen Studio",
    mastheadHeadline: 'Prati Rajya, Desha mattu Mane Adugeyanna Kalyiri',
    mastheadSubtext: 'Layout badalisi, bhashe select maadi athava open maadi',
    languageLabel: 'Bhashe',
    scopeLabel: 'Apply Maadi',
    backToRecipes: 'Ella Adugege Wapas',
    cookGuide: 'Aduge Guide →',
    ingredientsHeading: 'Bekagiruva Samagrigalu',
    waysToCookHeading: 'Maaduva Vidhanagalu',
    stepsHeading: 'Step-by-Step Aduge Vidhana',
    stepsSubheading: 'Step tap maadi · Chef AI nimma jothe ide',
    sensoryCueLabel: 'Suchene (Cue)',
    proTipLabel: 'Chef Tip',
    previousStep: '← Hindina Step',
    nextStep: 'Mundina Step →',
    notesHeading: 'Nanna Kitchen Notes',
    addAllGrocery: 'Dinasi List ge Serisi',
    readStepAloud: 'Step Odi',
    stopReading: 'Nillisi',
    translatingBanner: 'Recipe mattu steps Kanglish ge translate aaguttide...',
  },
  hi: {
    brandTitle: 'भूमिया अडुगेमने',
    brandMean: "Earth's Kitchen · Bhumiya Adugemane · ಭೂಮಿಯ ಅಡುಗೆಮನೆ",
    atlasTab: 'पाक एटलस',
    pantryTab: 'सामग्री मेनू',
    fridgeScan: 'फ्रिज स्कैन',
    grocery: 'राशन सूची',
    history: 'इतिहास',
    profile: 'प्रोफ़ाइल',
    about: 'परिचय',
    feedback: 'सुझाव',
    searchPlaceholder: 'व्यंजन, राज्य, मसाला या भारतीय क्षेत्र खोजें...',
    mastheadEyebrow: 'भूमिया अडुगेमने · वैश्विक व भारतीय रसोई',
    mastheadHeadline: 'हर राज्य, महाद्वीप और घर की ख़ास रेसिपी पकाएँ',
    mastheadSubtext: 'लेआउट बदलें, भाषा चुनें या खोलें',
    languageLabel: 'भाषा',
    scopeLabel: 'लागू करें',
    backToRecipes: 'सभी व्यंजनों पर वापस जाएँ',
    cookGuide: 'पकाने की विधि →',
    ingredientsHeading: 'सामग्री',
    waysToCookHeading: 'पकाने के तरीके',
    stepsHeading: 'स्टेप-बाय-स्टेप कुकिंग गाइड',
    stepsSubheading: 'किसी भी चरण पर टैप करें · Chef AI आपके साथ है',
    sensoryCueLabel: 'संकेत',
    proTipLabel: 'शेफ़ टिप',
    previousStep: '← पिछला चरण',
    nextStep: 'अगला चरण →',
    notesHeading: 'मेरे रसोई नोट्स (ऑफ़लाइन)',
    addAllGrocery: 'राशन सूची में जोड़ें',
    readStepAloud: 'स्टेप सुनें',
    stopReading: 'रोकें',
    translatingBanner: 'रेसिपी और चरणों का हिन्दी में अनुवाद हो रहा है...',
  },
  hinglish: {
    brandTitle: "Earth's Kitchen · Bhumiya Adugemane",
    atlasTab: 'Recipe Atlas',
    pantryTab: 'Pantry Menu',
    fridgeScan: 'Fridge Scan',
    grocery: 'Grocery List',
    history: 'History',
    profile: 'Profile',
    about: 'About',
    feedback: 'Feedback',
    searchPlaceholder: 'Dish, state, masala ya India zone search karein...',
    mastheadHeadline: 'Har State, Country aur Kitchen ka Swad Banayein',
    mastheadSubtext: 'Layout badlein, apni language chunein ya kholein',
    languageLabel: 'Language',
    scopeLabel: 'Apply To',
    backToRecipes: 'Sabhi Recipes par Wapas',
    cookGuide: 'Banane ki Vidhi →',
    ingredientsHeading: 'Samagri (Ingredients)',
    waysToCookHeading: 'Banane ke Tarike',
    stepsHeading: 'Step-by-Step Cooking Guide',
    sensoryCueLabel: 'Pehchan (Cue)',
    proTipLabel: 'Chef Tip',
    previousStep: '← Pichla Step',
    nextStep: 'Agla Step →',
    notesHeading: 'Mere Kitchen Notes',
    addAllGrocery: 'Grocery mein Add karein',
  },
  ta: {
    brandTitle: 'பூமிய அடுகெமனே',
    atlasTab: 'சமையல் அட்லஸ்',
    pantryTab: 'பொருட்கள் மெனு',
    grocery: 'மளிகை',
    history: 'வரலாறு',
    profile: 'சுயவிவரம்',
    about: 'பற்றி',
    feedback: 'கருத்து',
    languageLabel: 'மொழி',
    scopeLabel: 'பயன்படுத்து',
    backToRecipes: 'அனைத்து உணவுகளுக்கும் திரும்பு',
    ingredientsHeading: 'தேவையான பொருட்கள்',
    stepsHeading: 'படிப்படியான சமையல் வழிகாட்டி',
    previousStep: '← முந்தைய படி',
    nextStep: 'அடுத்த படி →',
  },
  te: {
    brandTitle: 'భూమియ అడుగెమనె',
    atlasTab: 'వంటల అట్లాస్',
    pantryTab: 'పదార్థాల మెనూ',
    grocery: 'కిరాణా',
    history: 'చరిత్ర',
    profile: 'ప్రొఫైల్',
    about: 'గురించి',
    feedback: 'అభిప్రాయం',
    languageLabel: 'భాష',
    scopeLabel: 'వర్తింపజేయి',
    backToRecipes: 'అన్ని వంటకాలకు తిరిగి వెళ్ళు',
    ingredientsHeading: 'కావలసిన పదార్థాలు',
    stepsHeading: 'దశలవారీ వంట గైడ్',
    previousStep: '← మునుపటి దశ',
    nextStep: 'తదుపరి దశ →',
  },
  ml: {
    brandTitle: 'ഭൂമിയ അടുഗെമനെ',
    atlasTab: 'പാചക അറ്റ്‌ലസ്',
    pantryTab: 'ചേരുവ മെനു',
    grocery: 'പലചരക്ക്',
    history: 'ചരിത്രം',
    profile: 'പ്രൊഫൈൽ',
    about: 'വിവരം',
    feedback: 'അഭിപ്രായം',
    languageLabel: 'ഭാഷ',
    scopeLabel: 'ബാധകമാക്കുക',
    backToRecipes: 'എല്ലാ വിഭവങ്ങളിലേക്കും മടങ്ങുക',
    ingredientsHeading: 'ചേരുവകൾ',
    stepsHeading: 'ഘട്ടം ഘട്ടമായുള്ള പാചക ഗൈഡ്',
  },
  es: {
    atlasTab: 'Atlas Culinario',
    pantryTab: 'Menú Despensa',
    fridgeScan: 'Escanear Nevera',
    grocery: 'Compras',
    history: 'Historial',
    profile: 'Perfil',
    about: 'Acerca de',
    feedback: 'Comentarios',
    searchPlaceholder: 'Buscar plato, estado, especia...',
    mastheadHeadline: 'Cocina Cada Región, Continente y Clásico Casero',
    languageLabel: 'Idioma',
    scopeLabel: 'Aplicar a',
    backToRecipes: 'Volver a Todas las Recetas',
    cookGuide: 'Ver Receta →',
    ingredientsHeading: 'Ingredientes',
    waysToCookHeading: 'Métodos de Cocción',
    stepsHeading: 'Guía Paso a Paso',
    previousStep: '← Paso Anterior',
    nextStep: 'Siguiente Paso →',
  },
  fr: {
    atlasTab: 'Atlas Culinaire',
    pantryTab: 'Menu Garde-Manger',
    fridgeScan: 'Scanner Frigo',
    grocery: 'Courses',
    history: 'Historique',
    profile: 'Profil',
    about: 'À propos',
    feedback: 'Avis',
    searchPlaceholder: 'Chercher un plat, région ou épice...',
    mastheadHeadline: 'Cuisinez Chaque Région, Continent et Classique Maison',
    languageLabel: 'Langue',
    scopeLabel: 'Appliquer à',
    backToRecipes: 'Retour aux Recettes',
    cookGuide: 'Cuisiner →',
    ingredientsHeading: 'Ingrédients',
    waysToCookHeading: 'Modes de Cuisson',
    stepsHeading: 'Guide Étape par Étape',
    previousStep: '← Étape Précédente',
    nextStep: 'Étape Suivante →',
  },
  ja: {
    atlasTab: '料理アトラス',
    pantryTab: '食材メニュー',
    fridgeScan: '冷蔵庫スキャン',
    grocery: '買い物リスト',
    history: '履歴',
    profile: 'プロフィール',
    about: 'アプリについて',
    feedback: 'フィードバック',
    searchPlaceholder: '料理名、地域、スパイスを検索...',
    mastheadHeadline: '世界中の州・地域・家庭の味をステップごとに調理',
    languageLabel: '言語',
    scopeLabel: '適用範囲',
    backToRecipes: 'レシピ一覧へ戻る',
    cookGuide: '作り方を見る →',
    ingredientsHeading: '材料',
    waysToCookHeading: '調理法',
    stepsHeading: 'ステップ別クッキングガイド',
    previousStep: '← 前のステップ',
    nextStep: '次のステップ →',
  },
};

export function resolveEffectiveLanguages(
  selectedCode: AppLanguageCode,
  scope: LanguageScopeMode,
): { appLang: AppLanguageCode; recipeLang: AppLanguageCode } {
  if (selectedCode === 'en') return { appLang: 'en', recipeLang: 'en' };
  if (scope === 'app-only') return { appLang: selectedCode, recipeLang: 'en' };
  if (scope === 'recipe-only') return { appLang: 'en', recipeLang: selectedCode };
  return { appLang: selectedCode, recipeLang: selectedCode };
}

export function getUiStrings(lang: AppLanguageCode): UiStrings {
  return { ...EN_STRINGS, ...(TRANSLATIONS[lang] ?? {}) };
}

export function getLanguageMeta(code: AppLanguageCode): LanguageOption {
  return LANGUAGE_OPTIONS.find((l) => l.code === code) ?? LANGUAGE_OPTIONS[0];
}
