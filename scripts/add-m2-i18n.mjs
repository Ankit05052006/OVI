// Adds M2/M3/M9 text keys to en/bn/hi and review metadata for new health prefixes.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const keys = {
  // Care hub (care.* is not a health-text prefix; the screen shows a care note)
  'care.open': ['Care & Calm', 'যত্ন ও প্রশান্তি', 'देखभाल और शांति'],
  'care.openBody': ['Ritu seasons, a rescue card for hard days, a period bag and phone tips.', 'ঋতু, কঠিন দিনের রেসকিউ কার্ড, পিরিয়ড ব্যাগ ও ফোনের টিপস।', 'ऋतुएँ, कठिन दिन का रेस्क्यू कार्ड, पीरियड बैग और फ़ोन टिप्स।'],
  'care.intro': ['Gentle care that stays on your phone. Nothing here is shared.', 'আলতো যত্ন, যা আপনার ফোনেই থাকে। এখানকার কিছু শেয়ার হয় না।', 'कोमल देखभाल, जो आपके फ़ोन में ही रहती है। यहाँ कुछ भी साझा नहीं होता।'],
  'care.note': ['These are gentle self-care ideas, not medical advice. For severe or lasting pain, consider talking to a doctor.', 'এগুলি আলতো নিজের যত্নের ভাবনা, চিকিৎসা পরামর্শ নয়। তীব্র বা দীর্ঘস্থায়ী ব্যথায় ডাক্তারের সঙ্গে কথা ভাবুন।', 'ये कोमल स्व-देखभाल के विचार हैं, चिकित्सा सलाह नहीं। तेज़ या लगातार दर्द में डॉक्टर से बात करने पर विचार करें।'],
  'care.tabRitu': ['Seasons', 'ঋতু', 'ऋतुएँ'],
  'care.tabRescue': ['Rescue', 'রেসকিউ', 'रेस्क्यू'],
  'care.tabPeriod': ['Period bag', 'পিরিয়ড ব্যাগ', 'पीरियड बैग'],
  'care.tabTutor': ['Phone tutor', 'ফোন শিক্ষক', 'फ़ोन शिक्षक'],
  'care.tabDaily': ['Daily line', 'প্রতিদিনের পঙ্ক্তি', 'रोज़ की पंक्ति'],
  'care.rituTitle': ['Your inner seasons', 'ভিতরের ঋতু', 'भीतर की ऋतुएँ'],
  'care.rituBody': ['Pick a cycle phase and see the season that matches it.', 'একটি চক্র-অবস্থা বেছে নিন ও মিলে যাওয়া ঋতু দেখুন।', 'एक चक्र-अवस्था चुनें और मिलती ऋतु देखें।'],
  'care.phase.menstrual': ['Period days', 'পিরিয়ডের দিন', 'पीरियड के दिन'],
  'care.phase.follicular': ['Fresh days', 'নতুন দিন', 'नए दिन'],
  'care.phase.ovulation': ['Peak days', 'শীর্ষ দিন', 'शिखर दिन'],
  'care.phase.luteal': ['Slow days', 'ধীর দিন', 'धीमे दिन'],
  'care.allSeasons': ['All six seasons', 'ছয় ঋতু', 'छह ऋतुएँ'],
  'care.rescueTitle': ['Rescue card', 'রেসকিউ কার্ড', 'रेस्क्यू कार्ड'],
  'care.rescueBody': ['Five small steps for a hard cramp day.', 'কঠিন ব্যথার দিনের পাঁচটি ছোট ধাপ।', 'कठिन दर्द वाले दिन के पाँच छोटे कदम।'],
  'care.start': ['Start 20 min heat timer', '২০ মিনিটের সেঁক টাইমার শুরু', '20 मिनट हीट टाइमर शुरू करें'],
  'care.pause': ['Pause', 'থামান', 'रोकें'],
  'care.restart': ['Restart', 'আবার শুরু', 'फिर शुरू करें'],
  'care.reset': ['Reset', 'রিসেট', 'रीसेट'],
  'care.timerDone': ['Timer done. Take the warm cloth off and rest.', 'সময় শেষ। গরম কাপড় সরিয়ে বিশ্রাম নিন।', 'समय पूरा। गरम कपड़ा हटाकर आराम करें।'],
  'care.severeNote': ['If pain is severe, you feel faint, or bleeding is very heavy, consider talking to a doctor or health worker now.', 'তীব্র ব্যথা, মাথা ঘোরা বা খুব বেশি রক্তপাত হলে এখনই ডাক্তার বা স্বাস্থ্যকর্মীর সঙ্গে কথা ভাবুন।', 'तेज़ दर्द, बेहोशी जैसा लगे या बहुत ज़्यादा रक्तस्राव हो तो अभी डॉक्टर या स्वास्थ्यकर्मी से बात करने पर विचार करें।'],
  'care.periodTitle': ['Unexpected period', 'অসময়ে পিরিয়ড', 'अचानक पीरियड'],
  'care.periodBody': ['Set a code word. Send this message to a trusted person when you need help.', 'একটি সংকেত শব্দ ঠিক করুন। সাহায্য দরকার হলে বিশ্বস্ত কাউকে এই বার্তা পাঠান।', 'एक कोड शब्द तय करें। मदद चाहिए तो भरोसेमंद व्यक्ति को यह संदेश भेजें।'],
  'care.codeWord': ['Your code word', 'আপনার সংকেত শব্দ', 'आपका कोड शब्द'],
  'care.codeWordPlaceholder': ['For example: Chai', 'যেমন: চা', 'जैसे: चाय'],
  'care.packList': ['In your period bag', 'পিরিয়ড ব্যাগে', 'पीरियड बैग में'],
  'care.packedCount': ['{done} of {total} ready', '{total}-এর মধ্যে {done} প্রস্তুত', '{total} में से {done} तैयार'],
  'care.tutorTitle': ['Phone tutor', 'ফোন শিক্ষক', 'फ़ोन शिक्षक'],
  'care.tutorBody': ['Tap a tip when you have tried it.', 'টিপসটি চেষ্টা করলে তাতে ট্যাপ করুন।', 'टिप आज़माने पर उस पर टैप करें।'],
  'care.dailyTitle': ['A line for today', 'আজকের পঙ্ক্তি', 'आज की पंक्ति'],
  'care.anotherLine': ['Another line', 'আরেকটি পঙ্ক্তি', 'एक और पंक्ति'],

  // New games (games.* needs review metadata)
  'games.thali': ['Thali Builder', 'থালি সাজাও', 'थाली सजाओ'],
  'games.thaliBody': ['Fill a balanced plate, one group at a time.', 'ভারসাম্য থালি ভরো, এক এক দল করে।', 'संतुलित थाली भरें, एक-एक समूह से।'],
  'games.spice': ['Name That Spice', 'মশলার নাম বলো', 'मसाले का नाम बताओ'],
  'games.spiceBody': ['Guess the spice from a simple clue.', 'সহজ সংকেত থেকে মশলা চেনো।', 'आसान संकेत से मसाला पहचानें।'],
  'games.thaliGreat': ['A lovely balanced thali!', 'বাহ, সুন্দর ভারসাম্য থালি!', 'वाह, बढ़िया संतुलित थाली!'],
  'games.thaliGood': ['Good start. Add one more colour.', 'ভালো শুরু। আরেকটি রং যোগ করো।', 'अच्छी शुरुआत। एक और रंग जोड़ें।'],
  'games.thaliStart': ['Every plate is a fresh start.', 'প্রতিটি থালি নতুন শুরু।', 'हर थाली एक नई शुरुआत है।'],
  'games.thaliCheck': ['Check my thali', 'থালি দেখো', 'थाली देखें'],
  'games.thaliReset': ['Clear plate', 'থালি খালি করো', 'थाली खाली करें'],
  'games.thaliCovered': ['On your plate', 'তোমার থালিতে', 'आपकी थाली में'],
  'games.thaliMissing': ['Can add', 'যোগ করতে পারো', 'जोड़ सकते हैं'],
  'games.thaliHint': ['Pick foods from each group. There is no wrong plate.', 'প্রতিটি দল থেকে খাবার নাও। ভুল থালি নেই।', 'हर समूह से खाना चुनें। कोई थाली गलत नहीं है।'],
  'games.thaliGrain': ['Grain', 'শস্য', 'अनाज'],
  'games.thaliProtein': ['Protein', 'প্রোটিন', 'प्रोटीन'],
  'games.thaliVeg': ['Vegetable', 'সবজি', 'सब्ज़ी'],
  'games.thaliFruit': ['Fruit', 'ফল', 'फल'],
  'tools.exportFhir': ['Download FHIR R4 file', 'FHIR R4 ফাইল ডাউনলোড করুন', 'FHIR R4 फ़ाइल डाउनलोड करें'],
};

const langs = ['en', 'bn', 'hi'];
for (let i = 0; i < langs.length; i += 1) {
  const lang = langs[i];
  const path = join(root, 'src', 'i18n', 'locales', `${lang}.json`);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  for (const [key, values] of Object.entries(keys)) data[key] = values[i];
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log('updated', lang, Object.keys(data).length);
}

const metaPath = join(root, 'content', 'health-text.json');
const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
const reviewed = { needs_review: true, reviewed_by: null, reviewed_on: null };
let added = 0;
for (const key of Object.keys(keys)) {
  if (meta.strings[key]) continue;
  const surface = key.split('.')[0];
  if (['games', 'tools'].includes(surface)) {
    meta.strings[key] = { surface, en: { ...reviewed }, bn: { ...reviewed }, hi: { ...reviewed } };
    added += 1;
  }
}
meta.updated_on = '2026-12-22';
writeFileSync(metaPath, JSON.stringify(meta, null, 2).replace(/\n/g, '\r\n'), 'utf8');
console.log('health-text strings', Object.keys(meta.strings).length, 'added', added);
