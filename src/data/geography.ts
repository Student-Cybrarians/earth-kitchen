import type { ContinentId, IndiaZone } from '../types/culinary';

export interface StateInfo {
  name: string;
  indiaZone?: IndiaZone;
  signatureFat: string;
  signatureSpices: string[];
  iconicDishes: string[];
}

export interface CountryInfo {
  name: string;
  flag: string;
  states: StateInfo[];
}

export interface ContinentInfo {
  id: ContinentId;
  tagline: string;
  countries: CountryInfo[];
}

export interface IndiaZoneMeta {
  zone: IndiaZone;
  title: string;
  subtitle: string;
  signatureFats: string;
  stapleGrains: string;
  aromatics: string;
  states: string[];
  gradient: string;
}

export const INDIA_ZONES: IndiaZoneMeta[] = [
  {
    zone: 'North',
    title: 'North India',
    subtitle: 'Tandoor, slow bhuna gravies, ghee & warming garam masala',
    signatureFats: 'Desi Ghee, Mustard Oil, White Butter',
    stapleGrains: 'Whole Wheat (Roti/Naan), Basmati Rice, Maize',
    aromatics: 'Cumin, Cardamom, Kasuri Methi, Ginger-Garlic, Saffron',
    states: [
      'Punjab',
      'Delhi',
      'Uttar Pradesh',
      'Rajasthan',
      'Jammu & Kashmir',
      'Himachal Pradesh',
      'Uttarakhand',
      'Haryana',
    ],
    gradient: 'from-amber-500/20 to-orange-600/10',
  },
  {
    zone: 'South',
    title: 'South India',
    subtitle: 'Fermented batters, coconut-curry leaf tadka & peppery roasts',
    signatureFats: 'Cold-Pressed Coconut Oil, Gingelly (Sesame) Oil, Ghee',
    stapleGrains: 'Parboiled Rice, Ragi, Jowar, Urad & Moong Lentils',
    aromatics: 'Curry Leaves, Mustard Seeds, Tamarind, Black Pepper, Asafoetida',
    states: [
      'Tamil Nadu',
      'Kerala',
      'Karnataka',
      'Andhra Pradesh',
      'Telangana',
      'Puducherry',
    ],
    gradient: 'from-emerald-500/20 to-teal-600/10',
  },
  {
    zone: 'East',
    title: 'East & Northeast India',
    subtitle: 'Panch Phoron tempering, mustard pungency, fermented bamboo & steam',
    signatureFats: 'Kachi Ghani Mustard Oil, Minimal Oil Steaming',
    stapleGrains: 'Gobindobhog & Joha Rice, Sattu (Roasted Gram), Sticky Rice',
    aromatics: 'Panch Phoron, Poppy Seeds (Posto), Mustard Paste, Bhut Jolokia',
    states: [
      'West Bengal',
      'Odisha',
      'Bihar',
      'Jharkhand',
      'Assam',
      'Sikkim',
      'Meghalaya',
      'Manipur',
    ],
    gradient: 'from-sky-500/20 to-indigo-600/10',
  },
  {
    zone: 'West',
    title: 'West & Central India',
    subtitle: 'Sweet-tangy kokum & jaggery balance, coastal coconut & fiery thecha',
    signatureFats: 'Groundnut (Peanut) Oil, Coconut Oil, Ghee',
    stapleGrains: 'Jowar, Bajra, Besan, Poha (Flattened Rice), Wheat',
    aromatics: 'Kokum, Goda Masala, Asafoetida, Curry Leaves, Sesame, Peanuts',
    states: [
      'Maharashtra',
      'Gujarat',
      'Goa',
      'Madhya Pradesh',
      'Chhattisgarh',
      'Daman & Diu',
    ],
    gradient: 'from-rose-500/20 to-amber-600/10',
  },
];

