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
  {
    id: 'w-protein',
    question: { en: 'Which food helps build strong muscles?', bn: 'কোন খাবার পেশি মজবুত করতে সাহায্য করে?', hi: 'कौन सा खाना मांसपेशियाँ मज़बूत बनाने में मदद करता है?' },
    options: [
      { en: 'Dal and eggs', bn: 'ডাল ও ডিম', hi: 'दाल और अंडे' },
      { en: 'Sugar', bn: 'চিনি', hi: 'चीनी' },
      { en: 'Only tea', bn: 'শুধু চা', hi: 'सिर्फ़ चाय' },
    ],
    answer: 0,
    why: {
      en: 'Protein foods like dal, eggs and curd help muscles.',
      bn: 'ডাল, ডিম ও দইয়ের মতো প্রোটিন খাবার পেশিতে সাহায্য করে।',
      hi: 'दाल, अंडे और दही जैसे प्रोटीन खाने मांसपेशियों में मदद करते हैं।',
    },
  },
  {
    id: 'w-vitd',
    question: { en: 'Which thing helps your body make vitamin D?', bn: 'কোনটি শরীরকে ভিটামিন ডি তৈরি করতে সাহায্য করে?', hi: 'कौन सी चीज़ शरीर को विटामिन डी बनाने में मदद करती है?' },
    options: [
      { en: 'Morning sunlight', bn: 'সকালের রোদ', hi: 'सुबह की धूप' },
      { en: 'Sleeping late', bn: 'দেরিতে ঘুমানো', hi: 'देर तक सोना' },
      { en: 'Strong tea', bn: 'কড়া চা', hi: 'कड़ी चाय' },
    ],
    answer: 0,
    why: {
      en: 'Sunlight on the skin helps the body make vitamin D.',
      bn: 'ত্বকে রোদ লাগলে শরীর ভিটামিন ডি তৈরি করে।',
      hi: 'त्वचा पर धूप लगने से शरीर विटामिन डी बनाता है।',
    },
  },
  {
    id: 'w-plate',
    question: { en: 'What should fill about half of your lunch plate?', bn: 'দুপুরের প্লেটের প্রায় অর্ধেক কী থাকা উচিত?', hi: 'दोपहर की थाली का लगभग आधा हिस्सा किससे भरा होना चाहिए?' },
    options: [
      { en: 'Vegetables and fruit', bn: 'সবজি ও ফল', hi: 'सब्ज़ियाँ और फल' },
      { en: 'Fried snacks', bn: 'ভাজাভুজি', hi: 'तले हुए स्नैक्स' },
      { en: 'Sugar', bn: 'চিনি', hi: 'चीनी' },
    ],
    answer: 0,
    why: {
      en: 'Half a plate of vegetables and fruit is a simple balanced meal.',
      bn: 'আধ প্লেট সবজি ও ফল সহজ সুষম খাবারের নিয়ম।',
      hi: 'आधी थाली सब्ज़ियाँ और फल सरल संतुलित भोजन है।',
    },
  },
  {
    id: 'w-breakfast',
    question: { en: 'Which is a good breakfast to start the day?', bn: 'দিন শুরুর জন্য কোন নাশতা ভালো?', hi: 'दिन की शुरुआत के लिए कौन सा नाश्ता अच्छा है?' },
    options: [
      { en: 'Poha with vegetables', bn: 'সবজি মেশানো পোহা', hi: 'सब्ज़ी वाला पोहा' },
      { en: 'Only sweets', bn: 'শুধু মিষ্টি', hi: 'सिर्फ़ मिठाई' },
      { en: 'Only tea', bn: 'শুধু চা', hi: 'सिर्फ़ चाय' },
    ],
    answer: 0,
    why: {
      en: 'Poha with vegetables gives energy and some iron.',
      bn: 'সবজিসহ পোহা শক্তি ও কিছু আয়রন দেয়।',
      hi: 'सब्ज़ी वाला पोहा ऊर्जा और कुछ आयरन देता है।',
    },
  },
  {
    id: 'w-sugar',
    question: { en: 'Which drink usually has the most added sugar?', bn: 'কোন পানীয়ে সাধারণত সবচেয়ে বেশি বাড়তি চিনি থাকে?', hi: 'किस पेय में आम तौर पर सबसे ज़्यादा अतिरिक्त चीनी होती है?' },
    options: [
      { en: 'Cold drink', bn: 'ঠান্ডা পানীয়', hi: 'कोल्ड ड्रिंक' },
      { en: 'Plain water', bn: 'সাধারণ জল', hi: 'सादा पानी' },
      { en: 'Buttermilk', bn: 'ঘোল', hi: 'छाछ' },
    ],
    answer: 0,
    why: {
      en: 'Cold drinks carry a lot of sugar. Water and buttermilk are kinder choices.',
      bn: 'ঠান্ডা পানীয়ে অনেক চিনি থাকে। জল ও ঘোল ভালো পছন্দ।',
      hi: 'कोल्ड ड्रिंक में बहुत चीनी होती है। पानी और छाछ बेहतर विकल्प हैं।',
    },
  },
  {
    id: 'w-handwash',
    question: { en: 'What is the best way to clean your hands?', bn: 'হাত পরিষ্কার করার সবচেয়ে ভালো উপায় কী?', hi: 'हाथ साफ़ करने का सबसे अच्छा तरीका क्या है?' },
    options: [
      { en: 'Soap and running water', bn: 'সাবান ও বয়ে যাওয়া জল', hi: 'साबुन और बहता पानी' },
      { en: 'Water only', bn: 'শুধু জল', hi: 'सिर्फ़ पानी' },
      { en: 'A dry cloth', bn: 'শুকনো কাপড়', hi: 'सूखा कपड़ा' },
    ],
    answer: 0,
    why: {
      en: 'Soap and running water for about 20 seconds wash away germs.',
      bn: 'প্রায় ২০ সেকেন্ড সাবান ও বয়ে যাওয়া জলে হাত ধুলে জীবাণু সরে যায়।',
      hi: 'लगभग 20 सेकंड साबुन और बहते पानी से हाथ धोने पर कीटाणु हट जाते हैं।',
    },
  },
  {
    id: 'w-calm',
    question: { en: 'What is a gentle way to calm your mind before sleep?', bn: 'ঘুমের আগে মন শান্ত করার সহজ উপায় কী?', hi: 'सोने से पहले मन शांत करने का आसान तरीका क्या है?' },
    options: [
      { en: 'Slow breathing', bn: 'ধীরে শ্বাস নেওয়া', hi: 'धीरे-धीरे साँस लेना' },
      { en: 'Strong coffee', bn: 'কড়া কফি', hi: 'कड़ी कॉफ़ी' },
      { en: 'Loud videos', bn: 'জোরে ভিডিও', hi: 'तेज़ आवाज़ में वीडियो' },
    ],
    answer: 0,
    why: {
      en: 'Slow breaths tell the body it is safe to rest.',
      bn: 'ধীর শ্বাস শরীরকে বিশ্রামের সংকেত দেয়।',
      hi: 'धीमी साँसें शरीर को आराम का संकेत देती हैं।',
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
  {
    id: 'p5',
    question: { en: 'Complete the saying: “Early to bed and early to rise makes a person healthy, wealthy and ...?”', bn: 'প্রবাদ পূরণ করুন: “আগে ঘুমানো ও আগে ওঠা মানুষকে করে সুস্থ, ধনী ও ...?”', hi: 'कहावत पूरी करें: “जल्दी सोना और जल्दी उठना मनुष्य को स्वस्थ, धनवान और ... बनाता है?”' },
    options: [
      { en: 'wise', bn: 'জ্ঞানী', hi: 'बुद्धिमान' },
      { en: 'late', bn: 'দেরি', hi: 'देर' },
      { en: 'sad', bn: 'দুঃখী', hi: 'उदास' },
    ],
    answer: 0,
    why: {
      en: 'A regular sleep and wake time helps the body and mind.',
      bn: 'নিয়মিত ঘুম ও ওঠার সময় শরীর ও মনকে সাহায্য করে।',
      hi: 'सोने और उठने का नियमित समय शरीर और मन की मदद करता है।',
    },
  },
  {
    id: 'p6',
    question: { en: 'Complete the saying: “Laughter is the best ...?”', bn: 'প্রবাদ পূরণ করুন: “হাসিই সেরা ...?”', hi: 'कहावत पूरी करें: “हँसी सबसे अच्छी ... है?”' },
    options: [
      { en: 'medicine', bn: 'ওষুধ', hi: 'दवा' },
      { en: 'noise', bn: 'শব্দ', hi: 'शोर' },
      { en: 'work', bn: 'কাজ', hi: 'काम' },
    ],
    answer: 0,
    why: {
      en: 'A good laugh can lighten a hard day.',
      bn: 'ভালো হাসি কঠিন দিনকে হালকা করে।',
      hi: 'अच्छी हँसी कठिन दिन को हल्का कर सकती है।',
    },
  },
  {
    id: 'p7',
    question: { en: 'Complete the saying: “A friend in need is a friend ...?”', bn: 'প্রবাদ পূরণ করুন: “বিপদে যে পাশে থাকে, সে-ই ...?”', hi: 'कहावत पूरी करें: “मुश्किल में जो साथ दे, वही ...?”' },
    options: [
      { en: 'indeed', bn: 'প্রকৃত বন্ধু', hi: 'सच्चा मित्र' },
      { en: 'in name', bn: 'নামের বন্ধু', hi: 'नाम का मित्र' },
      { en: 'far away', bn: 'দূরে', hi: 'दूर' },
    ],
    answer: 0,
    why: {
      en: 'A friend who helps in hard times is a true friend.',
      bn: 'কঠিন সময়ে যে সাহায্য করে সে-ই সত্যিকারের বন্ধু।',
      hi: 'मुश्किल समय में जो मदद करे वही सच्चा मित्र है।',
    },
  },
  {
    id: 'p8',
    question: { en: 'Complete the saying: “Practice makes a person ...?”', bn: 'প্রবাদ পূরণ করুন: “অভ্যাসই মানুষকে করে ...?”', hi: 'कहावत पूरी करें: “अभ्यास ही मनुष्य को ... बनाता है?”' },
    options: [
      { en: 'perfect', bn: 'নিখুঁত', hi: 'निपुण' },
      { en: 'tired', bn: 'ক্লান্ত', hi: 'थका हुआ' },
      { en: 'lucky', bn: 'ভাগ্যবান', hi: 'भाग्यशाली' },
    ],
    answer: 0,
    why: {
      en: 'Doing something a little every day makes it easier.',
      bn: 'রোজ একটু করলে কাজ সহজ হয়।',
      hi: 'रोज़ थोड़ा करने से काम आसान होता है।',
    },
  },
  {
    id: 'p9',
    question: { en: 'Complete the saying: “Little drops of water make a mighty ...?”', bn: 'প্রবাদ পূরণ করুন: “ফোঁটায় ফোঁটায় জল মিলে হয় ...?”', hi: 'कहावत पूरी करें: “बूँद-बूँद से बनता है ...?”' },
    options: [
      { en: 'ocean', bn: 'সাগর', hi: 'सागर' },
      { en: 'glass', bn: 'গ্লাস', hi: 'गिलास' },
      { en: 'cloud', bn: 'মেঘ', hi: 'बादल' },
    ],
    answer: 0,
    why: {
      en: 'Small steps every day add up to big results.',
      bn: 'প্রতিদিনের ছোট পদক্ষেপ বড় ফল দেয়।',
      hi: 'रोज़ के छोटे कदम बड़ा परिणाम देते हैं।',
    },
  },
  {
    id: 'p10',
    question: { en: 'Complete the saying: “As you sow, so shall you ...?”', bn: 'প্রবাদ পূরণ করুন: “যেমন বপন, তেমন ...?”', hi: 'कहावत पूरी करें: “जैसा बोओगे, वैसा ...?”' },
    options: [
      { en: 'reap', bn: 'ফসল তোলা', hi: 'फसल काटना' },
      { en: 'sleep', bn: 'ঘুমানো', hi: 'सोना' },
      { en: 'buy', bn: 'কেনা', hi: 'खरीदना' },
    ],
    answer: 0,
    why: {
      en: 'What you do today shapes what comes later.',
      bn: 'আজ যা করবেন তা পরের ফল ঠিক করে।',
      hi: 'आज जो करेंगे वही आगे का फल तय करेगा।',
    },
  },
  {
    id: 'p11',
    question: { en: 'Complete the saying: “Do not put off till tomorrow what you can do ...?”', bn: 'প্রবাদ পূরণ করুন: “যা তুমি ... করতে পারো, তা কালকের জন্য রেখো না।”', hi: 'कहावत पूरी करें: “जो तुम ... कर सकते हो, उसे कल पर मत टालो।”' },
    options: [
      { en: 'today', bn: 'আজই', hi: 'आज ही' },
      { en: 'at night', bn: 'রাতে', hi: 'रात में' },
      { en: 'with help', bn: 'সাহায্যে', hi: 'मदद से' },
    ],
    answer: 0,
    why: {
      en: 'Doing a small task now stops it from growing.',
      bn: 'ছোট কাজ এখনই করলে তা বড় হয় না।',
      hi: 'छोटा काम अभी कर लेने से वह बड़ा नहीं होता।',
    },
  },
  {
    id: 'p12',
    question: { en: 'Complete the saying: “Honesty is the best ...?”', bn: 'প্রবাদ পূরণ করুন: “সততাই শ্রেষ্ঠ ...?”', hi: 'कहावत पूरी करें: “ईमानदारी सबसे अच्छी ... है?”' },
    options: [
      { en: 'policy', bn: 'নীতি', hi: 'नीति' },
      { en: 'price', bn: 'দাম', hi: 'कीमत' },
      { en: 'story', bn: 'গল্প', hi: 'कहानी' },
    ],
    answer: 0,
    why: {
      en: 'Telling the truth builds trust.',
      bn: 'সত্য বলা বিশ্বাস তৈরি করে।',
      hi: 'सच बोलना भरोसा बनाता है।',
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
  {
    id: 's-sesame',
    question: { en: 'Which tiny flat seeds are used in til chikki and chutney?', bn: 'তিলের মিষ্টি ও চাটনিতে কোন ছোট চ্যাপ্টা দানা ব্যবহার হয়?', hi: 'कौन से छोटे चपटे दाने तिल की चिक्की और चटनी में उपयोग होते हैं?' },
    options: [
      { en: 'Sesame (til)', bn: 'তিল', hi: 'तिल' },
      { en: 'Saffron (kesar)', bn: 'জাফরান', hi: 'केसर' },
      { en: 'Bay leaf (tej patta)', bn: 'তেজপাতা', hi: 'तेजपत्ता' },
    ],
    answer: 0,
    why: {
      en: 'Til seeds have a nutty taste and go in sweets and chutneys.',
      bn: 'তিলের স্বাদ বাদামের মতো, মিষ্টি ও চাটনিতে যায়।',
      hi: 'तिल का स्वाद मेवे जैसा होता है, मिठाई और चटनी में डाला जाता है।',
    },
  },
  {
    id: 's-saffron',
    question: { en: 'Which red-orange strands give biryani a rich colour and smell?', bn: 'কোন লাল-কমলা সুতো বিরিয়ানিকে গাঢ় রং ও সুগন্ধ দেয়?', hi: 'कौन से लाल-नारंगी धागे बिरयानी को गहरा रंग और महक देते हैं?' },
    options: [
      { en: 'Saffron (kesar)', bn: 'জাফরান', hi: 'केसर' },
      { en: 'Cumin (jeera)', bn: 'জিরে', hi: 'जीरा' },
      { en: 'Mustard seeds (rai)', bn: 'রাই', hi: 'राई' },
    ],
    answer: 0,
    why: {
      en: 'Kesar is the dried part of a flower and costs more than most spices.',
      bn: 'জাফরান ফুলের শুকনো অংশ, দাম প্রায় সব মশলার চেয়ে বেশি।',
      hi: 'केसर फूल का सूखा हिस्सा है और अधिकतर मसालों से महंगा है।',
    },
  },
  {
    id: 's-bay',
    question: { en: 'Which dried leaf is added to biryani and pulao for a warm smell?', bn: 'কোন শুকনো পাতা বিরিয়ানি ও পোলাওয়ে উষ্ণ সুগন্ধ দেয়?', hi: 'कौन सी सूखी पत्ती बिरयानी और पुलाव में गरम महक देती है?' },
    options: [
      { en: 'Bay leaf (tej patta)', bn: 'তেজপাতা', hi: 'तेजपत्ता' },
      { en: 'Fenugreek (methi)', bn: 'মেথি', hi: 'मेथी' },
      { en: 'Turmeric (haldi)', bn: 'হলুদ', hi: 'हल्दी' },
    ],
    answer: 0,
    why: {
      en: 'Tej patta is a dried leaf that is fried or simmered in the dish.',
      bn: 'তেজপাতা শুকনো পাতা, রান্নায় ভেজে বা ফুটিয়ে ব্যবহার হয়।',
      hi: 'तेजपत्ता सूखी पत्ती है, खाने में भूनकर या उबालकर डालते हैं।',
    },
  },
  {
    id: 's-hing',
    question: { en: 'Which strong-smelling spice is added to hot oil for dal and sabzi?', bn: 'ডাল ও সবজিতে গরম তেলে কোন তীব্র গন্ধের মশলা দেওয়া হয়?', hi: 'दाल और सब्ज़ी में गरम तेल में कौन सा तेज़ महक वाला मसाला डाला जाता है?' },
    options: [
      { en: 'Asafoetida (hing)', bn: 'হিং', hi: 'हींग' },
      { en: 'Cardamom (elaichi)', bn: 'এলাচ', hi: 'इलायची' },
      { en: 'Cinnamon (dalchini)', bn: 'দারচিনি', hi: 'दालचीनी' },
    ],
    answer: 0,
    why: {
      en: 'A tiny pinch of hing gives a strong smell and taste to hot oil.',
      bn: 'অল্প এক চিমটি হিং গরম তেলে তীব্র সুগন্ধ ও স্বাদ দেয়।',
      hi: 'हींग की एक छोटी चुटकी गरम तेल में तेज़ महक और स्वाद देती है।',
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
