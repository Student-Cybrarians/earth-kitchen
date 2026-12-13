import type { PantryCatalogItem, PantryCategoryId } from '../types/culinary';

export interface PantryCategoryMeta {
  id: PantryCategoryId;
  label: string;
  emoji: string;
  subtitle: string;
}

export const PANTRY_CATEGORIES: PantryCategoryMeta[] = [
  { id: 'vegetables', label: 'Vegetables', emoji: '🥦', subtitle: 'Roots, greens, gourds & aromatics' },
  { id: 'fruits', label: 'Fruits', emoji: '🍋', subtitle: 'Citrus, tropical, berries & dried fruits' },
  { id: 'nuts', label: 'Nuts & Seeds', emoji: '🥜', subtitle: 'Cashews, almonds, sesame & tempering seeds' },
  { id: 'dals', label: 'Dals & Pulses', emoji: '🫘', subtitle: 'Toor, moong, chana, urad, rajma & beans' },
  { id: 'grains', label: 'Grains & Flours', emoji: '🌾', subtitle: 'Rice, millets, atta, poha, pasta & noodles' },
  { id: 'dairy', label: 'Milk & Dairy', emoji: '🥛', subtitle: 'Milk, curd, paneer, ghee, butter & cheese' },
  { id: 'nonveg', label: 'Non-Veg Items', emoji: '🍗', subtitle: 'Chicken, mutton, fish, prawns & eggs' },
  { id: 'vegan', label: 'Vegan & Plant', emoji: '🌱', subtitle: 'Tofu, tempeh, soya chunks & plant milks' },
  { id: 'spices', label: 'Spices & Herbs', emoji: '🌶️', subtitle: 'Whole spices, masalas, sauces & fresh herbs' },
  { id: 'essentials', label: 'Oils & Pantry', emoji: '🍯', subtitle: 'Oils, jaggery, honey, stocks & staples' },
];

const item = (
  id: string,
  name: string,
  emoji: string,
  category: PantryCategoryId,
  kannada: string,
  kanglish: string,
  hindi: string,
  aliases: string[],
  dietTags: PantryCatalogItem['dietTags'] = ['Vegan', 'Veg', 'Eggetarian', 'Non-Veg'],
): PantryCatalogItem => ({
  id,
  name,
  emoji,
  category,
  kannada,
  kanglish,
  hindi,
  aliases: [name.toLowerCase(), kanglish.toLowerCase(), hindi.toLowerCase(), ...aliases],
  dietTags,
});

