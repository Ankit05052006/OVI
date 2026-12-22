// Adds the Gujarat and Punjab recipe packs (6 recipes each) and updates the manifest.
// Run with: node scripts/add-m2-packs.mjs
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), 'content');
const t = (en, bn, hi) => ({ en, bn, hi });

const NUT_WHY = {
  iron: t('Iron helps the body carry oxygen.', 'আয়রন শরীরে অক্সিজেন বহনে সাহায্য করে।', 'आयरन शरीर में ऑक्सीजन पहुँचाने में मदद करता है।'),
  calcium: t('Calcium helps keep bones strong.', 'ক্যালসিয়াম হাড় মজবুত রাখে।', 'कैल्शियम हड्डियाँ मज़बूत रखता है।'),
  folate: t('Folate helps the body make new cells.', 'ফোলেট শরীরে নতুন কোষ তৈরি করতে সাহায্য করে।', 'फोलेट शरीर में नई कोशिकाएँ बनाने में मदद करता है।'),
  fibre: t('Fibre helps digestion stay comfortable.', 'ফাইবার হজম আরামদায়ক রাখে।', 'फ़ाइबर पाचन आरामदायक रखता है।'),
  protein: t('Protein helps build and repair the body.', 'প্রোটিন শরীর গড়তে ও মেরামত করতে সাহায্য করে।', 'प्रोटीन शरीर बनाने और ठीक करने में मदद करता है।'),
};

const ALL_STAGES = ['girl', 'woman', 'homemaker', 'mother', 'midlife', 'senior'];

const ing = (name_key, qty, unit, notes = '') => ({ name_key, qty, unit, notes });
const step = (en, bn, hi, timer_seconds) =>
  timer_seconds ? { text: t(en, bn, hi), timer_seconds } : { text: t(en, bn, hi) };

function recipe(data) {
  const nutrition_tags = data.tags.map((tag) => ({ tag, why: NUT_WHY[tag], reviewed_by: null, reviewed_on: null }));
  const safety_flags = data.allergens.map((flag) => ({ flag, reviewed_by: null, reviewed_on: null }));
  return {
    id: data.id,
    title: t(...data.title),
    cuisine: data.cuisine,
    region: data.region,
    course: data.course,
    diet_tags: data.diet,
    allergens: data.allergens,
    time_minutes: data.time,
    budget_level: data.budget,
    serves: data.serves,
    ingredients: data.ingredients,
    steps: data.steps,
    nutrition_tags,
    life_stage_fit: ALL_STAGES,
    cycle_phase_fit: data.phase || ['any'],
    safety_flags,
    season: data.season,
    festival: data.festival || [],
    reviewed_by: null,
    reviewed_on: null,
    needs_review: true,
  };
}

