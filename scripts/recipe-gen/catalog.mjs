// Ingredient catalog: [en, bn, hi, aliases, tags, defaultQty, defaultUnit]
export const ING = {
  rice: ['Rice', 'চাল', 'चावल', 'paddy chawal', '', 75, 'g'],
  moong: ['Moong dal', 'মুগ ডাল', 'मूंग दाल', 'mung green gram', 'iron protein fibre', 60, 'g'],
  masoor: ['Masoor dal', 'মসুর ডাল', 'मसूर दाल', 'red lentil', 'iron protein fibre', 60, 'g'],
  chana: ['Chana dal', 'ছোলার ডাল', 'चना दाल', 'bengal gram split chickpea', 'protein fibre iron', 60, 'g'],
  toor: ['Toor dal', 'অড়হর ডাল', 'अरहर दाल', 'arhar pigeon pea', 'protein fibre', 60, 'g'],
  besan: ['Besan', 'বেসন', 'बेसन', 'gram flour chickpea flour', 'protein fibre', 50, 'g'],
  atta: ['Whole wheat flour', 'আটা', 'आटा', 'gehun flour', 'fibre', 100, 'g'],
  potato: ['Potato', 'আলু', 'आलू', 'aloo', 'fibre', 2, 'pcs'],
  sweetpotato: ['Sweet potato', 'মিষ্টি আলু', 'शकरकंद', 'ranga alu', 'fibre iron', 2, 'pcs'],
  kochu: ['Taro (kochu)', 'কচু', 'अरबी', 'arbi kochu taro', 'fibre', 200, 'g'],
  puishaak: ['Pui shaak', 'পুঁই শাক', 'पोई साग', 'spinach malabar', 'iron folate calcium fibre', 150, 'g'],
  lauki: ['Bottle gourd', 'লাউ', 'लौकी', 'lau doodhi', 'fibre', 250, 'g'],
  pumpkin: ['Pumpkin', 'কুমড়ো', 'कद्दू', 'kumro', 'fibre', 250, 'g'],
  brinjal: ['Brinjal', 'বেগুন', 'बैंगन', 'begun eggplant', 'fibre', 2, 'pcs'],
  potol: ['Pointed gourd', 'পটল', 'परवल', 'parwal', 'fibre', 200, 'g'],
  jhinge: ['Ridge gourd', 'ঝিঙ্গে', 'तोरई', 'turai', 'fibre', 200, 'g'],
  karela: ['Bitter gourd', 'করলা', 'करेला', 'karela', 'fibre', 2, 'pcs'],
  okra: ['Okra', 'ঢেঁড়স', 'भिंडी', 'bhindi', 'fibre', 200, 'g'],
  banana: ['Raw banana', 'কাঁচকলা', 'कच्चा केला', 'thore kachkola', 'fibre', 2, 'pcs'],
  tomato: ['Tomato', 'টমেটো', 'टमाटर', '', 'fibre', 2, 'pcs'],
  onion: ['Onion', 'পেঁয়াজ', 'प्याज़', '', '', 1, 'pcs'],
  ginger: ['Ginger', 'আদা', 'अदरक', '', '', 1, 'tsp'],
  garlic: ['Garlic', 'রসুন', 'लहसुन', '', '', 4, 'pcs'],
  chilli: ['Green chilli', 'কাঁচালঙ্কা', 'हरी मिर्च', 'lanka', '', 2, 'pcs'],
  coriander: ['Coriander leaves', 'ধনে পাতা', 'धनिया', 'dhone pata cilantro', 'iron folate', 30, 'g'],
  peas: ['Green peas', 'মটরশুঁটি', 'मटर', 'matar', 'protein fibre', 100, 'g'],
  carrot: ['Carrot', 'গাজর', 'गाजर', '', 'fibre', 1, 'pcs'],
  papaya: ['Papaya', 'পেঁপে', 'पपीता', 'pepe', 'fibre folate', 200, 'g'],
  mustardoil: ['Mustard oil', 'সরিষার তেল', 'सरसों का तेल', 'sarson tel', '', 2, 'tsp'],
  oil: ['Cooking oil', 'তেল', 'तेल', 'tel', '', 2, 'tsp'],
  ghee: ['Ghee', 'ঘি', 'घी', 'clarified butter', 'calcium', 1, 'tsp'],
  coconut: ['Coconut', 'নারকেল', 'नारियल', 'narkel', 'fibre', 50, 'g'],
  milk: ['Milk', 'দুধ', 'दूध', 'doodh', 'calcium protein', 250, 'ml'],
  curd: ['Curd', 'দই', 'दही', 'yoghurt doi yogurt', 'calcium protein', 150, 'g'],
  paneer: ['Paneer', 'পনির', 'पनीर', 'chenna', 'calcium protein', 100, 'g'],
  jaggery: ['Jaggery', 'গুড়', 'गुड़', 'gur nolen gur', 'iron', 40, 'g'],
  sugar: ['Sugar', 'চিনি', 'चीनी', 'chini', '', 40, 'g'],
  mustardseed: ['Mustard seeds', 'সরিষা', 'सरसों', 'sarson', '', 1, 'tsp'],
  til: ['Sesame', 'তিল', 'तिल', 'til sesame seeds', 'calcium iron', 30, 'g'],
  peanuts: ['Peanuts', 'চিনাবাদাম', 'मूँगफली', 'moongfali badam', 'protein', 40, 'g'],
  egg: ['Egg', 'ডিম', 'अंडा', 'dim', 'protein', 2, 'pcs'],
  fish: ['Fish (rui)', 'রুই মাছ', 'रोहू मछली', 'machh rui rohu', 'protein', 250, 'g'],
  ilish: ['Hilsa fish', 'ইলিশ মাছ', 'हिलसा मछली', 'ilish', 'protein', 250, 'g'],
  shrimp: ['Shrimp', 'চিংড়ি', 'झींगा', 'chingri prawn', 'protein calcium', 150, 'g'],
  chire: ['Flattened rice', 'চিঁড়ে', 'पोहा', 'poha chira', 'iron', 80, 'g'],
  muri: ['Puffed rice', 'মুড়ি', 'मुरमुरे', 'muri murmura', '', 60, 'g'],
  suji: ['Semolina', 'সুজি', 'सूजी', 'sooji rava', '', 80, 'g'],
  maida: ['Refined flour', 'ময়দা', 'मैदा', 'maida', '', 100, 'g'],
  lemon: ['Lemon', 'লেবু', 'नींबू', 'lebu nimbu', '', 1, 'pcs'],
  tamarind: ['Tamarind', 'তেঁতুল', 'इमली', 'tetul imli', '', 20, 'g'],
  cumin: ['Cumin', 'জিরে', 'जीरा', 'jeera', '', 1, 'tsp'],
  turmeric: ['Turmeric', 'হলুদ', 'हल्दी', 'holud', '', 1, 'tsp'],
  hing: ['Asafoetida', 'হিং', 'हींग', 'hing', '', 1, 'pinch'],
  chickpea: ['Chickpeas', 'ছোলা', 'छोले', 'chola kabuli chana', 'protein fibre iron', 100, 'g'],
  rajma: ['Kidney beans', 'রাজমা', 'राजमा', 'rajma', 'protein fibre iron', 100, 'g'],
  sattu: ['Sattu', 'ছাতু', 'सत्तू', 'roasted gram flour', 'protein fibre iron', 50, 'g'],
  tofu: ['Tofu', 'টফু', 'टोफू', 'soy paneer', 'protein calcium', 150, 'g'],
  noodles: ['Noodles', 'নুডলস', 'नूडल्स', '', 'fibre', 100, 'g'],
  oliveoil: ['Olive oil', 'জলপাই তেল', 'जैतून का तेल', 'jaitun tel', '', 2, 'tsp'],
  soy: ['Soy sauce', 'সয়া সস', 'सोया सॉस', 'soya sauce', '', 1, 'tsp'],
  miso: ['Miso', 'মিসো', 'मिसो', 'soybean paste', 'protein', 1, 'tbsp'],
  sesameoil: ['Sesame oil', 'তিল তেল', 'तिल का तेल', 'til oil', '', 1, 'tsp'],
  honey: ['Honey', 'মধু', 'शहद', 'modhu', '', 1, 'tbsp'],
  dates: ['Dates', 'খেজুর', 'खजूर', 'khejur', 'iron fibre', 4, 'pcs'],
  bread: ['Bread', 'রুটি', 'ब्रेड', 'pav', 'fibre', 2, 'pcs'],
  tahini: ['Tahini', 'তাহিনি', 'ताहिनी', 'sesame paste', 'calcium', 2, 'tbsp'],
  cucumber: ['Cucumber', 'শসা', 'खीरा', 'kheera', '', 1, 'pcs'],
  mint: ['Mint', 'পুদিনা', 'पुदीना', 'pudina', '', 10, 'g'],
  capsicum: ['Capsicum', 'ক্যাপসিকাম', 'शिमला मिर्च', 'bell pepper', 'fibre', 1, 'pcs'],
  beans: ['Beans', 'শিম', 'फलियाँ', 'sim', 'fibre protein', 150, 'g'],
  spinach: ['Spinach', 'পালং শাক', 'पालक', 'palak', 'iron folate calcium', 150, 'g'],
  avocado: ['Avocado', 'অ্যাভোকাডো', 'एवोकाडो', 'butter fruit', 'fibre', 1, 'pcs'],
  olives: ['Olives', 'জলপাই', 'जैतून', 'jaitun', 'fibre', 30, 'g'],
  feta: ['Feta cheese', 'ফেটা চিজ', 'फेटा चीज़', 'cheese', 'calcium protein', 50, 'g'],
  berries: ['Berries', 'বেরি', 'बेरी', '', 'fibre', 80, 'g'],
  water: ['Water', 'জল', 'पानी', 'pani jol', '', 500, 'ml'],
};