export const PANTRY_CATALOG: PantryCatalogItem[] = [
  // ================= VEGETABLES =================
  item('veg-onion', 'Onion', '🧅', 'vegetables', 'ಈರುಳ್ಳಿ', 'Eerulli', 'प्याज़', ['onion', 'onions', 'shallots', 'red onion']),
  item('veg-tomato', 'Tomato', '🍅', 'vegetables', 'ಟೊಮೇಟೊ', 'Tomato', 'टमाटर', ['tomato', 'tomatoes', 'roma', 'plum tomato', 'tomato paste']),
  item('veg-potato', 'Potato', '🥔', 'vegetables', 'ಆಲೂಗಡ್ಡೆ', 'Alugadde', 'आलू', ['potato', 'potatoes', 'aloo']),
  item('veg-garlic', 'Garlic', '🧄', 'vegetables', 'ಬೆಳ್ಳುಳ್ಳಿ', 'Bellulli', 'लहसुन', ['garlic', 'ginger-garlic']),
  item('veg-ginger', 'Ginger', '🫚', 'vegetables', 'ಶುಂಠಿ', 'Shunti', 'अदरक', ['ginger', 'ginger-garlic', 'sonth']),
  item('veg-green-chili', 'Green Chili', '🌶️', 'vegetables', 'ಹಸಿ ಮೆಣಸಿನಕಾಯಿ', 'Hasi Menasinakayi', 'हरी मिर्च', ['green chili', 'green chilies', 'jalapeno', 'scotch bonnet', 'serrano']),
  item('veg-carrot', 'Carrot', '🥕', 'vegetables', 'ಕ್ಯಾರೆಟ್', 'Carrot', 'गाजर', ['carrot', 'carrots', 'gajar']),
  item('veg-spinach', 'Spinach (Palak)', '🥬', 'vegetables', 'ಪಾಲಕ್ ಸೊಪ್ಪು', 'Palak Soppu', 'पालक', ['spinach', 'palak', 'greens', 'bok choy']),
  item('veg-peas', 'Green Peas', '🫛', 'vegetables', 'ಬಟಾಣಿ', 'Batani', 'मटर', ['peas', 'green peas', 'matar']),
  item('veg-capsicum', 'Bell Pepper / Capsicum', '🫑', 'vegetables', 'ದೊಡ್ಡ ಮೆಣಸಿನಕಾಯಿ', 'Capsicum', 'शिमला मिर्च', ['bell pepper', 'capsicum', 'red pepper']),
  item('veg-cauliflower', 'Cauliflower', '🥦', 'vegetables', 'ಹೂಕೋಸು', 'Hukosu', 'फूलगोभी', ['cauliflower', 'gobi']),
  item('veg-cabbage', 'Cabbage', '🥬', 'vegetables', 'ಎಲೆಕೋಸು', 'Elekosu', 'पत्ता गोभी', ['cabbage', 'patta gobi']),
  item('veg-brinjal', 'Eggplant / Brinjal', '🍆', 'vegetables', 'ಬದನೆಕಾಯಿ', 'Badanekayi', 'बैंगन', ['eggplant', 'brinjal', 'aubergine', 'baingan']),
  item('veg-okra', 'Okra (Bhindi)', '🫛', 'vegetables', 'ಬೆಂಡೆಕಾಯಿ', 'Bendekayi', 'भिंडी', ['okra', 'bhindi', 'ladyfinger']),
  item('veg-beans', 'French / Flat Beans', '🫛', 'vegetables', 'ಹುರಳಿಕಾಯಿ', 'Huralikayi', 'फली', ['beans', 'green beans', 'french beans']),
  item('veg-corn', 'Sweet Corn', '🌽', 'vegetables', 'ಮೆಕ್ಕೆಜೋಳ', 'Mekkejola', 'भुट्टा / कॉर्न', ['corn', 'sweet corn']),
  item('veg-mushroom', 'Mushroom', '🍄', 'vegetables', 'ಅಣಬೆ', 'Anabe', 'मशरूम', ['mushroom', 'mushrooms', 'shiitake']),
  item('veg-drumstick', 'Drumstick (Moringa)', '🥢', 'vegetables', 'ನುಗ್ಗೆಕಾಯಿ', 'Nuggekayi', 'सहजन', ['drumstick', 'moringa']),
  item('veg-sweet-potato', 'Sweet Potato', '🍠', 'vegetables', 'ಗೆಣಸು', 'Genasu', 'शकरकंद', ['sweet potato']),
  item('veg-zucchini', 'Zucchini / Gourd', '🥒', 'vegetables', 'ಸೋರೆಕಾಯಿ', 'Sorekayi', 'लौकी / तोरी', ['zucchini', 'lauki', 'bottle gourd']),
  item('veg-pumpkin', 'Pumpkin', '🎃', 'vegetables', 'ಕುಂಬಳಕಾಯಿ', 'Kumbalakayi', 'कद्दू', ['pumpkin', 'kaddu']),
  item('veg-cucumber', 'Cucumber', '🥒', 'vegetables', 'ಸೌತೆಕಾಯಿ', 'Soutekayi', 'खीरा', ['cucumber', 'kheera']),
  item('veg-plantain', 'Raw Banana / Plantain', '🍌', 'vegetables', 'ಬಾಳೆಕಾಯಿ', 'Balekayi', 'कच्चा केला', ['plantain', 'plantains', 'raw banana']),
  item('veg-scallion', 'Spring Onion / Scallion', '🧅', 'vegetables', 'ಈರುಳ್ಳಿ ಹೂವು', 'Spring Onion', 'हरा प्याज़', ['scallion', 'scallions', 'spring onion', 'chives']),
  item('veg-fenugreek-leaf', 'Fresh Methi Leaves', '🌿', 'vegetables', 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', 'Mentya Soppu', 'मेथी', ['methi', 'fenugreek leaves']),

  // ================= FRUITS =================
  item('frt-lemon', 'Lemon / Lime', '🍋', 'fruits', 'ನಿಂಬೆಹಣ್ಣು', 'Nimbehannu', 'नींबू', ['lemon', 'lime', 'lemon juice']),
  item('frt-coconut', 'Fresh / Grated Coconut', '🥥', 'fruits', 'ತೆಂಗಿನಕಾಯಿ', 'Tenginakayi', 'नारियल', ['coconut', 'grated coconut', 'desiccated coconut']),
  item('frt-mango', 'Mango / Raw Mango', '🥭', 'fruits', 'ಮಾವಿನಹಣ್ಣು', 'Mavinahannu', 'आम', ['mango', 'amchur', 'raw mango']),
  item('frt-banana', 'Ripe Banana', '🍌', 'fruits', 'ಬಾಳೆಹಣ್ಣು', 'Balehannu', 'केला', ['banana']),
  item('frt-pomegranate', 'Pomegranate', '🔴', 'fruits', 'ದಾಳಿಂಬೆ', 'Dalimbe', 'अनार', ['pomegranate', 'anardana']),
  item('frt-pineapple', 'Pineapple', '🍍', 'fruits', 'ಅನಾನಸ್', 'Ananas', 'अनानास', ['pineapple']),
  item('frt-apple', 'Apple', '🍎', 'fruits', 'ಸೇಬು', 'Sebu', 'सेब', ['apple']),
  item('frt-orange', 'Orange', '🍊', 'fruits', 'ಕಿತ್ತಳೆ', 'Kittale', 'संतरा', ['orange', 'citrus']),
  item('frt-dates', 'Dates', '🌴', 'fruits', 'ಖರ್ಜೂರ', 'Kharjoora', 'खजूर', ['dates', 'date']),
  item('frt-raisins', 'Raisins (Kishmish)', '🍇', 'fruits', 'ಒಣದ್ರಾಕ್ಷಿ', 'Ona Drakshi', 'किशमिश', ['raisins', 'kishmish']),
  item('frt-tamarind', 'Tamarind (Imli)', '🟤', 'fruits', 'ಹುಣಸೆಹಣ್ಣು', 'Hunasehannu', 'इमली', ['tamarind', 'tamarind pulp', 'imli']),
  item('frt-kokum', 'Kokum', '🟣', 'fruits', 'ಮುರುಗಲು', 'Kokum', 'कोकम', ['kokum']),
  item('frt-jackfruit', 'Jackfruit', '🍈', 'fruits', 'ಹಲಸಿನಕಾಯಿ', 'Halasinakayi', 'कटहल', ['jackfruit', 'kathal']),
  item('frt-avocado', 'Avocado', '🥑', 'fruits', 'ಬೆಣ್ಣೆ ಹಣ್ಣು', 'Avocado', 'एवोकाडो', ['avocado']),

  // ================= NUTS & SEEDS =================
  item('nut-cashew', 'Cashews', '🌰', 'nuts', 'ಗೋಡಂಬಿ', 'Godambi', 'काजू', ['cashew', 'cashews', 'kaju']),
  item('nut-peanut', 'Peanuts', '🥜', 'nuts', 'ಕಡಲೆಕಾಯಿ', 'Kadalekai', 'मूंगफली', ['peanut', 'peanuts', 'groundnut']),
  item('nut-almond', 'Almonds', '🌰', 'nuts', 'ಬಾದಾಮಿ', 'Badami', 'बादाम', ['almond', 'almonds', 'badam']),
  item('nut-pistachio', 'Pistachios', '🟢', 'nuts', 'ಪಿಸ್ತಾ', 'Pista', 'पिस्ता', ['pistachio', 'pistachios', 'pista']),
  item('nut-walnut', 'Walnuts', '🧠', 'nuts', 'ಅಕ್ರೋಟ್', 'Akrot', 'अखरोट', ['walnut', 'walnuts']),
  item('nut-sesame', 'Sesame Seeds', '⚪', 'nuts', 'ಎಳ್ಳು', 'Ellu', 'तिल', ['sesame', 'sesame seeds', 'til']),
  item('nut-mustard', 'Mustard Seeds', '⚫', 'nuts', 'ಸಾಸಿವೆ', 'Sasive', 'राई / सरसों', ['mustard seeds', 'rai']),
  item('nut-cumin', 'Cumin Seeds (Jeera)', '🟤', 'nuts', 'ಜೀರಿಗೆ', 'Jeerige', 'जीरा', ['cumin', 'jeera', 'cumin seeds']),
  item('nut-fennel', 'Fennel Seeds (Saunf)', '🌿', 'nuts', 'ಸೋಂಪು', 'Sompu', 'सौंफ', ['fennel', 'saunf']),
  item('nut-fenugreek', 'Fenugreek Seeds (Methi)', '🟡', 'nuts', 'ಮೆಂತ್ಯ', 'Mentya', 'मेथी दाना', ['fenugreek', 'methi seeds']),
  item('nut-poppy', 'Poppy Seeds (Khus Khus)', '⚪', 'nuts', 'ಗಸಗಸೆ', 'Gasagase', 'खसखस', ['poppy seeds', 'khus khus', 'posto']),
  item('nut-chia-flax', 'Chia / Flax Seeds', '🌱', 'nuts', 'ಚಿಯಾ / ಅಗಸೆ ಬೀಜ', 'Agase Beeja', 'अलसी', ['chia', 'flax', 'seeds']),

  // ================= DALS, PULSES & LEGUMES =================
  item('dal-toor', 'Toor Dal (Arhar)', '🟡', 'dals', 'ತೊಗರಿ ಬೇಳೆ', 'Togari Bele', 'तूर दाल', ['toor', 'toor dal', 'arhar', 'pigeon pea']),
  item('dal-moong', 'Moong Dal (Yellow/Green)', '🟢', 'dals', 'ಹೆಸರು ಬೇಳೆ', 'Hesaru Bele', 'मूंग दाल', ['moong', 'moong dal', 'mung', 'sprouts']),
  item('dal-urad', 'Urad Dal (Black/Split)', '⚫', 'dals', 'ಉದ್ದಿನ ಬೇಳೆ', 'Uddina Bele', 'उड़द दाल', ['urad', 'urad dal']),
  item('dal-chana', 'Chana Dal', '🟠', 'dals', 'ಕಡಲೆ ಬೇಳೆ', 'Kadale Bele', 'चना दाल', ['chana dal', 'bengal gram', 'sattu']),
  item('dal-masoor', 'Masoor Dal (Red Lentils)', '🟠', 'dals', 'ಮಸೂರ್ ಬೇಳೆ', 'Masoor Bele', 'मसूर दाल', ['masoor', 'red lentil', 'lentils']),
  item('dal-chole', 'Kabuli Chana (Chickpeas)', '🫘', 'dals', 'ಕಾಬೂಲ್ ಕಡಲೆ', 'Chole / Chana', 'काबुली चना', ['chickpea', 'chickpeas', 'chana', 'chole']),
  item('dal-rajma', 'Rajma / Kidney Beans', '🫘', 'dals', 'ರಾಜ್ಮಾ', 'Rajma', 'राजमा', ['rajma', 'kidney beans', 'butter beans']),
  item('dal-black-beans', 'Black Beans / Lobia', '🫘', 'dals', 'ಅಲಸಂದೆ', 'Alasande', 'लोबिया', ['black beans', 'lobia', 'edamame']),

  // ================= GRAINS, RICE & FLOURS =================
  item('grn-basmati', 'Basmati Rice', '🍚', 'grains', 'ಬಾಸ್ಮತಿ ಅಕ್ಕಿ', 'Basmati Akki', 'बासमती चावल', ['basmati', 'rice']),
  item('grn-sona-rice', 'White / Sona Masoori / Dosa Rice', '🍚', 'grains', 'ಸೋನಾ ಮಸೂರಿ ಅಕ್ಕಿ', 'Akki', 'चावल', ['rice', 'dosa rice', 'idli rice', 'parboiled rice', 'bomba', 'short-grain']),
  item('grn-poha', 'Poha (Flattened Rice)', '🥣', 'grains', 'ಅವಲಕ್ಕಿ', 'Avalakki', 'पोहा', ['poha', 'flattened rice']),
  item('grn-rava', 'Rava / Semolina (Sooji)', '🌾', 'grains', 'ರವೆ', 'Rava', 'सूजी', ['rava', 'semolina', 'sooji']),
  item('grn-atta', 'Whole Wheat Flour (Atta)', '🌾', 'grains', 'ಗೋಧಿ ಹಿಟ್ಟು', 'Godhi Hittu', 'आटा', ['wheat flour', 'atta', 'kulcha', 'roti']),
  item('grn-maida', 'All-Purpose Flour (Maida)', '🌾', 'grains', 'ಮೈದಾ', 'Maida', 'मैदा', ['maida', 'all-purpose flour', 'flour']),
  item('grn-besan', 'Besan (Gram Flour)', '🌾', 'grains', 'ಕಡಲೆ ಹಿಟ್ಟು', 'Kadale Hittu', 'बेसन', ['besan', 'gram flour']),
  item('grn-ragi-millet', 'Ragi / Millets / Quinoa', '🌾', 'grains', 'ರಾಗಿ / ಸಿರಿಧಾನ್ಯ', 'Ragi', 'रागी / बाजरा', ['ragi', 'millet', 'quinoa', 'jowar', 'bajra']),
  item('grn-oats', 'Rolled Oats', '🥣', 'grains', 'ಓಟ್ಸ್', 'Oats', 'ओट्स', ['oats']),
  item('grn-pasta', 'Pasta / Spaghetti', '🍝', 'grains', 'ಪಾಸ್ತಾ', 'Pasta', 'पास्ता', ['pasta', 'spaghetti', 'tonnarelli', 'macaroni']),
  item('grn-noodles', 'Noodles / Ramen / Rice Noodles', '🍜', 'grains', 'ನೂಡಲ್ಸ್', 'Noodles', 'नूडल्स', ['noodles', 'ramen', 'rice noodles', 'vermicelli']),
  item('grn-bread', 'Bread / Pav / Tortilla', '🍞', 'grains', 'ಬ್ರೆಡ್ / ಪಾವ್', 'Bread / Pav', 'ब्रेड / पाव', ['bread', 'pav', 'tortilla', 'buns']),

  // ================= MILK & DAIRY PRODUCTS =================
  item('dry-milk', 'Milk', '🥛', 'dairy', 'ಹಾಲು', 'Haalu', 'दूध', ['milk', 'whole milk'], ['Veg', 'Eggetarian', 'Non-Veg']),
  item('dry-curd', 'Curd / Yogurt (Dahi)', '🥣', 'dairy', 'ಮೊಸರು', 'Mosaru', 'दही', ['curd', 'yogurt', 'hung curd', 'dahi'], ['Veg', 'Eggetarian', 'Non-Veg']),
  item('dry-paneer', 'Paneer (Cottage Cheese)', '🧀', 'dairy', 'ಪನೀರ್', 'Paneer', 'पनीर', ['paneer', 'cottage cheese'], ['Veg', 'Eggetarian', 'Non-Veg']),
  item('dry-butter', 'Butter', '🧈', 'dairy', 'ಬೆಣ್ಣೆ', 'Benne', 'मक्खन', ['butter'], ['Veg', 'Eggetarian', 'Non-Veg']),
  item('dry-ghee', 'Desi Ghee', '🍯', 'dairy', 'ತುಪ್ಪ', 'Tuppa', 'घी', ['ghee', 'clarified butter', 'niter kibbeh'], ['Veg', 'Eggetarian', 'Non-Veg']),
  item('dry-cream', 'Fresh Cream (Malai)', '🥛', 'dairy', 'ಕೆನೆ / ಕ್ರೀಮ್', 'Cream / Malai', 'मलाई / क्रीम', ['cream', 'fresh cream', 'malai'], ['Veg', 'Eggetarian', 'Non-Veg']),
  item('dry-cheese', 'Cheese (Cheddar / Mozzarella / Pecorino)', '🧀', 'dairy', 'ಚೀಸ್', 'Cheese', 'चीज़', ['cheese', 'pecorino', 'parmesan', 'mozzarella', 'cheddar'], ['Veg', 'Eggetarian', 'Non-Veg']),
  item('dry-buttermilk', 'Buttermilk (Chaas)', '🥛', 'dairy', 'ಮಜ್ಜಿಗೆ', 'Majjige', 'छाछ', ['buttermilk', 'chaas'], ['Veg', 'Eggetarian', 'Non-Veg']),
  item('dry-khoya', 'Khoya / Condensed Milk', '🍮', 'dairy', 'ಖೋವಾ', 'Khoya', 'खोया / मावा', ['khoya', 'mawa', 'condensed milk'], ['Veg', 'Eggetarian', 'Non-Veg']),

  // ================= NON-VEG ITEMS =================
  item('nv-chicken', 'Chicken', '🍗', 'nonveg', 'ಚಿಕನ್ / ಕೋಳಿ', 'Chicken', 'चिकन', ['chicken', 'chicken thighs', 'chicken breast', 'drumsticks'], ['Non-Veg']),
  item('nv-mutton', 'Mutton / Lamb', '🍖', 'nonveg', 'ಮಟನ್', 'Mutton', 'मटन', ['mutton', 'lamb', 'goat'], ['Non-Veg']),
  item('nv-egg', 'Eggs', '🥚', 'nonveg', 'ಮೊಟ್ಟೆ', 'Motte', 'अंडा', ['egg', 'eggs'], ['Eggetarian', 'Non-Veg']),
  item('nv-fish', 'Fish', '🐟', 'nonveg', 'ಮೀನು', 'Meenu', 'मछली', ['fish', 'salmon', 'rohu', 'hilsa', 'cod', 'seer'], ['Non-Veg']),
  item('nv-prawns', 'Prawns / Shrimp', '🍤', 'nonveg', 'ಸೀಗಡಿ', 'Seegadi', 'झींगा', ['prawn', 'prawns', 'shrimp'], ['Non-Veg']),
  item('nv-crab', 'Crab / Seafood', '🦀', 'nonveg', 'ಏಡಿ', 'Edi', 'केकड़ा', ['crab', 'seafood'], ['Non-Veg']),

  // ================= VEGAN & PLANT PROTEINS =================
  item('veg-tofu', 'Tofu (Firm / Silken)', '🧈', 'vegan', 'ಟೋಫು', 'Tofu', 'टोफू', ['tofu']),
  item('veg-tempeh', 'Tempeh / Seitan', '🌱', 'vegan', 'ಟೆಂಪೆ', 'Tempeh', 'टेम्पेह', ['tempeh', 'seitan']),
  item('veg-soya', 'Soya Chunks / Granules', '🫘', 'vegan', 'ಸೋಯಾ ಚಂಕ್ಸ್', 'Soya', 'सोया बड़ी', ['soya', 'soy chunks']),
  item('veg-coconut-milk', 'Coconut Milk', '🥥', 'vegan', 'ತೆಂಗಿನ ಹಾಲು', 'Tengina Haalu', 'नारियल का दूध', ['coconut milk']),
  item('veg-plant-milk', 'Oat / Almond / Soy Milk', '🥛', 'vegan', 'ಬಾದಾಮಿ / ಸೋಯಾ ಹಾಲು', 'Plant Milk', 'सोया / बादाम दूध', ['almond milk', 'oat milk', 'soy milk']),
  item('veg-miso', 'Miso Paste', '🥣', 'vegan', 'ಮಿಸೋ ಪೇಸ್ಟ್', 'Miso', 'मिसो पेस्ट', ['miso', 'miso paste']),
  item('veg-seaweed', 'Kombu / Nori / Nutritional Yeast', '🌿', 'vegan', 'ಕೊಂಬು', 'Kombu', 'कोम्बु', ['kombu', 'nori', 'shiitake', 'nutritional yeast']),

  // ================= SPICES, HERBS & CONDIMENTS =================
  item('spc-turmeric', 'Turmeric (Haldi)', '🟡', 'spices', 'ಅರಿಶಿನ', 'Arishina', 'हल्दी', ['turmeric', 'haldi']),
  item('spc-red-chili', 'Kashmiri Red Chili Powder', '🌶️', 'spices', 'ಕೆಂಪು ಮೆಣಸಿನ ಪುಡಿ', 'Menasina Pudi', 'लाल मिर्च', ['red chili', 'kashmiri', 'chili powder', 'paprika']),
  item('spc-coriander-leaf', 'Fresh Coriander & Mint', '🌿', 'spices', 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', 'Kottambari', 'धनिया / पुदीना', ['coriander', 'cilantro', 'mint', 'dhania']),
  item('spc-curry-leaf', 'Curry Leaves', '🍃', 'spices', 'ಕರಿಬೇವು', 'Karibevu', 'कड़ी पत्ता', ['curry leaves', 'curry leaf']),
  item('spc-garam', 'Garam Masala / Biryani Masala', '🧂', 'spices', 'ಗರಂ ಮಸಾಲಾ', 'Garam Masala', 'गरम मसाला', ['garam masala', 'biryani masala', 'curry powder']),
  item('spc-sambar', 'Sambar / Rasam / Bisi Bele Masala', '🌶️', 'spices', 'ಸಾಂಬಾರ್ ಪುಡಿ', 'Sambar Pudi', 'सांभर मसाला', ['sambar', 'rasam', 'bisi bele']),
  item('spc-coriander-cumin', 'Coriander & Cumin Powder', '🟤', 'spices', 'ಧನಿಯಾ ಜೀರಿಗೆ ಪುಡಿ', 'Dhaniya Jeera', 'धनिया जीरा', ['coriander powder', 'cumin powder']),
  item('spc-pepper', 'Black Pepper', '⚫', 'spices', 'ಕಾಳು ಮೆಣಸು', 'Kalu Menasu', 'काली मिर्च', ['black pepper', 'peppercorn', 'peppercorns']),
  item('spc-whole-spices', 'Cardamom, Cinnamon, Cloves & Bay Leaf', '⭐', 'spices', 'ಏಲಕ್ಕಿ, ಚಕ್ಕೆ, ಲವಂಗ', 'Chakke Lavanga', 'खड़ा मसाला', ['cardamom', 'cinnamon', 'cloves', 'bay leaf', 'bay leaves', 'star anise']),
  item('spc-kasuri', 'Kasuri Methi & Hing', '🌿', 'spices', 'ಕಸೂರಿ ಮೇಥಿ', 'Kasuri Methi', 'कसूरी मेथी / हींग', ['kasuri methi', 'hing', 'asafoetida', 'ajwain']),
  item('spc-saffron', 'Saffron (Kesar)', '🧡', 'spices', 'ಕೇಸರಿ', 'Kesari', 'केसर', ['saffron', 'kesar']),
  item('spc-soy-sauce', 'Soy Sauce / Gochujang / Tamarind Glaze', '🍶', 'spices', 'ಸೋಯಾ ಸಾಸ್', 'Soy Sauce', 'सोया सॉस', ['soy sauce', 'gochujang', 'fish sauce', 'vinegar', 'rice vinegar']),
  item('spc-herbs', 'Oregano, Thyme & Rosemary', '🌿', 'spices', 'ಆರಿಗಾನೊ / ಥೈಮ್', 'Italian Herbs', 'ओरेगैनो / रोज़मेरी', ['oregano', 'thyme', 'rosemary', 'basil', 'parsley']),

  // ================= OILS, SWEETENERS & PANTRY ESSENTIALS =================
  item('ess-oil', 'Cooking Oil (Sunflower/Mustard/Sesame/Olive)', '🫒', 'essentials', 'ಅಡುಗೆ ಎಣ್ಣೆ', 'Enne', 'तेल', ['oil', 'mustard oil', 'olive oil', 'sesame oil', 'coconut oil', 'vegetable oil']),
  item('ess-jaggery', 'Jaggery / Palm Sugar', '🟫', 'essentials', 'ಬೆಲ್ಲ', 'Bella', 'गुड़', ['jaggery', 'palm sugar', 'bella']),
  item('ess-honey-sugar', 'Honey / Sugar', '🍯', 'essentials', 'ಜೇನುತುಪ್ಪ / ಸಕ್ಕರೆ', 'Jenu / Sakkare', 'शहद / चीनी', ['honey', 'sugar']),
  item('ess-tea-coffee', 'Tea Leaves / Coffee', '☕', 'essentials', 'ಚಹಾ / ಕಾಫಿ', 'Chaha / Coffee', 'चाय / कॉफी', ['tea', 'coffee', 'cocoa']),
  item('ess-broth', 'Vegetable / Chicken Broth Stock', '🥣', 'essentials', 'ಸ್ಟಾಕ್ / ಬ್ರಾತ್', 'Stock', 'सूप स्टॉक', ['stock', 'broth', 'dashi']),
];

export interface PantryPreset {
  id: string;
  label: string;
  emoji: string;
  itemIds: string[];
}

export const PANTRY_PRESETS: PantryPreset[] = [
  {
    id: 'indian-daily',
    label: 'Indian Everyday Kitchen',
    emoji: '🇮🇳',
    itemIds: [
      'veg-onion', 'veg-tomato', 'veg-potato', 'veg-garlic', 'veg-ginger',
      'veg-green-chili', 'dal-toor', 'grn-sona-rice', 'grn-atta', 'dry-curd',
      'dry-ghee', 'spc-turmeric', 'spc-red-chili', 'spc-curry-leaf',
      'spc-coriander-leaf', 'nut-mustard', 'nut-cumin', 'ess-oil',
    ],
  },
  {
    id: 'south-tiffin',
    label: 'South Indian Tiffin',
    emoji: '🥞',
    itemIds: [
      'grn-sona-rice', 'dal-urad', 'dal-toor', 'dal-chana', 'frt-coconut',
      'frt-tamarind', 'veg-onion', 'veg-tomato', 'veg-potato', 'spc-curry-leaf',
      'spc-sambar', 'nut-mustard', 'nut-cashew', 'dry-ghee', 'ess-jaggery', 'ess-oil',
    ],
  },
  {
    id: 'high-protein',
    label: 'High-Protein Power Basket',
    emoji: '💪',
    itemIds: [
      'nv-chicken', 'nv-egg', 'dry-paneer', 'veg-tofu', 'dal-moong', 'dal-chole',
      'dry-curd', 'veg-spinach', 'veg-onion', 'veg-tomato', 'veg-garlic', 'veg-ginger',
      'nut-peanut', 'nut-almond', 'spc-pepper', 'spc-turmeric', 'ess-oil',
    ],
  },
  {
    id: 'vegan-earth',
    label: '100% Vegan Pantry',
    emoji: '🌱',
    itemIds: [
      'veg-tofu', 'veg-soya', 'veg-coconut-milk', 'veg-miso', 'dal-chole', 'dal-masoor',
      'grn-basmati', 'grn-noodles', 'veg-spinach', 'veg-mushroom', 'veg-carrot',
      'veg-onion', 'veg-tomato', 'veg-garlic', 'frt-lemon', 'nut-peanut', 'nut-sesame', 'ess-oil',
    ],
  },
];
