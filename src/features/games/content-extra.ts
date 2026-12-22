import type { QuizQuestion } from './content';

export const WORD_QUESTIONS: ReadonlyArray<QuizQuestion> = [
  {
    id: 'w-iron',
    question: { en: 'Which food is richest in iron?', bn: 'কোন খাবারে সবচেয়ে বেশি আয়রন?', hi: 'किस खाने में सबसे ज़्यादा आयरन है?' },
    options: [
      { en: 'Jaggery and sesame', bn: 'গুড় ও তিল', hi: 'गुड़ और तिल' },
      { en: 'White rice', bn: 'সাদা ভাত', hi: 'सफ़ेद चावल' },
      { en: 'Potato', bn: 'আলু', hi: 'आलू' },
    ],
    answer: 0,
    why: {
      en: 'Jaggery and sesame are simple, cheap iron foods.',
      bn: 'গুড় ও তিল সহজ ও সস্তা আয়রনের খাবার।',
      hi: 'गुड़ और तिल आसान और सस्ते आयरन भोजन हैं।',
    },
  },
  {
    id: 'w-calcium',
    question: { en: 'Which one gives calcium for bones?', bn: 'কোনটি হাড়ের জন্য ক্যালসিয়াম দেয়?', hi: 'कौन हड्डियों के लिए कैल्शियम देता है?' },
    options: [
      { en: 'Curd and milk', bn: 'দই ও দুধ', hi: 'दही और दूध' },
      { en: 'Tea', bn: 'চা', hi: 'चाय' },
      { en: 'Sugar', bn: 'চিনি', hi: 'चीनी' },
    ],
    answer: 0,
    why: {
      en: 'Curd and milk are good calcium foods.',
      bn: 'দই ও দুধ ভালো ক্যালসিয়ামের খাবার।',
      hi: 'दही और दूध अच्छे कैल्शियम भोजन हैं।',
    },
  },
  {
    id: 'w-water',
    question: { en: 'How many glasses of water is a common daily goal?', bn: 'দিনে কত গ্লাস জল সাধারণ লক্ষ্য?', hi: 'दिन में कितने ग्लास पानी आम लक्ष्य है?' },
    options: [
      { en: '8 glasses', bn: '৮ গ্লাস', hi: '8 ग्लास' },
      { en: '1 glass', bn: '১ গ্লাস', hi: '1 ग्लास' },
      { en: '20 glasses', bn: '২০ গ্লাস', hi: '20 ग्लास' },
    ],
    answer: 0,
    why: {
      en: 'About 8 glasses suits many women. Drink to thirst in heat.',
      bn: 'প্রায় ৮ গ্লাস অনেকের জন্য ভালো। গরমে তেষ্টা মেটান।',
      hi: 'लगभग 8 ग्लास कई महिलाओं के लिए ठीक है। गर्मी में प्यास के अनुसार पिएँ।',
    },
  },
  {
    id: 'w-period',
    question: { en: 'How often should a pad be changed on a medium day?', bn: 'মাঝারি দিনে প্যাড কত ঘণ্টায় বদলাবেন?', hi: 'सामान्य दिन में पैड कितने घंटे में बदलें?' },
    options: [
      { en: 'Every 4 to 6 hours', bn: 'প্রতি ৪–৬ ঘণ্টায়', hi: 'हर 4–6 घंटे में' },
      { en: 'Once a day', bn: 'দিনে একবার', hi: 'दिन में एक बार' },
      { en: 'Every 12 hours', bn: 'প্রতি ১২ ঘণ্টায়', hi: 'हर 12 घंटे में' },
    ],
    answer: 0,
    why: {
      en: 'Changing often keeps you clean and comfortable.',
      bn: 'প্রায়ই বদলালে পরিষ্কার ও আরাম থাকে।',
      hi: 'बार-बार बदलने से सफ़ाई और आराम रहता है।',
    },
  },
  {
    id: 'w-sleep',
    question: { en: 'Which habit helps sleep most?', bn: 'কোন অভ্যাস ঘুমে সবচেয়ে সাহায্য করে?', hi: 'कौन सी आदत नींद में सबसे ज़्यादा मदद करती है?' },
    options: [
      { en: 'Sleeping and waking at the same time', bn: 'একই সময়ে ঘুমানো ও ওঠা', hi: 'एक ही समय सोना और उठना' },
      { en: 'Phone in bed for an hour', bn: 'বিছানায় ঘণ্টা ধরে ফোন', hi: 'बिस्तर पर घंटा भर फ़ोन' },
      { en: 'Strong coffee at night', bn: 'রাতে কড়া কফি', hi: 'रात में कड़ी कॉफ़ी' },
    ],
    answer: 0,
    why: {
      en: 'A regular sleep time helps the body rest better.',
      bn: 'নিয়মিত ঘুমের সময় শরীরকে ভালো বিশ্রাম দেয়।',
      hi: 'सोने का नियमित समय शरीर को बेहतर आराम देता है।',
    },
  },
];