export const WORLD_ATLAS: ContinentInfo[] = [
  {
    id: 'Asia',
    tagline: 'From Indian state tandoors & coastal curries to East Asian woks and broths',
    countries: [
      {
        name: 'India',
        flag: '🇮🇳',
        states: [
          {
            name: 'Delhi',
            indiaZone: 'North',
            signatureFat: 'White Butter & Ghee',
            signatureSpices: ['Kasuri Methi', 'Green Cardamom', 'Kashmiri Chili'],
            iconicDishes: ['Butter Chicken (Murgh Makhani)', 'Chole Bhature'],
          },
          {
            name: 'Punjab',
            indiaZone: 'North',
            signatureFat: 'Ghee & Mustard Oil',
            signatureSpices: ['Ajwain', 'Anardana', 'Black Cardamom'],
            iconicDishes: ['Amritsari Pindi Chole', 'Sarson Ka Saag'],
          },
          {
            name: 'Rajasthan',
            indiaZone: 'North',
            signatureFat: 'Clarified Ghee',
            signatureSpices: ['Mathania Chili', 'Fennel', 'Asafoetida'],
            iconicDishes: ['Dal Baati Churma', 'Gatte Ki Sabzi'],
          },
          {
            name: 'Jammu & Kashmir',
            indiaZone: 'North',
            signatureFat: 'Mustard Oil & Ghee',
            signatureSpices: ['Saffron', 'Dry Ginger', 'Fennel Powder'],
            iconicDishes: ['Kashmiri Rogan Josh', 'Rajma Chawal'],
          },
          {
            name: 'Uttar Pradesh',
            indiaZone: 'North',
            signatureFat: 'Desi Ghee',
            signatureSpices: ['Kewra Water', 'Mace', 'Rose Petals'],
            iconicDishes: ['Awadhi Veg Tehri', 'Lucknowi Kebabs'],
          },
          {
            name: 'Himachal Pradesh',
            indiaZone: 'North',
            signatureFat: 'Ghee & Mustard Oil',
            signatureSpices: ['Black Cardamom', 'Cloves', 'Yogurt Tang'],
            iconicDishes: ['Himachali Chana Madra', 'Siddu'],
          },
          {
            name: 'Tamil Nadu',
            indiaZone: 'South',
            signatureFat: 'Gingelly (Sesame) Oil',
            signatureSpices: ['Black Pepper', 'Star Anise', 'Kalpasi'],
            iconicDishes: ['Chettinad Pepper Chicken', 'Madras Sambar'],
          },
          {
            name: 'Kerala',
            indiaZone: 'South',
            signatureFat: 'Virgin Coconut Oil',
            signatureSpices: ['Curry Leaves', 'Tellicherry Pepper', 'Cinnamon'],
            iconicDishes: ['Malabar Avial & Appam', 'Kerala Fish Molee'],
          },
          {
            name: 'Karnataka',
            indiaZone: 'South',
            signatureFat: 'Ghee & Groundnut Oil',
            signatureSpices: ['Byadagi Chili', 'Urad Dal', 'Coriander'],
            iconicDishes: ['Crispy Masala Dosa', 'Bisi Bele Bath'],
          },
          {
            name: 'Telangana',
            indiaZone: 'South',
            signatureFat: 'Ghee & Peanut Oil',
            signatureSpices: ['Shahi Jeera', 'Saffron', 'Mint'],
            iconicDishes: ['Hyderabadi Dum Biryani', 'Mirchi Ka Salan'],
          },
          {
            name: 'Andhra Pradesh',
            indiaZone: 'South',
            signatureFat: 'Sesame & Peanut Oil',
            signatureSpices: ['Guntur Chili', 'Gongura Sorrel', 'Garlic'],
            iconicDishes: ['Pesarattu (Green Moong Dosa)', 'Gongura Pappu'],
          },
          {
            name: 'West Bengal',
            indiaZone: 'East',
            signatureFat: 'Mustard Oil',
            signatureSpices: ['Panch Phoron', 'Poppy Seeds (Posto)', 'Radhuni'],
            iconicDishes: ['Bengali Shorshe Fish / Paneer', 'Aloo Posto'],
          },
          {
            name: 'Odisha',
            indiaZone: 'East',
            signatureFat: 'Mustard Oil & Ghee',
            signatureSpices: ['Panch Phoron', 'Roasted Cumin', 'Turmeric'],
            iconicDishes: ['Odisha Temple Dalma', 'Chhena Poda'],
          },
          {
            name: 'Bihar',
            indiaZone: 'East',
            signatureFat: 'Mustard Oil & Ghee',
            signatureSpices: ['Ajwain', 'Kalonji', 'Pickle Masala'],
            iconicDishes: ['Litti Chokha', 'Sattu Paratha'],
          },
          {
            name: 'Assam',
            indiaZone: 'East',
            signatureFat: 'Mustard Oil',
            signatureSpices: ['Khar', 'Elephant Apple (Ou Tenga)', 'Bhut Jolokia'],
            iconicDishes: ['Assamese Masor Tenga', 'Khar'],
          },
          {
            name: 'Sikkim',
            indiaZone: 'East',
            signatureFat: 'Minimal Oil / Butter',
            signatureSpices: ['Dalle Khursani', 'Timur Pepper', 'Ginger'],
            iconicDishes: ['Sikkimese Thukpa & Momos', 'Gundruk Soup'],
          },
          {
            name: 'Maharashtra',
            indiaZone: 'West',
            signatureFat: 'Peanut Oil',
            signatureSpices: ['Goda Masala', 'Kolhapuri Chili', 'Dry Coconut'],
            iconicDishes: ['Puneri Misal Pav', 'Pithla Bhakri'],
          },
          {
            name: 'Gujarat',
            indiaZone: 'West',
            signatureFat: 'Groundnut Oil',
            signatureSpices: ['Mustard Seeds', 'Sesame', 'Hing & Jaggery'],
            iconicDishes: ['Khaman Dhokla', 'Surti Undhiyu'],
          },
          {
            name: 'Goa',
            indiaZone: 'West',
            signatureFat: 'Coconut Oil',
            signatureSpices: ['Kokum', 'Kashmiri Chili', 'Tamarind'],
            iconicDishes: ['Goan Kokum Fish Curry', 'Xacuti'],
          },
          {
            name: 'Madhya Pradesh',
            indiaZone: 'West',
            signatureFat: 'Soy / Groundnut Oil',
            signatureSpices: ['Fennel', 'Jeeravan Masala', 'Sev'],
            iconicDishes: ['Indori Poha & Jeeravan', 'Bhutte Ka Kees'],
          },
        ],
      },
      {
        name: 'Japan',
        flag: '🇯🇵',
        states: [
          {
            name: 'Hokkaido',
            signatureFat: 'Butter & Lard/Sesame',
            signatureSpices: ['Red Miso', 'Ginger', 'Togarashi'],
            iconicDishes: ['Sapporo Miso Ramen', 'Hokkaido Soup Curry'],
          },
          {
            name: 'Osaka',
            signatureFat: 'Neutral Oil',
            signatureSpices: ['Dashi', 'Bonito', 'Pickled Ginger'],
            iconicDishes: ['Okonomiyaki', 'Takoyaki'],
          },
        ],
      },
      {
        name: 'Thailand',
        flag: '🇹🇭',
        states: [
          {
            name: 'Central (Bangkok)',
            signatureFat: 'Peanut & Coconut Cream',
            signatureSpices: ['Tamarind', 'Fish Sauce', 'Galangal'],
            iconicDishes: ['Pad Thai', 'Green Curry'],
          },
        ],
      },
      {
        name: 'South Korea',
        flag: '🇰🇷',
        states: [
          {
            name: 'Seoul / Jeolla',
            signatureFat: 'Toasted Sesame Oil',
            signatureSpices: ['Gochujang', 'Gochugaru', 'Fermented Kimchi'],
            iconicDishes: ['Dolsot Bibimbap', 'Kimchi Jjigae'],
          },
        ],
      },
      {
        name: 'China',
        flag: '🇨🇳',
        states: [
          {
            name: 'Sichuan',
            signatureFat: 'Rapeseed & Chili Oil',
            signatureSpices: ['Sichuan Peppercorn', 'Doubanjiang', 'Star Anise'],
            iconicDishes: ['Kung Pao Chicken / Tofu', 'Mapo Tofu'],
          },
        ],
      },
    ],
  },
  {
    id: 'Europe',
    tagline: 'Slow-simmered Mediterranean sauces, Alpine comfort, and wood-fired classics',
    countries: [
      {
        name: 'Italy',
        flag: '🇮🇹',
        states: [
          {
            name: 'Lazio (Rome)',
            signatureFat: 'Extra Virgin Olive Oil',
            signatureSpices: ['Cracked Black Pepper', 'Pecorino Romano'],
            iconicDishes: ['Cacio e Pepe', 'Pasta alla Gricia'],
          },
          {
            name: 'Campania (Naples)',
            signatureFat: 'Extra Virgin Olive Oil',
            signatureSpices: ['San Marzano Tomato', 'Fresh Basil', 'Oregano'],
            iconicDishes: ['Neapolitan Margherita', 'Parmigiana'],
          },
        ],
      },
      {
        name: 'Spain',
        flag: '🇪🇸',
        states: [
          {
            name: 'Valencia',
            signatureFat: 'Spanish Olive Oil',
            signatureSpices: ['Saffron', 'Smoked Paprika (Pimentón)', 'Rosemary'],
            iconicDishes: ['Paella Valenciana'],
          },
        ],
      },
      {
        name: 'France',
        flag: '🇫🇷',
        states: [
          {
            name: 'Provence',
            signatureFat: 'Olive Oil',
            signatureSpices: ['Herbes de Provence', 'Thyme', 'Garlic'],
            iconicDishes: ['Provençal Ratatouille'],
          },
        ],
      },
      {
        name: 'Greece',
        flag: '🇬🇷',
        states: [
          {
            name: 'Athens / Attica',
            signatureFat: 'Olive Oil',
            signatureSpices: ['Oregano', 'Cinnamon', 'Nutmeg'],
            iconicDishes: ['Greek Moussaka', 'Souvlaki'],
          },
        ],
      },
    ],
  },
  {
    id: 'Africa',
    tagline: 'Vibrant West African tomato-pepper stews, Maghrebi tagines & berbere spice',
    countries: [
      {
        name: 'Nigeria',
        flag: '🇳🇬',
        states: [
          {
            name: 'Lagos',
            signatureFat: 'Vegetable / Palm Oil',
            signatureSpices: ['Scotch Bonnet', 'Thyme', 'Curry Powder', 'Bay Leaf'],
            iconicDishes: ['Party Jollof Rice', 'Egusi Soup'],
          },
        ],
      },
      {
        name: 'Morocco',
        flag: '🇲🇦',
        states: [
          {
            name: 'Marrakesh',
            signatureFat: 'Olive & Argan Oil',
            signatureSpices: ['Ras el Hanout', 'Preserved Lemon', 'Saffron'],
            iconicDishes: ['Moroccan Tagine', 'Harira'],
          },
        ],
      },
      {
        name: 'Ethiopia',
        flag: '🇪🇹',
        states: [
          {
            name: 'Addis Ababa',
            signatureFat: 'Niter Kibbeh (Spiced Clarified Butter)',
            signatureSpices: ['Berbere', 'Fenugreek', 'Korarima'],
            iconicDishes: ['Doro Wat with Injera', 'Misir Wat'],
          },
        ],
      },
    ],
  },
  {
    id: 'North America',
    tagline: 'Charred salsas & ancient mole, Cajun roux, and smoky backyard classics',
    countries: [
      {
        name: 'Mexico',
        flag: '🇲🇽',
        states: [
          {
            name: 'Oaxaca',
            signatureFat: 'Pork Lard / Avocado Oil',
            signatureSpices: ['Ancho & Mulato Chiles', 'Cacao', 'Cinnamon'],
            iconicDishes: ['Oaxacan Mole Negro', 'Tlayudas'],
          },
          {
            name: 'Mexico City (CDMX)',
            signatureFat: 'Neutral Oil',
            signatureSpices: ['Guajillo', 'Achiote', 'Cilantro & Lime'],
            iconicDishes: ['Street Tacos al Pastor / Mushroom'],
          },
        ],
      },
      {
        name: 'United States',
        flag: '🇺🇸',
        states: [
          {
            name: 'Louisiana',
            signatureFat: 'Butter & Dark Roux Oil',
            signatureSpices: ['Creole Seasoning', 'File Powder', 'Cayenne'],
            iconicDishes: ['Louisiana Cajun Gumbo', 'Jambalaya'],
          },
        ],
      },
      {
        name: 'Canada',
        flag: '🇨🇦',
        states: [
          {
            name: 'Quebec',
            signatureFat: 'Duck Fat / Beef Dripping',
            signatureSpices: ['Black Pepper', 'Thyme', 'Maple'],
            iconicDishes: ['Classic Quebec Poutine', 'Tourtière'],
          },
        ],
      },
    ],
  },
  {
    id: 'South America',
    tagline: 'Bright Andean citrus cures, smoky aji chilies, and slow-simmered bean stews',
    countries: [
      {
        name: 'Peru',
        flag: '🇵🇪',
        states: [
          {
            name: 'Lima',
            signatureFat: 'Minimal (Citrus Leche de Tigre)',
            signatureSpices: ['Aji Amarillo', 'Aji Limo', 'Cilantro', 'Lime'],
            iconicDishes: ['Peruvian Ceviche', 'Lomo Saltado'],
          },
        ],
      },
      {
        name: 'Brazil',
        flag: '🇧🇷',
        states: [
          {
            name: 'Rio de Janeiro',
            signatureFat: 'Olive Oil & Pork Fat',
            signatureSpices: ['Bay Leaf', 'Garlic', 'Orange Zest'],
            iconicDishes: ['Brazilian Feijoada', 'Moqueca'],
          },
        ],
      },
    ],
  },
  {
    id: 'Oceania',
    tagline: 'Crisp meringue desserts, Pacific coconut cures, and wood-fired coastal roasts',
    countries: [
      {
        name: 'Australia',
        flag: '🇦🇺',
        states: [
          {
            name: 'New South Wales',
            signatureFat: 'Olive Oil & Whipped Cream',
            signatureSpices: ['Lemon Myrtle', 'Vanilla', 'Passionfruit'],
            iconicDishes: ['Barramundi with Lemon Myrtle', 'Crispy Berry Pavlova'],
          },
        ],
      },
      {
        name: 'New Zealand',
        flag: '🇳🇿',
        states: [
          {
            name: 'Waikato / North Island',
            signatureFat: 'Herb-Infused Olive Oil',
            signatureSpices: ['Horopito', 'Rosemary', 'Kawakawa'],
            iconicDishes: ['Rosemary Herb-Crusted Lamb & Kumara'],
          },
        ],
      },
    ],
  },
];
