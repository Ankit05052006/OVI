// Community-draft content for helper tools. All entries need local review.

export type L3 = { en: string; bn: string; hi: string };

export type Remedy = {
  id: string;
  name: L3;
  use: L3;
  evidence: 'good' | 'some' | 'weak';
  caution: L3;
};

export const REMEDIES: ReadonlyArray<Remedy> = [
  {
    id: 'heating-pad',
    name: { en: 'Warm compress', bn: 'গরম সেঁক', hi: 'गर्म सेंक' },
    use: { en: 'Eases period cramps for many women.', bn: 'অনেকের পিরিয়ডের ব্যথা কমায়।', hi: 'कई महिलाओं के पीरियड दर्द में आराम देता है।' },
    evidence: 'good',
    caution: { en: 'Wrap in cloth. Do not sleep on it. Avoid on numb skin.', bn: 'কাপড়ে মুড়ে নিন। ঘুমানোর সময় ব্যবহার করবেন না।', hi: 'कपड़े में लपेटें। सोते समय न रखें।' },
  },
  {
    id: 'ginger-tea',
    name: { en: 'Ginger tea', bn: 'আদা চা', hi: 'अदरक की चाय' },
    use: { en: 'May ease nausea and gas.', bn: 'বমিভাব ও গ্যাসে আরাম দিতে পারে।', hi: 'उल्टी जैसा मन और गैस में आराम दे सकती है।' },
    evidence: 'some',
    caution: { en: 'Small cup. More ginger is not better.', bn: 'অল্প এক কাপ। বেশি আদা ভালো নয়।', hi: 'छोटा कप। ज़्यादा अदरक अच्छा नहीं।' },
  },
  {
    id: 'methi-water',
    name: { en: 'Fenugreek water', bn: 'মেথির জল', hi: 'मेथी का पानी' },
    use: { en: 'Sometimes used for sugar control in PCOS.', bn: 'পিসিওএস-এ সুগার নিয়ন্ত্রণে কখনও ব্যবহার হয়।', hi: 'PCOS में शुगर के लिए कभी-कभी उपयोग होता है।' },
    evidence: 'weak',
    caution: { en: 'Not a medicine. Ask a doctor if you take sugar tablets.', bn: 'ওষুধ নয়। সুগারের ট্যাবলেট নিলে ডাক্তারকে জিজ্ঞাসা করুন।', hi: 'दवा नहीं है। शुगर की गोली लेते हों तो डॉक्टर से पूछें।' },
  },
  {
    id: 'jeera-water',
    name: { en: 'Cumin water', bn: 'জিরে জল', hi: 'जीरे का पानी' },
    use: { en: 'May help bloating.', bn: 'পেট ফাঁপায় সাহায্য করতে পারে।', hi: 'पेट फूलने में मदद कर सकता है।' },
    evidence: 'weak',
    caution: { en: 'Stop if it causes burning.', bn: 'জ্বালা হলে বন্ধ করুন।', hi: 'जलन हो तो बंद करें।' },
  },
  {
    id: 'iron-food',
    name: { en: 'Iron-rich food with lemon', bn: 'লেবু দিয়ে আয়রনযুক্ত খাবার', hi: 'नींबू के साथ आयरन भरपूर खाना' },
    use: { en: 'Supports low iron. Food first, tablets as the doctor says.', bn: 'কম আয়রনে সাহায্য করে। আগে খাবার, ট্যাবলেট ডাক্তারের কথা মতো।', hi: 'कम आयरन में मदद करता है। पहले खाना, गोली डॉक्टर के कहने पर।' },
    evidence: 'good',
    caution: { en: 'Tea or coffee with meals lowers iron absorption.', bn: 'খাবারের সাথে চা বা কফি আয়রন শোষণ কমায়।', hi: 'खाने के साथ चाय या कॉफी आयरन सोखना कम करती है।' },
  },
  {
    id: 'tulsi',
    name: { en: 'Tulsi leaves', bn: 'তুলসী পাতা', hi: 'तुलसी के पत्ते' },
    use: { en: 'A comfort drink for cough.', bn: 'কাশিতে আরামের পানীয়।', hi: 'खाँसी में आराम की चाय।' },
    evidence: 'weak',
    caution: { en: 'Not for serious breathlessness. See a doctor.', bn: 'বড় শ্বাসকষ্টে নয়। ডাক্তার দেখান।', hi: 'तेज़ साँस फूलने में नहीं। डॉक्टर को दिखाएँ।' },
  },
];