export const WHY = {
  iron: ['Iron helps carry oxygen in your blood.', 'আয়রন রক্তে অক্সিজেন বহনে সাহায্য করে।', 'आयरन खून में ऑक्सिजन ले जाने में मदद करता है।'],
  calcium: ['Calcium helps keep bones strong.', 'ক্যালসিয়াম হাড় মজবুত রাখে।', 'कैल्शियम हड्डियाँ मज़बूत रखता है।'],
  folate: ['Folate helps the body make new cells.', 'ফোলেট শরীরে নতুন কোষ তৈরি করে।', 'फोलेट शरीर में नई कोशिकाएँ बनाता है।'],
  fibre: ['Fibre helps digestion and keeps you full.', 'ফাইবার হজমে সাহায্য করে ও পেট ভরা রাখে।', 'फ़ाइबर पाचन में मदद करता है और पेट भरा रखता है।'],
  protein: ['Protein helps build and repair the body.', 'প্রোটিন শরীর গড়তে ও মেরামত করতে সাহায্য করে।', 'प्रोटीन शरीर बनाने और ठीक करने में मदद करता है।'],
};

const STEPS = {
  curry: [
    ['Wash and cut all vegetables and spices.', 'সবজি ও মসলা ধুয়ে কেটে নিন।', 'सब्ज़ियाँ और मसाले धोकर काट लें।'],
    ['Heat oil in a pan. Add spices and cook for 1 minute.', 'কড়াইতে তেল গরম করুন। মসলা দিয়ে ১ মিনিট রান্না করুন।', 'कड़ाही में तेल गरम करें। मसाले डालकर 1 मिनट पकाएँ।'],
    ['Add the main ingredients and mix well. Cover and cook on low heat.', 'মূল উপকরণ দিয়ে ভালো করে মেশান। ঢেকে কম আঁচে রান্না করুন।', 'मुख्य सामग्री डालकर अच्छी तरह मिलाएँ। ढककर धीमी आँच पर पकाएँ।', 420],
    ['Add a little water if needed. Serve warm with rice or roti.', 'দরকার হলে অল্প জল দিন। গরম ভাত বা রুটির সঙ্গে পরিবেশন করুন।', 'ज़रूरत हो तो थोड़ा पानी डालें। गरम चावल या रोटी के साथ परोसें।'],
  ],
  dry: [
    ['Wash and cut all vegetables into small pieces.', 'সবজি ধুয়ে ছোট টুকরো করে কাটুন।', 'सब्ज़ियाँ धोकर छोटे टुकड़ों में काटें।'],
    ['Heat oil in a pan. Add spices and cook for 1 minute.', 'কড়াইতে তেল গরম করুন। মসলা দিয়ে ১ মিনিট রান্না করুন।', 'कड़ाही में तेल गरम करें। मसाले डालकर 1 मिनट पकाएँ।'],
    ['Add the vegetables and mix well. Cover and cook until soft.', 'সবজি দিয়ে ভালো করে মেশান। ঢেকে নরম হওয়া পর্যন্ত রান্না করুন।', 'सब्ज़ियाँ डालकर मिलाएँ। ढककर नरम होने तक पकाएँ।', 300],
    ['Garnish with coriander and serve warm.', 'ধনে পাতা দিয়ে সাজিয়ে গরম পরিবেশন করুন।', 'धनिया से सजाकर गरम परोसें।'],
  ],
  dal: [
    ['Wash the dal and cut the vegetables.', 'ডাল ধুয়ে সবজি কেটে নিন।', 'दाल धोकर सब्ज़ियाँ काट लें।'],
    ['Boil the dal with water and turmeric until soft.', 'ডাল জল ও হলুদ দিয়ে নরম হওয়া পর্যন্ত সিদ্ধ করুন।', 'दाल को पानी और हल्दी के साथ नरम होने तक उबालें।', 600],
    ['Heat oil, add spices, and pour over the dal.', 'তেল গরম করে মসলা দিয়ে ডালের উপর ঢালুন।', 'तेल गरम कर मसाला डालें और दाल पर डालें।'],
    ['Mix well and serve warm with rice.', 'ভালো করে মিশিয়ে গরম ভাতের সঙ্গে পরিবেশন করুন।', 'अच्छी तरह मिलाकर गरम चावल के साथ परोसें।'],
  ],
  rice: [
    ['Wash the rice and cut the vegetables.', 'চাল ধুয়ে সবজি কেটে নিন।', 'चावल धोकर सब्ज़ियाँ काट लें।'],
    ['Heat oil and lightly fry the spices.', 'তেল গরম করে মসলা হালকা ভাজুন।', 'तेल गरम कर मसाले हल्के भूनें।'],
    ['Add rice, water and vegetables. Cover and cook until done.', 'চাল, জল ও সবজি দিন। ঢেকে সেদ্ধ হওয়া পর্যন্ত রান্না করুন।', 'चावल, पानी और सब्ज़ियाँ डालें। ढककर पकने तक पकाएँ।', 720],
    ['Rest for 2 minutes, then serve warm.', '২ মিনিট ঢেকে রাখুন, তারপর গরম পরিবেশন করুন।', '2 मिनट ढककर रखें, फिर गरम परोसें।'],
  ],
  sweet: [
    ['Measure and keep all ingredients ready.', 'সব উপকরণ মেপে তৈরি রাখুন।', 'सभी सामग्री मापकर तैयार रखें।'],
    ['Cook on low heat and stir gently.', 'কম আঁচে রান্না করুন ও আস্তে নাড়ুন।', 'धीमी आँच पर पकाएँ और धीरे मिलाएँ।'],
    ['Simmer until the mixture thickens.', 'মিশ্রণ ঘন হওয়া পর্যন্ত ফোটান।', 'मिश्रण गाढ़ा होने तक उबालें।', 480],
    ['Cool a little and serve in small bowls.', 'একটু ঠান্ডা করে ছোট বাটিতে পরিবেশন করুন।', 'थोड़ा ठंडा कर छोटे कटोरों में परोसें।'],
  ],
  snack: [
    ['Prepare the ingredients and mix in a bowl.', 'উপকরণ তৈরি করে বাটিতে মেশান।', 'सामग्री तैयार कर कटोरी में मिलाएँ।'],
    ['Shape into small portions.', 'ছোট ছোট ভাগ করে নিন।', 'छोटे हिस्सों में बाँटें।'],
    ['Cook on low heat until golden.', 'সোনালি হওয়া পর্যন্ত কম আঁচে রান্না করুন।', 'सुनहरा होने तक धीमी आँच पर पकाएँ।', 240],
    ['Serve warm as a snack.', 'গরম করে নাস্তা হিসেবে পরিবেশন করুন।', 'गरम कर नाश्ते में परोसें।'],
  ],
  drink: [
    ['Wash and prepare the ingredients.', 'উপকরণ ধুয়ে তৈরি করুন।', 'सामग्री धोकर तैयार करें।'],
    ['Blend or mix with clean water.', 'পরিষ্কার জলে মিশিয়ে বা ব্লেন্ড করে নিন।', 'साफ़ पानी में मिलाएँ या ब्लेंड करें।'],
    ['Chill or serve at room temperature.', 'ঠান্ডা করে বা স্বাভাবিক তাপমাত্রায় পরিবেশন করুন।', 'ठंडा कर या सामान्य तापमान पर परोसें।', 120],
  ],
  bread: [
    ['Mix the flour with water into a soft dough.', 'আটা ও জল মিশিয়ে নরম মণ্ড তৈরি করুন।', 'आटे और पानी से नरम आटा गूँथें।'],
    ['Rest the dough for 10 minutes.', 'মণ্ড ১০ মিনিট রেখে দিন।', 'आटे को 10 मिनट रखें।', 600],
    ['Roll flat and cook on a hot pan on both sides.', 'বেলে গরম তাওয়ায় দুই পিঠ রান্না করুন।', 'बेलकर गरम तवे पर दोनों तरफ़ पकाएँ।', 180],
    ['Serve warm.', 'গরম পরিবেশন করুন।', 'गरम परोसें।'],
  ],
  grill: [
    ['Wash and marinate the ingredients for 10 minutes.', 'উপকরণ ধুয়ে ১০ মিনিট মেরিনেট করুন।', 'सामग्री धोकर 10 मिनट मैरिनेट करें।', 600],
    ['Place on a hot pan or grill.', 'গরম প্যান বা গ্রিলে রাখুন।', 'गरम पैन या ग्रिल पर रखें।'],
    ['Cook on both sides until done.', 'দুই দিক সেদ্ধ হওয়া পর্যন্ত রান্না করুন।', 'दोनों तरफ़ पकने तक पकाएँ।', 300],
    ['Serve warm with lemon.', 'লেবু দিয়ে গরম পরিবেশন করুন।', 'नींबू के साथ गरम परोसें।'],
  ],
  salad: [
    ['Wash and chop all ingredients into small pieces.', 'সব উপকরণ ধুয়ে ছোট করে কাটুন।', 'सभी सामग्री धोकर छोटा काटें।'],
    ['Put them in a bowl and mix gently.', 'একটি বাটিতে নিয়ে আস্তে মেশান।', 'कटोरी में डालकर धीरे मिलाएँ।'],
    ['Add lemon or oil and mix well.', 'লেবু বা তেল দিয়ে ভালো করে মেশান।', 'नींबू या तेल डालकर अच्छी तरह मिलाएँ।'],
  ],
  noodle: [
    ['Wash and cut the vegetables.', 'সবজি ধুয়ে কাটুন।', 'सब्ज़ियाँ धोकर काटें।'],
    ['Heat oil and stir-fry the vegetables for 2 minutes.', 'তেল গরম করে সবজি ২ মিনিট ভাজুন।', 'तेल गरम कर सब्ज़ियाँ 2 मिनट भूनें।', 120],
    ['Add noodles and sauce. Toss well and cook until done.', 'নুডলস ও সস দিন। ভালো করে মিশিয়ে সেদ্ধ হলে নামান।', 'नूडल्स और सॉस डालें। मिलाकर पकने तक पकाएँ।', 300],
    ['Serve hot.', 'গরম পরিবেশন করুন।', 'गरम परोसें।'],
  ],
};