export const PROVERB_QUESTIONS: ReadonlyArray<QuizQuestion> = [
  {
    id: 'p1',
    question: { en: 'Complete the saying: “Where there is a will, there is a ...?”', bn: 'প্রবাদ পূরণ করুন: “যেখানে ইচ্ছা, সেখানে ...?”', hi: 'कहावत पूरी करें: “जहाँ चाह, वहाँ ...?”' },
    options: [
      { en: 'way', bn: 'উপায়', hi: 'राह' },
      { en: 'rain', bn: 'বৃষ্টি', hi: 'बारिश' },
      { en: 'salt', bn: 'লবণ', hi: 'नमक' },
    ],
    answer: 0,
    why: {
      en: 'A strong wish finds a way.',
      bn: 'প্রবল ইচ্ছা পথ খুঁজে নেয়।',
      hi: 'दृढ़ इच्छा रास्ता खोज लेती है।',
    },
  },
  {
    id: 'p2',
    question: { en: 'Complete: “Slow and steady wins the ...?”', bn: 'পূরণ করুন: “ধীরে ও স্থিরে জেতে ...?”', hi: 'पूरा करें: “धीरे और स्थिर जीतता है ...?”' },
    options: [
      { en: 'race', bn: 'দৌড়', hi: 'दौड़' },
      { en: 'game', bn: 'খেলা', hi: 'खेल' },
      { en: 'bus', bn: 'বাস', hi: 'बस' },
    ],
    answer: 0,
    why: {
      en: 'Small steps done daily reach the goal.',
      bn: 'প্রতিদিনের ছোট পদক্ষেপ লক্ষ্যে পৌঁছায়।',
      hi: 'रोज़ के छोटे कदम लक्ष्य तक पहुँचाते हैं।',
    },
  },
  {
    id: 'p3',
    question: { en: 'Complete: “Health is ...?”', bn: 'পূরণ করুন: “স্বাস্থ্যই ...?”', hi: 'पूरा करें: “सेहत ही ...?”' },
    options: [
      { en: 'wealth', bn: 'সম্পদ', hi: 'धन' },
      { en: 'work', bn: 'কাজ', hi: 'काम' },
      { en: 'sleep', bn: 'ঘুম', hi: 'नींद' },
    ],
    answer: 0,
    why: {
      en: 'Good health helps everything else.',
      bn: 'ভালো স্বাস্থ্য বাকি সব কাজে সাহায্য করে।',
      hi: 'अच्छी सेहत बाकी सब कामों में मदद करती है।',
    },
  },
  {
    id: 'p4',
    question: { en: 'Complete: “An apple a day keeps the ... away.”', bn: 'পূরণ করুন: “দিনে একটি আপেল ... দূরে রাখে।”', hi: 'पूरा करें: “रोज़ एक सेब ... दूर रखता है।”' },
    options: [
      { en: 'doctor', bn: 'ডাক্তার', hi: 'डॉक्टर' },
      { en: 'postman', bn: 'ডাকপিয়ন', hi: 'डाकिया' },
      { en: 'farmer', bn: 'কৃষক', hi: 'किसान' },
    ],
    answer: 0,
    why: {
      en: 'Fruit every day is a simple healthy habit.',
      bn: 'প্রতিদিন ফল খাওয়া সহজ স্বাস্থ্যকর অভ্যাস।',
      hi: 'रोज़ फल खाना आसान सेहतमंद आदत है।',
    },
  },
];

export const WORD_POOLS: Record<string, ReadonlyArray<QuizQuestion>> = {
  'word-play': WORD_QUESTIONS,
  proverb: PROVERB_QUESTIONS,
};