export const EVIDENCE_LABELS: Record<Remedy['evidence'], L3> = {
  good: { en: 'Often helps', bn: 'প্রায়ই কাজ করে', hi: 'अक्सर मदद करता है' },
  some: { en: 'May help', bn: 'কাজ করতে পারে', hi: 'मदद कर सकता है' },
  weak: { en: 'Little proof', bn: 'কম প্রমাণ', hi: 'कम सबूत' },
};

export type BazaarSeason = {
  id: string;
  months: number[];
  name: L3;
  items: L3;
  tip: L3;
};

export const BAZAAR_SEASONS: ReadonlyArray<BazaarSeason> = [
  {
    id: 'winter',
    months: [12, 1, 2],
    name: { en: 'Winter', bn: 'শীত', hi: 'सर्दी' },
    items: { en: 'Guava, carrot, mustard greens, cabbage, oranges', bn: 'পেয়ারা, গাজর, সরিষা শাক, বাঁধাকপি, কমলা', hi: 'अमरूद, गाजर, सरसों का साग, पत्तागोभी, संतरा' },
    tip: { en: 'Guava and oranges add vitamin C, which helps iron.', bn: 'পেয়ারা ও কমলায় ভিটামিন সি আছে, যা আয়রনে সাহায্য করে।', hi: 'अमरूद और संतरे में विटामिन C है जो आयरन में मदद करता है।' },
  },
  {
    id: 'spring',
    months: [3, 4],
    name: { en: 'Spring', bn: 'বসন্ত', hi: 'वसंत' },
    items: { en: 'Spinach, peas, papaya, lemon, bottle gourd', bn: 'পালং শাক, কড়াইশুঁটি, পেঁপে, লেবু, লাউ', hi: 'पालक, मटर, पपीता, नींबू, लौकी' },
    tip: { en: 'Peas and spinach are cheap protein and iron.', bn: 'কড়াইশুঁটি ও শাক সস্তা প্রোটিন ও আয়রন।', hi: 'मटर और पालक सस्ता प्रोटीन और आयरन हैं।' },
  },
  {
    id: 'summer',
    months: [5, 6],
    name: { en: 'Summer', bn: 'গ্রীষ্ম', hi: 'गर्मी' },
    items: { en: 'Watermelon, cucumber, mango, curd, coconut water', bn: 'তরমুজ, শসা, আম, দই, ডাবের জল', hi: 'तरबूज़, खीरा, आम, दही, नारियल पानी' },
    tip: { en: 'Curd and water help on hot days.', bn: 'গরমে দই ও জল সাহায্য করে।', hi: 'गर्मी में दही और पानी मदद करते हैं।' },
  },
  {
    id: 'monsoon',
    months: [7, 8, 9],
    name: { en: 'Monsoon', bn: 'বর্ষা', hi: 'मानसून' },
    items: { en: 'Bottle gourd, pumpkin, corn, jamun, leafy greens', bn: 'লাউ, কুমড়ো, ভুট্টা, জাম, শাক', hi: 'लौकी, कद्दू, मक्का, जामुन, हरी सब्ज़ी' },
    tip: { en: 'Wash greens well. Prefer cooked food.', bn: 'শাক ভালো করে ধুয়ে নিন। রান্না করা খাবার খান।', hi: 'साग अच्छे से धोएँ। पका खाना खाएँ।' },
  },
  {
    id: 'autumn',
    months: [10, 11],
    name: { en: 'Autumn', bn: 'শরৎ', hi: 'शरद' },
    items: { en: 'Pumpkin, sweet potato, banana, fish, sesame', bn: 'কুমড়ো, মিষ্টি আলু, কলা, মাছ, তিল', hi: 'कद्दू, शकरकंद, केला, मछली, तिल' },
    tip: { en: 'Sesame and small fish add calcium.', bn: 'তিল ও ছোট মাছ ক্যালসিয়াম দেয়।', hi: 'तिल और छोटी मछली कैल्शियम देती हैं।' },
  },
];