const gujarat = {
  schema: 'ovisphere.recipe-pack.v1',
  pack_id: 'recipes-gujarat',
  version: 1,
  region: 'gujarat',
  cuisine: 'gujarati',
  generated_on: '2026-12-22',
  needs_review: true,
  recipes: [
    recipe({
      id: 'guj-dhokla', title: ['Khaman Dhokla', 'খামান ঢোকলা', 'खमण ढोकला'], cuisine: 'gujarati', region: 'gujarat',
      course: 'snack', diet: ['veg'], allergens: [], time: 25, budget: 1, serves: 4,
      ingredients: [ing('besan', 150, 'g'), ing('lemon', 1, 'pcs'), ing('ginger', 10, 'g'), ing('chilli', 2, 'pcs'), ing('mustardseed', 5, 'g'), ing('oil', 15, 'ml'), ing('coriander', 10, 'g'), ing('water', 120, 'ml')],
      steps: [
        step('Mix besan, water, lemon juice, ginger and chilli into a smooth batter.', 'বেসন, জল, লেবুর রস, আদা ও লঙ্কা মিশিয়ে মসৃণ ব্যাটার বানান।', 'बेसन, पानी, नींबू का रस, अदरक और मिर्च मिलाकर चिकना घोल बनाएँ।'),
        step('Steam the batter in a greased dish for 15 minutes.', 'তেল মাখানো পাত্রে ব্যাটার ঢেলে ১৫ মিনিট ভাপ দিন।', 'तेल लगी कटोरी में घोल डालकर 15 मिनट भाप दें।', 900),
        step('Heat oil with mustard seeds, pour on top and finish with coriander.', 'তেলে রাই ফোড়ন দিয়ে উপরে ঢালুন ও ধনে পাতা ছড়ান।', 'तेल में राई तड़का लगाकर ऊपर डालें और धनिया छिड़कें।'),
      ],
      tags: ['protein', 'fibre'], season: ['all-season'], festival: ['uttrayan', 'navratri'],
    }),
    recipe({
      id: 'guj-methi-thepla', title: ['Methi Thepla', 'মেথি থেপলা', 'मेथी थेपला'], cuisine: 'gujarati', region: 'gujarat',
      course: 'bread', diet: ['veg'], allergens: ['contains-dairy'], time: 30, budget: 1, serves: 4,
      ingredients: [ing('atta', 200, 'g'), ing('besan', 50, 'g'), ing('curd', 50, 'g'), ing('turmeric', 5, 'g'), ing('coriander', 20, 'g'), ing('oil', 15, 'ml'), ing('water', 80, 'ml')],
      steps: [
        step('Knead atta, besan, curd, turmeric, coriander and oil into a soft dough.', 'আটা, বেসন, দই, হলুদ, ধনে ও তেল দিয়ে নরম ময়দা মাখান।', 'आटा, बेसन, दही, हल्दी, धनिया और तेल से नरम आटा गूँथें।'),
        step('Roll into thin rounds and cook on a hot pan.', 'পাতলা রুটি বেলে গরম তাওয়ায় সেঁকুন।', 'पतली रोटियाँ बेलकर गरम तवे पर सेंकें।'),
        step('Brush a little oil and serve warm with curd.', 'একটু তেল ব্রাশ করে দইয়ের সঙ্গে গরম পরিবেশন করুন।', 'थोड़ा तेल लगाकर दही के साथ गरम परोसें।'),
      ],
      tags: ['protein', 'calcium'], season: ['all-season'],
    }),
    recipe({
      id: 'guj-undhiyu', title: ['Undhiyu', 'উন্ধিয়ু', 'उंधियू'], cuisine: 'gujarati', region: 'gujarat',
      course: 'main', diet: ['vegan'], allergens: [], time: 45, budget: 2, serves: 4,
      ingredients: [ing('potato', 200, 'g'), ing('brinjal', 150, 'g'), ing('sweetpotato', 150, 'g'), ing('beans', 100, 'g'), ing('peas', 80, 'g'), ing('coconut', 30, 'g'), ing('mustardseed', 5, 'g'), ing('turmeric', 5, 'g'), ing('oil', 20, 'ml'), ing('coriander', 20, 'g')],
      steps: [
        step('Cut the vegetables into big pieces.', 'সবজিগুলো বড় টুকরো করে কাটুন।', 'सब्ज़ियों को बड़े टुकड़ों में काटें।'),
        step('Heat oil, add mustard seeds, then the vegetables and turmeric.', 'তেলে রাই ফোড়ন দিয়ে সবজি ও হলুদ দিন।', 'तेल में राई तड़काकर सब्ज़ियाँ और हल्दी डालें।'),
        step('Cover and cook on low heat for 25 minutes, then add coconut and coriander.', 'ঢেকে কম আঁচে ২৫ মিনিট রান্না করুন, শেষে নারকেল ও ধনে দিন।', 'ढककर धीमी आँच पर 25 मिनट पकाएँ, फिर नारियल और धनिया डालें।', 1500),
      ],
      tags: ['fibre', 'iron'], season: ['winter'], festival: ['uttrayan'],
    }),
    recipe({
      id: 'guj-kadhi', title: ['Gujarati Kadhi', 'গুজরাটি কড়ি', 'गुजराती कढ़ी'], cuisine: 'gujarati', region: 'gujarat',
      course: 'side', diet: ['veg'], allergens: ['contains-dairy'], time: 25, budget: 1, serves: 4,
      ingredients: [ing('curd', 300, 'g'), ing('besan', 40, 'g'), ing('ginger', 10, 'g'), ing('chilli', 2, 'pcs'), ing('cumin', 5, 'g'), ing('turmeric', 3, 'g'), ing('oil', 10, 'ml'), ing('water', 200, 'ml')],
      steps: [
        step('Whisk curd, besan, water, turmeric and ginger together.', 'দই, বেসন, জল, হলুদ ও আদা একসঙ্গে ফেটান।', 'दही, बेसन, पानी, हल्दी और अदरक को एक साथ फेंटें।'),
        step('Simmer on low heat and stir so it stays smooth.', 'কম আঁচে ফুটিয়ে নাড়তে থাকুন যাতে মসৃণ থাকে।', 'धीमी आँच पर पकाएँ और चिकना रखने के लिए हिलाते रहें।'),
        step('Add a cumin tempering and serve with rice.', 'জিরে ফোড়ন দিয়ে ভাতের সঙ্গে পরিবেশন করুন।', 'जीरे का तड़का लगाकर चावल के साथ परोसें।'),
      ],
      tags: ['calcium', 'protein'], season: ['all-season'],
    }),
    recipe({
      id: 'guj-handvo', title: ['Handvo', 'হান্ডভো', 'हांडवो'], cuisine: 'gujarati', region: 'gujarat',
      course: 'snack', diet: ['veg'], allergens: ['contains-dairy'], time: 40, budget: 1, serves: 4,
      ingredients: [ing('rice', 150, 'g'), ing('moong', 80, 'g'), ing('curd', 100, 'g'), ing('ginger', 10, 'g'), ing('chilli', 2, 'pcs'), ing('mustardseed', 5, 'g'), ing('oil', 15, 'ml'), ing('coriander', 15, 'g')],
      steps: [
        step('Soak rice and moong for 4 hours, then grind with curd into a batter.', 'চাল ও মুগ ৪ ঘণ্টা ভিজিয়ে দইয়ের সঙ্গে বেটে ব্যাটার বানান।', 'चावल और मूंग 4 घंटे भिगोकर दही के साथ पीसकर घोल बनाएँ।'),
        step('Mix ginger, chilli and coriander into the batter.', 'ব্যাটারে আদা, লঙ্কা ও ধনে মেশান।', 'घोल में अदरक, मिर्च और धनिया मिलाएँ।'),
        step('Cook in a covered pan on low heat until golden on both sides.', 'ঢাকা প্যানে কম আঁচে দুই দিক সোনালি করে রান্না করুন।', 'ढके पैन में धीमी आँच पर दोनों ओर सुनहरा होने तक पकाएँ।'),
      ],
      tags: ['protein', 'fibre'], season: ['monsoon'], festival: ['navratri'],
    }),
    recipe({
      id: 'guj-chhaas', title: ['Masala Chhaas', 'মসলা ছাস', 'मसाला छास'], cuisine: 'gujarati', region: 'gujarat',
      course: 'drink', diet: ['veg'], allergens: ['contains-dairy'], time: 5, budget: 1, serves: 2,
      ingredients: [ing('curd', 200, 'g'), ing('water', 300, 'ml'), ing('cumin', 3, 'g'), ing('mint', 10, 'g'), ing('lemon', 1, 'pcs')],
      steps: [
        step('Whisk curd and water until light and smooth.', 'দই ও জল হালকা ও মসৃণ করে ফেটান।', 'दही और पानी को हल्का और चिकना होने तक फेंटें।'),
        step('Add roasted cumin, mint and a squeeze of lemon.', 'ভাজা জিরে, পুদিনা ও লেবুর রস দিন।', 'भुना जीरा, पुदीना और नींबू का रस डालें।'),
        step('Serve cool. It is a gentle summer drink.', 'ঠান্ডা পরিবেশন করুন। গরমে এটি হালকা পানীয়।', 'ठंडा परोसें। यह गर्मी का हल्का पेय है।'),
      ],
      tags: ['calcium', 'protein'], season: ['summer'],
    }),
  ],
};