export const SPICE_QUESTIONS: ReadonlyArray<QuizQuestion> = [
  {
    id: 's-turmeric',
    question: { en: 'Which spice gives curry its bright yellow colour?', bn: 'কোন মশলা তরকারিকে উজ্জ্বল হলুদ রং দেয়?', hi: 'कौन सा मसाला सब्ज़ी को चमकीला पीला रंग देता है?' },
    options: [
      { en: 'Turmeric (haldi)', bn: 'হলুদ', hi: 'हल्दी' },
      { en: 'Cumin (jeera)', bn: 'জিরে', hi: 'जीरा' },
      { en: 'Clove (laung)', bn: 'লবঙ্গ', hi: 'लौंग' },
    ],
    answer: 0,
    why: {
      en: 'Turmeric, or haldi, is the yellow spice in almost every Indian kitchen.',
      bn: 'হলুদ প্রায় প্রতিটি ভারতীয় রান্নাঘরের হলুদ মশলা।',
      hi: 'हल्दी लगभग हर भारतीय रसोई का पीला मसाला है।',
    },
  },
  {
    id: 's-cumin',
    question: { en: 'Which small seeds are roasted for dal tadka?', bn: 'ডালের তড়কায় কোন ছোট দানা ভাজা হয়?', hi: 'दाल के तड़के में कौन से छोटे दाने भुने जाते हैं?' },
    options: [
      { en: 'Cumin (jeera)', bn: 'জিরে', hi: 'जीरा' },
      { en: 'Cardamom (elaichi)', bn: 'এলাচ', hi: 'इलायची' },
      { en: 'Cinnamon (dalchini)', bn: 'দারচিনি', hi: 'दालचीनी' },
    ],
    answer: 0,
    why: {
      en: 'Cumin seeds sizzle in hot ghee or oil and smell warm and nutty.',
      bn: 'জিরে গরম ঘি বা তেলে ফুটে ওঠে এবং উষ্ণ সুগন্ধ দেয়।',
      hi: 'जीरा गरम घी या तेल में चटकता है और गरम सुगंध देता है।',
    },
  },
  {
    id: 's-cardamom',
    question: { en: 'Which green pods make kheer and chai smell sweet?', bn: 'কোন সবুজ ফল কheer ও চায়ে মিষ্টি সুগন্ধ দেয়?'.replace('kheer', 'ক্ষীর'), hi: 'कौन सी हरी फली खीर और चाय में मीठी महक देती है?' },
    options: [
      { en: 'Cardamom (elaichi)', bn: 'এলাচ', hi: 'इलायची' },
      { en: 'Black pepper (kali mirch)', bn: 'গোলমরিচ', hi: 'काली मिर्च' },
      { en: 'Mustard seeds (rai)', bn: 'রাই', hi: 'राई' },
    ],
    answer: 0,
    why: {
      en: 'Elaichi pods are opened and crushed for sweets and milk drinks.',
      bn: 'মিষ্টি ও দুধের পানীয়ে এলাচ ভেঙে ব্যবহার করা হয়।',
      hi: 'मिठाई और दूध के पेय में इलायची तोड़कर डाली जाती है।',
    },
  },
  {
    id: 's-clove',
    question: { en: 'Which dried flower buds go into garam masala?', bn: 'গরম মসলায় কোন শুকনো ফুলের কুঁড়ি থাকে?', hi: 'गरम मसाले में कौन सी सूखी फूल-कली होती है?' },
    options: [
      { en: 'Clove (laung)', bn: 'লবঙ্গ', hi: 'लौंग' },
      { en: 'Fenugreek (methi)', bn: 'মেথি', hi: 'मेथी' },
      { en: 'Turmeric (haldi)', bn: 'হলুদ', hi: 'हल्दी' },
    ],
    answer: 0,
    why: {
      en: 'Cloves are dried flower buds with a strong, warm taste.',
      bn: 'লবঙ্গ শুকনো ফুলের কুঁড়ি, স্বাদে গরম ও তীব্র।',
      hi: 'लौंग सूखी फूल-कली है, स्वाद में गरम और तेज़।',
    },
  },
  {
    id: 's-cinnamon',
    question: { en: 'Which rolled bark is used in sweet and spicy dishes?', bn: 'কোন গড়ানো ছাল মিষ্টি ও ঝাল খাবারে ব্যবহার হয়?', hi: 'कौन सी लिपटी छाल मीठे और मसालेदार भोजन में उपयोग होती है?' },
    options: [
      { en: 'Cinnamon (dalchini)', bn: 'দারচিনি', hi: 'दालचीनी' },
      { en: 'Mustard seeds (rai)', bn: 'রাই', hi: 'राई' },
      { en: 'Asafoetida (hing)', bn: 'হিং', hi: 'हींग' },
    ],
    answer: 0,
    why: {
      en: 'Dalchini is tree bark that curls into sticks when dried.',
      bn: 'দারচিনি গাছের ছাল, শুকালে কাঠির মতো গড়িয়ে যায়।',
      hi: 'दालचीनी पेड़ की छाल है, सूखने पर कड़ी बन जाती है।',
    },
  },
  {
    id: 's-pepper',
    question: { en: 'Which spice is called kali mirch?', bn: 'কোন মশলাকে কালো মরিচ বলা হয়?', hi: 'किस मसाले को काली मिर्च कहते हैं?' },
    options: [
      { en: 'Black pepper (kali mirch)', bn: 'গোলমরিচ', hi: 'काली मिर्च' },
      { en: 'Cumin (jeera)', bn: 'জিরে', hi: 'जीरा' },
      { en: 'Turmeric (haldi)', bn: 'হলুদ', hi: 'हल्दी' },
    ],
    answer: 0,
    why: {
      en: 'Black pepper is a dried berry, used on eggs, soup and warm drinks.',
      bn: 'গোলমরিচ শুকনো ফল, ডিম, স্যুপ ও গরম পানীয়ে ব্যবহার হয়।',
      hi: 'काली मिर्च सूखा फल है, अंडे, सूप और गरम पेय में उपयोग होती है।',
    },
  },
  {
    id: 's-fenugreek',
    question: { en: 'Which tiny seeds taste a little bitter and go in methi dishes?', bn: 'কোন ছোট দানার স্বাদ একটু তেতো ও মেথির রান্নায় থাকে?', hi: 'कौन से छोटे दाने थोड़े कड़वे होते हैं और मेथी के खाने में जाते हैं?' },
    options: [
      { en: 'Fenugreek seeds (methi)', bn: 'মেথি', hi: 'मेथी' },
      { en: 'Sesame seeds (til)', bn: 'তিল', hi: 'तिल' },
      { en: 'Cardamom (elaichi)', bn: 'এলাচ', hi: 'इलायची' },
    ],
    answer: 0,
    why: {
      en: 'Methi seeds are small and bitter; soaking them softens the taste.',
      bn: 'মেথি ছোট ও তেতো; ভিজিয়ে রাখলে স্বাদ নরম হয়।',
      hi: 'मेथी छोटी और कड़वी है; भिगोने से स्वाद हल्का होता है।',
    },
  },
  {
    id: 's-mustard',
    question: { en: 'Which tiny round seeds are fried in hot oil to temper a dish?', bn: 'কোন ছোট গোল দানা গরম তেলে ফোড়ন দিতে ভাজা হয়?', hi: 'कौन से छोटे गोल दाने गरम तेल में तड़के के लिए भुने जाते हैं?' },
    options: [
      { en: 'Mustard seeds (rai)', bn: 'রাই', hi: 'राई' },
      { en: 'Clove (laung)', bn: 'লবঙ্গ', hi: 'लौंग' },
      { en: 'Cinnamon (dalchini)', bn: 'দারচিনি', hi: 'दालचीनी' },
    ],
    answer: 0,
    why: {
      en: 'Rai seeds pop in hot oil and give a nutty taste to the dish.',
      bn: 'রাই গরম তেলে ফাটে ও খাবারে বাদামি স্বাদ দেয়।',
      hi: 'राई गरम तेल में चटकती है और खाने को स्वाद देती है।',
    },
  },
];