export type FoodPrice = { key: string; name: L3; price: number; nutrients: ReadonlyArray<'iron' | 'protein' | 'calcium'> };

export const FOOD_PRICES: ReadonlyArray<FoodPrice> = [
  { key: 'dal', name: { en: 'Dal', bn: 'ডাল', hi: 'दाल' }, price: 30, nutrients: ['protein', 'iron'] },
  { key: 'palak', name: { en: 'Spinach', bn: 'পালং শাক', hi: 'पालक' }, price: 15, nutrients: ['iron', 'calcium'] },
  { key: 'til', name: { en: 'Sesame', bn: 'তিল', hi: 'तिल' }, price: 20, nutrients: ['calcium', 'protein'] },
  { key: 'egg', name: { en: 'Egg', bn: 'ডিম', hi: 'अंडा' }, price: 8, nutrients: ['protein'] },
  { key: 'jaggery', name: { en: 'Jaggery', bn: 'গুড়', hi: 'गुड़' }, price: 12, nutrients: ['iron'] },
  { key: 'milk', name: { en: 'Milk', bn: 'দুধ', hi: 'दूध' }, price: 25, nutrients: ['calcium', 'protein'] },
  { key: 'chana', name: { en: 'Chana', bn: 'ছোলা', hi: 'चना' }, price: 22, nutrients: ['protein', 'iron'] },
];

export type FestivalGuide = { id: string; months: number[]; name: L3; tips: L3[] };

export const FESTIVAL_GUIDES: ReadonlyArray<FestivalGuide> = [
  {
    id: 'karva-chauth',
    months: [10, 11],
    name: { en: 'Karva Chauth', bn: 'করবা চৌথ', hi: 'करवा चौथ' },
    tips: [
      { en: 'Drink water before sunrise if it is safe for you.', bn: 'নিরাপদ হলে সূর্যোদয়ের আগে জল খান।', hi: 'सुरक्षित हो तो सूर्योदय से पहले पानी पिएँ।' },
      { en: 'Pregnant, diabetic or unwell? Do not fast. Eat a small meal.', bn: 'গর্ভবতী, ডায়াবেটিস বা অসুস্থ? রোজা রাখবেন না। অল্প খান।', hi: 'गर्भवती, डायबिटीज़ या बीमार? व्रत न रखें। थोड़ा खाएँ।' },
      { en: 'Break the fast with water, then curd or fruit.', bn: 'জল দিয়ে রোজা ভাঙুন, তারপর দই বা ফল।', hi: 'पानी से व्रत खोलें, फिर दही या फल।' },
    ],
  },
  {
    id: 'navratri',
    months: [9, 10],
    name: { en: 'Navratri', bn: 'নবরাত্রি', hi: 'नवरात्रि' },
    tips: [
      { en: 'Add curd, paneer or chana so you still get protein.', bn: 'দই, পনির বা ছোলা রাখুন যাতে প্রোটিন মেলে।', hi: 'दही, पनीर या चना रखें ताकि प्रोटीन मिले।' },
      { en: 'If you feel dizzy, stop and eat something.', bn: 'মাথা ঘুরলে থামুন ও কিছু খান।', hi: 'चक्कर आए तो रुकें और कुछ खाएँ।' },
      { en: 'Plain water and lemon water through the day.', bn: 'সারাদিন জল ও লেবু জল খান।', hi: 'दिन भर पानी और नींबू पानी पिएँ।' },
    ],
  },
  {
    id: 'ramadan',
    months: [2, 3, 4],
    name: { en: 'Ramadan', bn: 'রমজান', hi: 'रमज़ान' },
    tips: [
      { en: 'Drink water often between iftar and suhoor.', bn: 'ইফতার ও সেহরির মাঝে বারবার জল খান।', hi: 'इफ़्तार और सहरी के बीच बार-बार पानी पिएँ।' },
      { en: 'Start iftar with water and dates, not sweet drinks.', bn: 'ইফতার জল ও খেজুর দিয়ে শুরু করুন, মিষ্টি পানীয় নয়।', hi: 'इफ़्तार पानी और खजूर से शुरू करें, मीठे पेय से नहीं।' },
      { en: 'Pregnant, nursing or unwell? Talk to a doctor first.', bn: 'গর্ভবতী, স্তন্যদায়িনী বা অসুস্থ? আগে ডাক্তারকে জিজ্ঞাসা করুন।', hi: 'गर्भवती, स्तनपान कराती या बीमार? पहले डॉक्टर से पूछें।' },
    ],
  },
];