const punjab = {
  schema: 'ovisphere.recipe-pack.v1',
  pack_id: 'recipes-punjab',
  version: 1,
  region: 'punjab',
  cuisine: 'punjabi',
  generated_on: '2026-12-22',
  needs_review: true,
  recipes: [
    recipe({
      id: 'pb-sarson-saag', title: ['Sarson ka Saag', 'সরষে শাক', 'सरसों का साग'], cuisine: 'punjabi', region: 'punjab',
      course: 'main', diet: ['veg'], allergens: ['contains-dairy'], time: 45, budget: 1, serves: 4,
      ingredients: [ing('spinach', 400, 'g', 'mustard greens if available'), ing('onion', 100, 'g'), ing('ginger', 20, 'g'), ing('garlic', 10, 'g'), ing('chilli', 2, 'pcs'), ing('ghee', 20, 'g'), ing('atta', 20, 'g')],
      steps: [
        step('Wash the greens and boil with ginger, garlic and chilli until soft.', 'শাক ধুয়ে আদা, রসুন ও লঙ্কার সঙ্গে সেদ্ধ করুন।', 'साग धोकर अदरक, लहसुन और मिर्च के साथ नरम होने तक उबालें।'),
        step('Mash well and stir in atta to thicken.', 'ভালো করে ম্যাশ করে আটা দিয়ে ঘন করুন।', 'अच्छी तरह मैश करें और आटा डालकर गाढ़ा करें।'),
        step('Fry onion in ghee and mix in before serving.', 'ঘিয়ে পেঁয়াজ ভেজে মিশিয়ে পরিবেশন করুন।', 'घी में प्याज़ भूनकर मिलाएँ और परोसें।'),
      ],
      tags: ['iron', 'fibre', 'calcium'], season: ['winter'], festival: ['lohri', 'baisakhi'],
    }),
    recipe({
      id: 'pb-makki-roti', title: ['Makki di Roti', 'মাক্কি দি রুটি', 'मक्की दी रोटी'], cuisine: 'punjabi', region: 'punjab',
      course: 'bread', diet: ['veg'], allergens: ['contains-gluten'], time: 25, budget: 1, serves: 4,
      ingredients: [ing('atta', 200, 'g', 'makki atta if available'), ing('water', 150, 'ml'), ing('oil', 10, 'ml')],
      steps: [
        step('Mix flour with warm water and a little oil into a soft dough.', 'গরম জল ও অল্প তেলে নরম ময়দা মাখান।', 'गरम पानी और थोड़े तेल से नरम आटा गूँथें।'),
        step('Pat into flat rounds with wet hands.', 'ভেজা হাতে চ্যাপ্টা গোল রুটি বানান।', 'गीले हाथों से चपटी गोल रोटियाँ बनाएँ।'),
        step('Cook on a hot pan until both sides have brown spots.', 'গরম তাওয়ায় দুই দিকে হালকা বাদামি ছোপ পড়া পর্যন্ত সেঁকুন।', 'गरम तवे पर दोनों ओर हल्के भूरे दाग आने तक सेंकें।'),
      ],
      tags: ['fibre'], season: ['winter'], festival: ['lohri', 'baisakhi'],
    }),
    recipe({
      id: 'pb-dal-makhani', title: ['Dal Makhani', 'ডাল মাখানি', 'दाल मखनी'], cuisine: 'punjabi', region: 'punjab',
      course: 'main', diet: ['veg'], allergens: ['contains-dairy'], time: 50, budget: 2, serves: 4,
      ingredients: [ing('masoor', 150, 'g', 'whole urad if available'), ing('rajma', 50, 'g'), ing('tomato', 100, 'g'), ing('onion', 80, 'g'), ing('ginger', 10, 'g'), ing('garlic', 10, 'g'), ing('ghee', 20, 'g'), ing('milk', 100, 'ml')],
      steps: [
        step('Soak the dals for 6 hours and boil until very soft.', 'ডাল ৬ ঘণ্টা ভিজিয়ে খুব নরম করে সেদ্ধ করুন।', 'दालें 6 घंटे भिगोकर बहुत नरम होने तक उबालें।'),
        step('Cook onion, tomato, ginger and garlic into a soft masala.', 'পেঁয়াজ, টমেটো, আদা ও রসুন নরম মসলা করে রাঁধুন।', 'प्याज़, टमाटर, अदरक और लहसुन को नरम मसाला बनाएँ।'),
        step('Add the dals and milk, simmer for 20 minutes on low heat.', 'ডাল ও দুধ দিয়ে কম আঁচে ২০ মিনিট ফুটিয়ে নিন।', 'दालें और दूध डालकर धीमी आँच पर 20 मिनट पकाएँ।', 1200),
      ],
      tags: ['protein', 'iron', 'calcium'], season: ['all-season'],
    }),
    recipe({
      id: 'pb-chole', title: ['Chole', 'ছোলে', 'छोले'], cuisine: 'punjabi', region: 'punjab',
      course: 'main', diet: ['vegan'], allergens: [], time: 45, budget: 1, serves: 4,
      ingredients: [ing('chickpea', 200, 'g'), ing('onion', 100, 'g'), ing('tomato', 100, 'g'), ing('ginger', 10, 'g'), ing('garlic', 10, 'g'), ing('cumin', 5, 'g'), ing('coriander', 5, 'g'), ing('tamarind', 10, 'g'), ing('oil', 15, 'ml')],
      steps: [
        step('Soak chickpeas overnight and boil until soft.', 'ছোলা সারারাত ভিজিয়ে নরম করে সেদ্ধ করুন।', 'छोले रातभर भिगोकर नरम होने तक उबालें।'),
        step('Fry onion, ginger, garlic and tomato with cumin and coriander.', 'পেঁয়াজ, আদা, রসুন ও টমেটো জিরে-ধনে দিয়ে ভাজুন।', 'प्याज़, अदरक, लहसुन और टमाटर को जीरा-धनिया के साथ भूनें।'),
        step('Add chickpeas, water and tamarind, then simmer for 15 minutes.', 'ছোলা, জল ও তেঁতুল দিয়ে ১৫ মিনিট ফুটিয়ে নিন।', 'छोले, पानी और इमली डालकर 15 मिनट पकाएँ।', 900),
      ],
      tags: ['protein', 'fibre', 'iron'], season: ['all-season'],
    }),
    recipe({
      id: 'pb-lassi', title: ['Sweet Lassi', 'মিষ্টি লassi', 'मीठी लस्सी'], cuisine: 'punjabi', region: 'punjab',
      course: 'drink', diet: ['veg'], allergens: ['contains-dairy'], time: 5, budget: 1, serves: 2,
      ingredients: [ing('curd', 200, 'g'), ing('milk', 100, 'ml'), ing('sugar', 15, 'g'), ing('dates', 20, 'g')],
      steps: [
        step('Blend curd, milk and sugar until frothy.', 'দই, দুধ ও চিনি ফেনাযুক্ত করে ব্লেন্ড করুন।', 'दही, दूध और चीनी को झागदार होने तक ब्लेंड करें।'),
        step('Add soft dates for a gentle sweetness if you like.', 'চাইলে নরম খেজুর দিয়ে হালকা মিষ্টি করুন।', 'चाहें तो नरम खजूर डालकर हल्की मिठास दें।'),
        step('Serve chilled in a tall glass.', 'লম্বা গ্লাসে ঠান্ডা পরিবেশন করুন।', 'लंबे गिलास में ठंडा परोसें।'),
      ],
      tags: ['calcium', 'protein'], season: ['summer'], festival: ['baisakhi', 'lohri'],
    }),
    recipe({
      id: 'pb-aloo-paratha', title: ['Aloo Paratha', 'আলু পরোটা', 'आलू पराठा'], cuisine: 'punjabi', region: 'punjab',
      course: 'breakfast', diet: ['veg'], allergens: ['contains-dairy'], time: 30, budget: 1, serves: 3,
      ingredients: [ing('atta', 200, 'g'), ing('potato', 200, 'g'), ing('coriander', 15, 'g'), ing('chilli', 1, 'pcs'), ing('ghee', 20, 'g'), ing('curd', 50, 'g')],
      steps: [
        step('Boil and mash potatoes with coriander and chilli.', 'আলু সেদ্ধ করে ধনে ও লঙ্কার সঙ্গে ম্যাশ করুন।', 'आलू उबालकर धनिया और मिर्च के साथ मैश करें।'),
        step('Fill the dough balls with potato and roll gently.', 'ময়দার বলের ভিতর আলু ভরে আস্তে বেলে নিন।', 'आटे की लोई में आलू भरकर धीरे बेलें।'),
        step('Cook on a pan with a little ghee. Serve with curd.', 'প্যানে অল্প ঘি দিয়ে সেঁকুন। দইয়ের সঙ্গে পরিবেশন করুন।', 'पैन में थोड़े घी से सेंकें। दही के साथ परोसें।'),
      ],
      tags: ['protein', 'calcium'], season: ['all-season'],
    }),
  ],
};

const manifestPath = join(root, 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

for (const pack of [gujarat, punjab]) {
  const file = `content/recipes/${pack.region}.json`;
  const text = JSON.stringify(pack, null, 2) + '\n';
  writeFileSync(join(process.cwd(), file), text, 'utf8');
  const entry = {
    id: pack.pack_id,
    kind: 'recipes',
    version: 1,
    language: 'multi',
    region: pack.region,
    file,
    sha256: createHash('sha256').update(text, 'utf8').digest('hex'),
    bytes: Buffer.byteLength(text, 'utf8'),
  };
  const at = manifest.packs.findIndex((p) => p.id === pack.pack_id);
  if (at >= 0) manifest.packs[at] = entry;
  else manifest.packs.push(entry);
  console.log(file, pack.recipes.length, entry.sha256.slice(0, 12), entry.bytes);
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