const ALLERGENS = {
  milk: 'contains-dairy', paneer: 'contains-dairy', curd: 'contains-dairy', ghee: 'contains-dairy', feta: 'contains-dairy',
  fish: 'contains-fish', ilish: 'contains-fish', shrimp: 'contains-fish',
  egg: 'contains-egg', peanuts: 'contains-peanut', til: 'contains-sesame', tahini: 'contains-sesame',
  soy: 'contains-soy', tofu: 'contains-soy', miso: 'contains-soy',
  atta: 'contains-gluten', maida: 'contains-gluten', suji: 'contains-gluten', bread: 'contains-gluten', noodles: 'contains-gluten',
  papaya: 'pregnancy-caution',
};

export function buildRecipe(seed, pack) {
  const keys = seed.ing.map((item) => item.split(':')[0]);
  const ingredients = seed.ing.map((item) => {
    const [key, qtyText, unit] = item.split(':');
    const meta = ING[key];
    if (!meta) throw new Error(`Unknown ingredient ${key} in ${seed.id}`);
    return { name_key: key, qty: qtyText ? Number(qtyText) : meta[5], unit: unit ?? meta[6], notes: '' };
  });
  const tags = new Set();
  for (const key of keys) for (const tag of ING[key][4].split(' ')) if (tag) tags.add(tag);
  const nutrition = ['iron', 'calcium', 'folate', 'fibre', 'protein']
    .filter((tag) => tags.has(tag))
    .map((tag) => ({ tag, why: { en: WHY[tag][0], bn: WHY[tag][1], hi: WHY[tag][2] }, reviewed_by: null, reviewed_on: null }));
  const has = (k) => keys.includes(k);
  const dairy = keys.some((k) => ALLERGENS[k] === 'contains-dairy');
  const hasFish = keys.some((k) => ALLERGENS[k] === 'contains-fish');
  const hasEgg = has('egg');
  const diet = seed.diet ?? (hasFish ? 'fish' : hasEgg ? 'egg' : 'veg');
  const diet_tags = [diet];
  if (diet === 'veg' && !dairy && !has('honey')) diet_tags.push('vegan');
  const allergens = [...new Set(keys.map((k) => ALLERGENS[k]).filter((v) => v && v !== 'pregnancy-caution'))];
  const safetyCodes = [...new Set([...allergens, ...keys.map((k) => ALLERGENS[k]).filter((v) => v === 'pregnancy-caution'), ...(seed.flags ?? [])])];
  const safety_flags = safetyCodes.map((flag) => ({ flag, reviewed_by: null, reviewed_on: null }));
  const cycle = [];
  if (tags.has('iron')) cycle.push('menstrual');
  if (tags.has('calcium')) cycle.push('luteal');
  if (cycle.length === 0) cycle.push('any');
  const template = STEPS[seed.method];
  return {
    id: seed.id,
    title: { en: seed.title[0], bn: seed.title[1], hi: seed.title[2] },
    cuisine: pack.cuisine,
    region: pack.region,
    course: seed.course,
    diet_tags,
    allergens,
    time_minutes: seed.time,
    budget_level: seed.budget,
    serves: seed.serves ?? 4,
    ingredients,
    steps: template.map((step, i) => ({
      text: { en: step[0], bn: step[1], hi: step[2] },
      ...(typeof step[3] === 'number' && i === template.findIndex((s) => typeof s[3] === 'number') ? { timer_seconds: step[3] } : {}),
    })),
    nutrition_tags: nutrition,
    life_stage_fit: ['girl', 'woman', 'homemaker', 'mother', 'midlife', 'senior'],
    cycle_phase_fit: cycle,
    safety_flags,
    season: seed.season ?? ['all-season'],
    festival: seed.festival ?? [],
    reviewed_by: null,
    reviewed_on: null,
    needs_review: true,
  };
}