export type SchemeCard = {
  id: string;
  name: L3;
  forWhom: L3;
  benefit: L3;
  documents: L3;
};

export const SCHEMES: ReadonlyArray<SchemeCard> = [
  {
    id: 'matru-vandana',
    name: { en: 'PM Matru Vandana Yojana', bn: 'পিএম মাতৃত্ব বন্দনা যোজনা', hi: 'पीएम मातृत्व वंदना योजना' },
    forWhom: { en: 'Pregnant women and new mothers, first child.', bn: 'গর্ভবতী ও নতুন মা, প্রথম সন্তান।', hi: 'गर्भवती महिलाएँ और नई माँ, पहला बच्चा।' },
    benefit: { en: 'Small instalments for food and care during pregnancy.', bn: 'গর্ভাবস্থায় খাবার ও যত্নের জন্য কিস্তিতে টাকা।', hi: 'गर्भावस्था में खाने और देखभाल के लिए किश्तों में पैसा।' },
    documents: { en: 'Aadhaar, bank passbook, MCP card, husband’s Aadhaar (if married).', bn: 'আধার, ব্যাংক পাসবই, এমসিপি কার্ড, স্বামীর আধার (বিবাহিত হলে)।', hi: 'आधार, बैंक पासबुक, MCP कार्ड, पति का आधार (विवाहित हों)।' },
  },
  {
    id: 'ayushman',
    name: { en: 'Ayushman Bharat (PM-JAY)', bn: 'আয়ুষ্মান ভারত (পিএম-জে)', hi: 'आयुष्मान भारत (पीएम-जे)' },
    forWhom: { en: 'Eligible low-income families. Ask at the block office.', bn: 'যোগ্য কম আয়ের পরিবার। ব্লক অফিসে জিজ্ঞাসা করুন।', hi: 'पात्र कम आय वाले परिवार। ब्लॉक ऑफ़िस में पूछें।' },
    benefit: { en: 'Help with hospital costs at listed hospitals.', bn: 'তালিকাভুক্ত হাসপাতালে চিকিৎসার খরচে সাহায্য।', hi: 'सूचीबद्ध अस्पतालों में इलाज के ख़र्च में मदद।' },
    documents: { en: 'Aadhaar, ration card, mobile number.', bn: 'আধার, রেশন কার্ড, মোবাইল নম্বর।', hi: 'आधार, राशन कार्ड, मोबाइल नंबर।' },
  },
  {
    id: 'ujjwala',
    name: { en: 'PM Ujjwala Yojana', bn: 'পিএম উজ্জ্বলা যোজনা', hi: 'पीएम उज्ज्वला योजना' },
    forWhom: { en: 'Women in households without a gas connection.', bn: 'গ্যাস সংযোগ নেই এমন পরিবারের মহিলা।', hi: 'बिना गैस कनेक्शन वाले घर की महिलाएँ।' },
    benefit: { en: 'Free LPG connection and first refill as per scheme rules.', bn: 'নিয়ম অনুযায়ী বিনামূল্যে এলপিজি সংযোগ ও প্রথম রিফিল।', hi: 'नियमानुसार मुफ़्त LPG कनेक्शन और पहला रिफ़िल।' },
    documents: { en: 'Aadhaar, ration card, bank passbook, address proof.', bn: 'আধার, রেশন কার্ড, ব্যাংক পাসবই, ঠিকানার প্রমাণ।', hi: 'आधार, राशन कार्ड, बैंक पासबुक, पते का सबूत।' },
  },
  {
    id: 'sukanya',
    name: { en: 'Sukanya Samriddhi Yojana', bn: 'সুকন্যা সমৃদ্ধি যোজনা', hi: 'सुकन्या समृद्धि योजना' },
    forWhom: { en: 'Savings for a girl child under 10.', bn: '১০ বছরের কম মেয়েশিশুর সঞ্চয়।', hi: '10 साल से छोटी बच्ची के लिए बचत।' },
    benefit: { en: 'Small regular deposits grow for her education.', bn: 'নিয়মিত ছোট জমা তার পড়াশোনার জন্য বাড়ে।', hi: 'नियमित छोटी जमा उसकी पढ़ाई के लिए बढ़ती है।' },
    documents: { en: 'Girl’s birth certificate, guardian Aadhaar, address proof.', bn: 'মেয়ের জন্ম শংসাপত্র, অভিভাবকের আধার, ঠিকানার প্রমাণ।', hi: 'बच्ची का जन्म प्रमाणपत्र, अभिभावक का आधार, पते का सबूत।' },
  },
  {
    id: 'janani',
    name: { en: 'Janani Suraksha Yojana', bn: 'জননী সুরক্ষা যোজনা', hi: 'जननी सुरक्षा योजना' },
    forWhom: { en: 'Eligible mothers who give birth in a public hospital.', bn: 'যোগ্য মা যাঁরা সরকারি হাসপাতালে সন্তান জন্ম দেন।', hi: 'पात्र माँ जो सरकारी अस्पताल में बच्चे को जन्म दें।' },
    benefit: { en: 'Cash help after birth, as per state rules.', bn: 'রাজ্যের নিয়ম অনুযায়ী জন্মের পর নগদ সাহায্য।', hi: 'राज्य के नियमानुसार जन्म के बाद नकद मदद।' },
    documents: { en: 'Aadhaar, bank passbook, MCP card, hospital slip.', bn: 'আধার, ব্যাংক পাসবই, এমসিপি কার্ড, হাসপাতালের স্লিপ।', hi: 'आधार, बैंक पासबुक, MCP कार्ड, अस्पताल की पर्ची।' },
  },
];