WORD_POOLS['name-spice'] = SPICE_QUESTIONS;

export type ThaliItem = {
  id: string;
  group: 'grain' | 'protein' | 'veg' | 'fruit';
  icon: string;
  label: { en: string; bn: string; hi: string };
};

export const THALI_ITEMS: ReadonlyArray<ThaliItem> = [
  { id: 'rice', group: 'grain', icon: '🍚', label: { en: 'Rice', bn: 'ভাত', hi: 'चावल' } },
  { id: 'roti', group: 'grain', icon: '🫓', label: { en: 'Roti', bn: 'রুটি', hi: 'रोटी' } },
  { id: 'poha', group: 'grain', icon: '🥣', label: { en: 'Poha', bn: 'পোহা', hi: 'पोहा' } },
  { id: 'dal', group: 'protein', icon: '🥘', label: { en: 'Dal', bn: 'ডাল', hi: 'दाल' } },
  { id: 'curd', group: 'protein', icon: '🥛', label: { en: 'Curd', bn: 'দই', hi: 'दही' } },
  { id: 'egg', group: 'protein', icon: '🥚', label: { en: 'Egg', bn: 'ডিম', hi: 'अंडा' } },
  { id: 'greens', group: 'veg', icon: '🥬', label: { en: 'Greens', bn: 'শাক', hi: 'साग' } },
  { id: 'tomato', group: 'veg', icon: '🍅', label: { en: 'Tomato', bn: 'টমেটো', hi: 'टमाटर' } },
  { id: 'carrot', group: 'veg', icon: '🥕', label: { en: 'Carrot', bn: 'গাজর', hi: 'गाजर' } },
  { id: 'banana', group: 'fruit', icon: '🍌', label: { en: 'Banana', bn: 'কলা', hi: 'केला' } },
  { id: 'papaya', group: 'fruit', icon: '🍈', label: { en: 'Papaya', bn: 'পেঁপে', hi: 'पपीता' } },
  { id: 'lemon', group: 'fruit', icon: '🍋', label: { en: 'Lemon', bn: 'লেবু', hi: 'नींबू' } },
];
