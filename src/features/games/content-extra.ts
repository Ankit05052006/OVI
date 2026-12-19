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