export const DISCLAIMER_VERIFY: L3 = {
  en: 'Rules change. Check at your local office or panchayat before you apply.',
  bn: 'নিয়ম বদলায়। আবেদনের আগে স্থানীয় অফিস বা পঞ্চায়েতে জেনে নিন।',
  hi: 'नियम बदलते हैं। आवेदन से पहले स्थानीय ऑफ़िस या पंचायत में पूछें।',
};

export type ProductGuide = {
  id: 'pad' | 'cloth' | 'cup' | 'tampon';
  name: L3;
  cost: L3;
  comfort: L3;
  safety: L3;
};

export const PRODUCTS: ReadonlyArray<ProductGuide> = [
  {
    id: 'pad',
    name: { en: 'Disposable pad', bn: 'ডিসপোজেবল প্যাড', hi: 'डिस्पोज़ेबल पैड' },
    cost: { en: '₹5 to ₹15 each', bn: 'প্রতিটি ₹৫ থেকে ₹১৫', hi: 'हर एक ₹5 से ₹15' },
    comfort: { en: 'Easy to start. Change every 4 to 6 hours.', bn: 'শুরু করা সহজ। ৪–৬ ঘণ্টায় বদলান।', hi: 'शुरू करना आसान। हर 4–6 घंटे में बदलें।' },
    safety: { en: 'Wrap and throw in a bin. Do not flush.', bn: 'মুড়ে ডাস্টবিনে ফেলুন। ফ্লাশ করবেন না।', hi: 'लपेटकर कूड़ेदान में फेंकें। फ़्लश न करें।' },
  },
  {
    id: 'cloth',
    name: { en: 'Washable cloth pad', bn: 'ধোওয়া যায় এমন কাপড়ের প্যাড', hi: 'धुलने वाला कपड़े का पैड' },
    cost: { en: '₹40 to ₹120, reuses for 1 to 2 years', bn: '₹৪০ থেকে ₹১২০, ১–২ বছর ব্যবহার', hi: '₹40 से ₹120, 1–2 साल तक' },
    comfort: { en: 'Soft and cheap over time. Soak, wash with soap, dry in sun.', bn: 'নরম ও দীর্ঘদিনে সস্তা। ভিজিয়ে সাবান দিয়ে ধুয়ে রোদে শুকান।', hi: 'नरम और लंबे समय में सस्ता। भिगोएँ, साबुन से धोएँ, धूप में सुखाएँ।' },
    safety: { en: 'Change every 4 hours. Dry fully before use.', bn: '৪ ঘণ্টায় বদলান। ব্যবহারের আগে ভালো করে শুকান।', hi: 'हर 4 घंटे में बदलें। इस्तेमाल से पहले पूरा सुखाएँ।' },
  },
  {
    id: 'cup',
    name: { en: 'Menstrual cup', bn: 'মেনস্ট্রুয়াল কাপ', hi: 'मेन्स्ट्रुअल कप' },
    cost: { en: '₹200 to ₹600, lasts years', bn: '₹২০০ থেকে ₹৬০০, বছরের পর বছর চলে', hi: '₹200 से ₹600, सालों चलता है' },
    comfort: { en: 'Needs practice. Empty and rinse every 8 to 12 hours.', bn: 'অভ্যাস লাগে। ৮–১২ ঘণ্টায় খালি ও ধুয়ে নিন।', hi: 'अभ्यास चाहिए। हर 8–12 घंटे में खाली कर धोएँ।' },
    safety: { en: 'Boil before first use. See a doctor if it hurts.', bn: 'প্রথম ব্যবহারের আগে ফোটান। ব্যথা হলে ডাক্তার দেখান।', hi: 'पहली बार से पहले उबालें। दर्द हो तो डॉक्टर को दिखाएँ।' },
  },
  {
    id: 'tampon',
    name: { en: 'Tampon', bn: 'ট্যাম্পন', hi: 'टैम्पोन' },
    cost: { en: '₹8 to ₹15 each', bn: 'প্রতিটি ₹৮ থেকে ₹১৫', hi: 'हर एक ₹8 से ₹15' },
    comfort: { en: 'Worn inside. Change every 4 to 6 hours.', bn: 'ভিতরে পরতে হয়। ৪–৬ ঘণ্টায় বদলান।', hi: 'अंदर पहना जाता है। 4–6 घंटे में बदलें।' },
    safety: { en: 'Never keep one longer than 8 hours.', bn: '৮ ঘণ্টার বেশি কখনও রাখবেন না।', hi: 'कभी भी 8 घंटे से ज़्यादा न रखें।' },
  },
];

