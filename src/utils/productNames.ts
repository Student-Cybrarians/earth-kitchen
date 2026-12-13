export interface MultilingualProductName {
  kannada: string;
  kanglish: string;
  hindi: string;
}

const PRODUCT_DICTIONARY: { pattern: RegExp; labels: MultilingualProductName }[] = [
  { pattern: /\bdosa batter\b/i, labels: { kannada: 'ದೋಸೆ ಹಿಟ್ಟು', kanglish: 'Dose hittu', hindi: 'डोसा बैटर' } },
  { pattern: /\bmustard oil\b/i, labels: { kannada: 'ಸಾಸಿವೆ ಎಣ್ಣೆ', kanglish: 'Sasive enne', hindi: 'सरसों का तेल' } },
  { pattern: /\bcoconut oil\b/i, labels: { kannada: 'ತೆಂಗಿನ ಎಣ್ಣೆ', kanglish: 'Tengina enne', hindi: 'नारियल तेल' } },
  { pattern: /\bcurry leaves\b/i, labels: { kannada: 'ಕರಿಬೇವು', kanglish: 'Karibevu', hindi: 'करी पत्ता' } },
  { pattern: /\bblack pepper|peppercorn/i, labels: { kannada: 'ಕಾಳುಮೆಣಸು', kanglish: 'Kalumenasu', hindi: 'काली मिर्च' } },
  { pattern: /\bginger-garlic\b/i, labels: { kannada: 'ಶುಂಠಿ-ಬೆಳ್ಳುಳ್ಳಿ', kanglish: 'Shunti-Bellulli', hindi: 'अदरक-लहसुन' } },
  { pattern: /\bchicken\b/i, labels: { kannada: 'ಕೋಳಿ ಮಾಂಸ', kanglish: 'Koli mamsa', hindi: 'चिकन' } },
  { pattern: /\bpaneer|chhena\b/i, labels: { kannada: 'ಪನೀರ್', kanglish: 'Paneer', hindi: 'पनीर' } },
  { pattern: /\btofu\b/i, labels: { kannada: 'ಟೋಫು', kanglish: 'Tofu', hindi: 'टोफू' } },
  { pattern: /\b(eggplant|brinjal)\b/i, labels: { kannada: 'ಬದನೆಕಾಯಿ', kanglish: 'Badanekayi', hindi: 'बैंगन' } },
  { pattern: /\b(egg|eggs)\b/i, labels: { kannada: 'ಮೊಟ್ಟೆ', kanglish: 'Motte', hindi: 'अंडा' } },
  { pattern: /\bfish|rohu|hilsa|pomfret|barramundi|snapper|bass\b/i, labels: { kannada: 'ಮೀನು', kanglish: 'Meenu', hindi: 'मछली' } },
  { pattern: /\bprawn|shrimp|seafood\b/i, labels: { kannada: 'ಸಿಗಡಿ', kanglish: 'Sigadi', hindi: 'झींगा' } },
  { pattern: /\blamb|goat|mutton\b/i, labels: { kannada: 'ಮಟನ್', kanglish: 'Mutton', hindi: 'मटन' } },
  { pattern: /\btomato|tomatoes\b/i, labels: { kannada: 'ಟೊಮೆಟೊ', kanglish: 'Tomato', hindi: 'टमाटर' } },
  { pattern: /\bonion|shallot|scallion\b/i, labels: { kannada: 'ಈರುಳ್ಳಿ', kanglish: 'Eerulli', hindi: 'प्याज़' } },
  { pattern: /\bgarlic\b/i, labels: { kannada: 'ಬೆಳ್ಳುಳ್ಳಿ', kanglish: 'Bellulli', hindi: 'लहसुन' } },
  { pattern: /\bginger\b/i, labels: { kannada: 'ಶುಂಠಿ', kanglish: 'Shunti', hindi: 'अदरक' } },
  { pattern: /\bpotato|potatoes|camote\b/i, labels: { kannada: 'ಆಲೂಗಡ್ಡೆ', kanglish: 'Alugadde', hindi: 'आलू' } },
  { pattern: /\bchili|chilies|chile|mirch|guajillo|aji\b/i, labels: { kannada: 'ಮೆಣಸಿನಕಾಯಿ', kanglish: 'Menasinakayi', hindi: 'मिर्च' } },
  { pattern: /\bbutter\b/i, labels: { kannada: 'ಬೆಣ್ಣೆ', kanglish: 'Benne', hindi: 'मक्खन' } },
  { pattern: /\bghee|kibbeh\b/i, labels: { kannada: 'ತುಪ್ಪ', kanglish: 'Tuppa', hindi: 'घी' } },
  { pattern: /\byogurt|curd\b/i, labels: { kannada: 'ಮೊಸರು', kanglish: 'Mosaru', hindi: 'दही' } },
  { pattern: /\bcream\b/i, labels: { kannada: 'ಕೆನೆ', kanglish: 'Kene', hindi: 'मलाई' } },
  { pattern: /\bmilk\b/i, labels: { kannada: 'ಹಾಲು', kanglish: 'Haalu', hindi: 'दूध' } },
  { pattern: /\bcoconut\b/i, labels: { kannada: 'ತೆಂಗಿನಕಾಯಿ', kanglish: 'Tenginakayi', hindi: 'नारियल' } },
  { pattern: /\bcoriander|cilantro\b/i, labels: { kannada: 'ಕೊತ್ತಂಬರಿ', kanglish: 'Kottambari', hindi: 'धनिया' } },
  { pattern: /\bmint\b/i, labels: { kannada: 'ಪುದೀನ', kanglish: 'Pudina', hindi: 'पुदीना' } },
  { pattern: /\bturmeric\b/i, labels: { kannada: 'ಅರಿಶಿನ', kanglish: 'Arishina', hindi: 'हल्दी' } },
  { pattern: /\bcumin|jeera\b/i, labels: { kannada: 'ಜೀರಿಗೆ', kanglish: 'Jeerige', hindi: 'जीरा' } },
  { pattern: /\bmustard\b/i, labels: { kannada: 'ಸಾಸಿವೆ', kanglish: 'Sasive', hindi: 'राई' } },
  { pattern: /\bmethi|fenugreek\b/i, labels: { kannada: 'ಮೆಂತ್ಯ', kanglish: 'Mentya', hindi: 'मेथी' } },
  { pattern: /\bcardamom\b/i, labels: { kannada: 'ಏಲಕ್ಕಿ', kanglish: 'Yalakki', hindi: 'इलायची' } },
  { pattern: /\bfennel|saunf\b/i, labels: { kannada: 'ಸೋಂಪು', kanglish: 'Sompu', hindi: 'सौंफ' } },
  { pattern: /\btamarind\b/i, labels: { kannada: 'ಹುಣಸೆಹಣ್ಣು', kanglish: 'Hunasehannu', hindi: 'इमली' } },
  { pattern: /\blemon|lime\b/i, labels: { kannada: 'ನಿಂಬೆಹಣ್ಣು', kanglish: 'Nimbehannu', hindi: 'नींबू' } },
  { pattern: /\brice|basmati|gobindobhog|bomba\b/i, labels: { kannada: 'ಅಕ್ಕಿ', kanglish: 'Akki', hindi: 'चावल' } },
  { pattern: /\bwheat|atta|flour\b/i, labels: { kannada: 'ಗೋಧಿ ಹಿಟ್ಟು', kanglish: 'Godhi hittu', hindi: 'आटा' } },
  { pattern: /\bbesan|sattu\b/i, labels: { kannada: 'ಕಡಲೆ ಹಿಟ್ಟು', kanglish: 'Kadale hittu', hindi: 'बेसन' } },
  { pattern: /\bmoong\b/i, labels: { kannada: 'ಹೆಸರುಕಾಳು', kanglish: 'Hesarukalu', hindi: 'मूंग' } },
  { pattern: /\burad\b/i, labels: { kannada: 'ಉದ್ದಿನಬೇಳೆ', kanglish: 'Uddinabele', hindi: 'उड़द' } },
  { pattern: /\bchana|chickpea|kadala\b/i, labels: { kannada: 'ಕಡಲೆಕಾಳು', kanglish: 'Kadalekalu', hindi: 'चना' } },
  { pattern: /\bdal|lentil|pappu|panchmel\b/i, labels: { kannada: 'ಬೇಳೆ', kanglish: 'Bele', hindi: 'दाल' } },
  { pattern: /\boil\b/i, labels: { kannada: 'ಎಣ್ಣೆ', kanglish: 'Enne', hindi: 'तेल' } },
  { pattern: /\bhoney\b/i, labels: { kannada: 'ಜೇನುತುಪ್ಪ', kanglish: 'Jenutuppa', hindi: 'शहद' } },
  { pattern: /\bjaggery\b/i, labels: { kannada: 'ಬೆಲ್ಲ', kanglish: 'Bella', hindi: 'गुड़' } },
  { pattern: /\bsugar\b/i, labels: { kannada: 'ಸಕ್ಕರೆ', kanglish: 'Sakkare', hindi: 'चीनी' } },
  { pattern: /\bcashew\b/i, labels: { kannada: 'ಗೋಡಂಬಿ', kanglish: 'Godambi', hindi: 'काजू' } },
  { pattern: /\bpeanut\b/i, labels: { kannada: 'ಕಡಲೆಕಾಯಿ', kanglish: 'Kadalekayi', hindi: 'मूंगफली' } },
  { pattern: /\bspinach|greens\b/i, labels: { kannada: 'ಸೊಪ್ಪು', kanglish: 'Soppu', hindi: 'साग / पालक' } },
  { pattern: /\bpumpkin\b/i, labels: { kannada: 'ಕುಂಬಳಕಾಯಿ', kanglish: 'Kumbalakayi', hindi: 'कद्दू' } },
  { pattern: /\bcarrot\b/i, labels: { kannada: 'ಕ್ಯಾರೆಟ್', kanglish: 'Carrot', hindi: 'गाजर' } },
  { pattern: /\bcorn|choclo\b/i, labels: { kannada: 'ಜೋಳ', kanglish: 'Jola', hindi: 'मक्का' } },
  { pattern: /\bmushroom|shiitake\b/i, labels: { kannada: 'ಅಣಬೆ', kanglish: 'Anabe', hindi: 'मशरूम' } },
  { pattern: /\bnoodle|ramen\b/i, labels: { kannada: 'ನೂಡಲ್ಸ್', kanglish: 'Noodles', hindi: 'नूडल्स' } },
  { pattern: /\bpasta|spaghetti|tonnarelli\b/i, labels: { kannada: 'ಪಾಸ್ತಾ', kanglish: 'Pasta', hindi: 'पास्ता' } },
  { pattern: /\bcheese|pecorino\b/i, labels: { kannada: 'ಚೀಸ್', kanglish: 'Cheese', hindi: 'चीज़' } },
  { pattern: /\bsalt\b/i, labels: { kannada: 'ಉಪ್ಪು', kanglish: 'Uppu', hindi: 'नमक' } },
  { pattern: /\btea\b/i, labels: { kannada: 'ಚಹಾ', kanglish: 'Chaha', hindi: 'चाय' } },
  { pattern: /\bwater|broth|stock\b/i, labels: { kannada: 'ನೀರು / ಸಾರು', kanglish: 'Neeru / Stock', hindi: 'पानी / शोरबा' } },
];

export function getMultilingualProductLabel(englishName: string): MultilingualProductName {
  for (const entry of PRODUCT_DICTIONARY) {
    if (entry.pattern.test(englishName)) {
      return entry.labels;
    }
  }
  return {
    kannada: 'ಅಡುಗೆ ಸಾಮಗ್ರಿ',
    kanglish: 'Aduge samagri',
    hindi: 'सामग्री',
  };
}

export function formatMultilingualProductLine(englishName: string): string {
  const m = getMultilingualProductLabel(englishName);
  return `${m.kannada} · ${m.kanglish} · ${m.hindi}`;
}