export type Routine = { id: string; name: L3; minutes: number; steps: L3; caution: L3 };

export const ROUTINES: ReadonlyArray<Routine> = [
  {
    id: 'pelvic-floor',
    name: { en: 'Pelvic floor lift', bn: 'পেলভিক ফ্লোর ব্যায়াম', hi: 'पेल्विक फ़्लोर व्यायाम' },
    minutes: 3,
    steps: { en: 'Sit tall. Squeeze the muscles you use to stop urine. Hold for 3 seconds, relax for 3. Do 10 times.', bn: 'সোজা হয়ে বসুন। প্রস্রাব আটকানোর পেশি টানুন। ৩ সেকেন্ড ধরে রাখুন, ৩ সেকেন্ড ছেড়ে দিন। ১০ বার।', hi: 'सीधे बैठें। पेशाब रोकने वाली मांसपेशी सिकोड़ें। 3 सेकंड रोकें, 3 सेकंड छोड़ें। 10 बार।' },
    caution: { en: 'Do not hold your breath. Stop if it hurts.', bn: 'শ্বাস আটকাবেন না। ব্যথা হলে থামুন।', hi: 'साँस न रोकें। दर्द हो तो रुकें।' },
  },
  {
    id: 'desk-neck',
    name: { en: 'Neck and shoulder release', bn: 'ঘাড় ও কাঁধের ব্যায়াম', hi: 'गर्दन और कंधे की राहत' },
    minutes: 2,
    steps: { en: 'Slowly turn your head left and right 5 times. Circle your shoulders back 8 times.', bn: 'ধীরে মাথা বাঁয়ে-ডানে ৫ বার ঘোরান। কাঁধ পেছন দিকে ৮ বার ঘোরান।', hi: 'धीरे सिर बाएँ-दाएँ 5 बार घुमाएँ। कंधे पीछे की ओर 8 बार घुमाएँ।' },
    caution: { en: 'Small, slow moves only. No neck circles.', bn: 'ছোট ও ধীর নড়াচড়া। ঘাড় গোল করে ঘোরাবেন না।', hi: 'छोटी, धीमी हरकतें ही करें। गर्दन गोल न घुमाएँ।' },
  },
  {
    id: 'seated-stretch',
    name: { en: 'Seated easy stretch', bn: 'বসে সহজ স্ট্রেচ', hi: 'बैठकर आसान स्ट्रेच' },
    minutes: 4,
    steps: { en: 'Sit on a firm chair. Lift arms up and breathe in. Reach for your toes slowly. Rise up 5 times.', bn: 'শক্ত চেয়ারে বসুন। হাত উপরে তুলে শ্বাস নিন। ধীরে পায়ের আঙুল ছোঁয়ার চেষ্টা করুন। ৫ বার উঠে দাঁড়ান।', hi: 'मज़बूत कुर्सी पर बैठें। हाथ ऊपर उठाकर साँस लें। धीरे पैर की उँगलियों की ओर झुकें। 5 बार खड़े हों।' },
    caution: { en: 'Use a chair arm if you feel unsteady.', bn: 'অসহজ লাগলে চেয়ারের হাতল ধরে নিন।', hi: 'असहज लगे तो कुर्सी की बाँह पकड़ें।' },
  },
  {
    id: 'posture-bridge',
    name: { en: 'Stand tall and wall press', bn: 'সোজা দাঁড়ানো ও দেয়ালে ঠেলার ব্যায়াম', hi: 'सीधे खड़े होना और दीवार पर धक्का' },
    minutes: 3,
    steps: { en: 'Stand with your back on a wall. Gently press your head and shoulders back. Hold 5 seconds, rest. Do 6 times.', bn: 'পিঠ দেয়ালে রেখে দাঁড়ান। মাথা ও কাঁধ আস্তে দেয়ালে ঠেলুন। ৫ সেকেন্ড ধরে রাখুন। ৬ বার।', hi: 'पीठ दीवार से टिकाकर खड़े हों। सिर और कंधे धीरे दीवार की ओर दबाएँ। 5 सेकंड रोकें। 6 बार।' },
    caution: { en: 'Gentle press only. No pain.', bn: 'শুধু হালকা চাপ। ব্যথা নয়।', hi: 'हल्का दबाव ही। दर्द नहीं।' },
  },
];

export const CRISIS_RESOURCES: ReadonlyArray<{ name: L3; number: string; note: L3 }> = [
  {
    name: { en: 'Emergency (India)', bn: 'জরুরি (ভারত)', hi: 'आपात (भारत)' },
    number: '112',
    note: { en: 'For danger or a medical emergency.', bn: 'বিপদ বা চিকিৎসার জরুরি অবস্থায়।', hi: 'ख़तरे या मेडिकल इमरजेंसी में।' },
  },
  {
    name: { en: 'Women Helpline (India)', bn: 'মহিলা হেল্পলাইন (ভারত)', hi: 'महिला हेल्पलाइन (भारत)' },
    number: '181',
    note: { en: 'For women who need support or safety help.', bn: 'সাহায্য বা নিরাপত্তা দরকার এমন মহিলাদের জন্য।', hi: 'मदद या सुरक्षा चाहने वाली महिलाओं के लिए।' },
  },
  {
    name: { en: 'Tele-MANAS (India)', bn: 'টেলি-মানস (ভারত)', hi: 'टेली-मानस (भारत)' },
    number: '14416',
    note: { en: 'Free mental health support by phone.', bn: 'ফোনে বিনামূল্যে মানসিক স্বাস্থ্য সহায়তা।', hi: 'फ़ोन पर मुफ़्त मानसिक सेहत सहायता।' },
  },
];

export const CRISIS_NOTE: L3 = {
  en: 'Numbers can change. Check locally. If you are in danger, call now.',
  bn: 'নম্বর বদলাতে পারে। স্থানীয়ভাবে যাচাই করুন। বিপদে থাকলে এখনই ফোন করুন।',
  hi: 'नंबर बदल सकते हैं। स्थानीय रूप से जाँचें। ख़तरे में हों तो अभी कॉल करें।',
};
