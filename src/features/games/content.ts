// Original game content. Marked as community draft until a reviewer checks it.

export type Localized = { en: string; bn: string; hi: string };

export type QuizQuestion = {
  id: string;
  question: Localized;
  options: Localized[];
  answer: number;
  why: Localized;
};

export const QUIZ_QUESTIONS: ReadonlyArray<QuizQuestion> = [
  {
    id: 'q-vitamin-c',
    question: {
      en: 'Which drink helps your body take in iron from food?',
      bn: 'কোন পানীয় শরীরকে খাবার থেকে আয়রন নিতে সাহায্য করে?',
      hi: 'कौन सा पेय शरीर को खाने से आयरन लेने में मदद करता है?',
    },
    options: [
      { en: 'Lemon water', bn: 'লেবু জল', hi: 'नींबू पानी' },
      { en: 'Strong tea', bn: 'কড়া চা', hi: 'कड़ी चाय' },
      { en: 'Cold coffee', bn: 'ঠান্ডা কফি', hi: 'ठंडी कॉफ़ी' },
    ],
    answer: 0,
    why: {
      en: 'Vitamin C in lemon helps your body take in iron.',
      bn: 'লেবুর ভিটামিন সি আয়রন শোষণে সাহায্য করে।',
      hi: 'नींबू का विटामिन सी आयरन सोखने में मदद करता है।',
    },
  },
  {
    id: 'q-handwash',
    question: {
      en: 'How long should you wash your hands?',
      bn: 'হাত কতক্ষণ ধুতে হয়?',
      hi: 'हाथ कितनी देर धोने चाहिए?',
    },
    options: [
      { en: 'About 20 seconds', bn: 'প্রায় ২০ সেকেন্ড', hi: 'लगभग 20 सेकंड' },
      { en: '2 seconds', bn: '২ সেকেন্ড', hi: '2 सेकंड' },
      { en: '10 minutes', bn: '১০ মিনিট', hi: '10 मिनट' },
    ],
    answer: 0,
    why: {
      en: 'Soap and water for about 20 seconds clean hands well.',
      bn: 'সাবান ও জল দিয়ে প্রায় ২০ সেকেন্ড হাত ধুলে ভালো পরিষ্কার হয়।',
      hi: 'साबुन-पानी से लगभग 20 सेकंड हाथ धोने से अच्छी सफाई होती है।',
    },
  },
  {
    id: 'q-calcium',
    question: {
      en: 'Which food is a good source of calcium?',
      bn: 'কোন খাবার ক্যালসিয়ামের ভালো উৎস?',
      hi: 'कौन सा खाना कैल्शियम का अच्छा स्रोत है?',
    },
    options: [
      { en: 'Milk and curd', bn: 'দুধ ও দই', hi: 'दूध और दही' },
      { en: 'White rice only', bn: 'শুধু সাদা ভাত', hi: 'सिर्फ़ सफ़ेद चावल' },
      { en: 'Sugar', bn: 'চিনি', hi: 'चीनी' },
    ],
    answer: 0,
    why: {
      en: 'Milk, curd and dark leafy greens help keep bones strong.',
      bn: 'দুধ, দই ও সবুজ শাক হাড় মজবুত রাখে।',
      hi: 'दूध, दही और हरी पत्तेदार सब्ज़ियाँ हड्डियाँ मज़बूत रखती हैं।',
    },
  },
  {
    id: 'q-water',
    question: {
      en: 'How many glasses of water is a common daily goal for adults?',
      bn: 'প্রাপ্তবয়স্কদের জন্য দিনে সাধারণত কত গ্লাস জল ভালো?',
      hi: 'वयस्कों के लिए आम तौर पर रोज़ कितने गिलास पानी अच्छा है?',
    },
    options: [
      { en: '6 to 8 glasses', bn: '৬ থেকে ৮ গ্লাস', hi: '6 से 8 गिलास' },
      { en: 'Half a glass', bn: 'আধ গ্লাস', hi: 'आधा गिलास' },
      { en: '20 glasses', bn: '২০ গ্লাস', hi: '20 गिलास' },
    ],
    answer: 0,
    why: {
      en: 'Most adults feel well with about 6 to 8 glasses, more in hot weather.',
      bn: 'গরমে আরও বেশি, তবে সাধারণত ৬ থেকে ৮ গ্লাস অনেকের জন্য ভালো।',
      hi: 'गर्मी में ज़्यादा, पर आम तौर पर 6 से 8 गिलास कई लोगों के लिए ठीक है।',
    },
  },
  {
    id: 'q-iron',
    question: {
      en: 'Which food is rich in iron?',
      bn: 'কোন খাবারে আয়রন বেশি?',
      hi: 'किस खाने में आयरन ज़्यादा है?',
    },
    options: [
      { en: 'Green leafy vegetables', bn: 'সবুজ শাকসবজি', hi: 'हरी पत्तेदार सब्ज़ियाँ' },
      { en: 'Sugar candy', bn: 'মিঠাই', hi: 'मिठाई' },
      { en: 'Tea only', bn: 'শুধু চা', hi: 'सिर्फ़ चाय' },
    ],
    answer: 0,
    why: {
      en: 'Dark green leaves, beans, dates and eggs help add iron.',
      bn: 'শাক, ডাল, খেজুর ও ডিম আয়রন বাড়াতে সাহায্য করে।',
      hi: 'हरी सब्ज़ियाँ, दालें, खजूर और अंडे आयरन बढ़ाने में मदद करते हैं।',
    },
  },
  {
    id: 'q-sleep',
    question: {
      en: 'About how much sleep do most adults need?',
      bn: 'বেশিরভাগ প্রাপ্তবয়স্কের কত ঘুম দরকার?',
      hi: 'ज़्यादातर वयस्कों को कितनी नींद चाहिए?',
    },
    options: [
      { en: '7 to 8 hours', bn: '৭ থেকে ৮ ঘণ্টা', hi: '7 से 8 घंटे' },
      { en: '2 hours', bn: '২ ঘণ্টা', hi: '2 घंटे' },
      { en: '14 hours', bn: '১৪ ঘণ্টা', hi: '14 घंटे' },
    ],
    answer: 0,
    why: {
      en: 'Most adults feel best with about 7 to 8 hours of sleep.',
      bn: 'বেশিরভাগ প্রাপ্তবয়স্কের ৭ থেকে ৮ ঘণ্টা ঘুমে ভালো লাগে।',
      hi: 'ज़्यादातर वयस्कों को 7 से 8 घंटे की नींद से बेहतर लगता है।',
    },
  },
  {
    id: 'q-break',
    question: {
      en: 'What is a gentle way to rest your body during long desk work?',
      bn: 'অনেকক্ষণ বসে কাজের মাঝে শরীরকে বিশ্রামের সহজ উপায় কী?',
      hi: 'लंबे समय तक बैठकर काम करते हुए आराम का आसान तरीका क्या है?',
    },
    options: [
      { en: 'Stand up and stretch for a minute', bn: 'উঠে এক মিনিট স্ট্রেচ করুন', hi: 'उठकर एक मिनट स्ट्रेच करें' },
      { en: 'Skip water all day', bn: 'সারাদিন জল খাবেন না', hi: 'पूरे दिन पानी न पिएँ' },
      { en: 'Work through every break', bn: 'সব বিরতিতেও কাজ করুন', hi: 'हर ब्रेक में काम करें' },
    ],
    answer: 0,
    why: {
      en: 'Short breaks for movement help your eyes, neck and back.',
      bn: 'ছোট বিরতি চোখ, ঘাড় ও পিঠকে সাহায্য করে।',
      hi: 'छोटे ब्रेक आँखों, गर्दन और पीठ को राहत देते हैं।',
    },
  },
  {
    id: 'q-pad',
    question: {
      en: 'How often should a pad or tampon be changed on period days?',
      bn: 'মাসিকের দিনে প্যাড বা ট্যাম্পন কতক্ষণ পর বদলানো উচিত?',
      hi: 'पीरियड के दिनों में पैड या टैम्पोन कितनी देर में बदलना चाहिए?',
    },
    options: [
      { en: 'Every 4 to 6 hours', bn: 'প্রতি ৪ থেকে ৬ ঘণ্টায়', hi: 'हर 4 से 6 घंटे में' },
      { en: 'Once a week', bn: 'সপ্তাহে একবার', hi: 'हफ़्ते में एक बार' },
      { en: 'Never', bn: 'কখনো না', hi: 'कभी नहीं' },
    ],
    answer: 0,
    why: {
      en: 'Changing every 4 to 6 hours helps you stay clean and comfortable.',
      bn: 'প্রতি ৪ থেকে ৬ ঘণ্টায় বদলালে পরিষ্কার ও আরাম থাকে।',
      hi: 'हर 4 से 6 घंटे में बदलने से सफ़ाई और आराम रहता है।',
    },
  },
  {
    id: 'q-tobacco',
    question: {
      en: 'Which habit is most harmful to your lungs?',
      bn: 'কোন অভ্যাস ফুসফুসের জন্য সবচেয়ে ক্ষতিকর?',
      hi: 'कौन सी आदत फेफड़ों के लिए सबसे नुकसानदेह है?',
    },
    options: [
      { en: 'Smoking tobacco', bn: 'ধূমপান বা তামাক', hi: 'तंबाकू या धूम्रपान' },
      { en: 'Drinking water', bn: 'জল খাওয়া', hi: 'पानी पीना' },
      { en: 'Sleeping early', bn: 'তাড়াতাড়ি ঘুমানো', hi: 'जल्दी सोना' },
    ],
    answer: 0,
    why: {
      en: 'Smoking hurts the lungs. Quitting helps at any age.',
      bn: 'ধূমপান ফুসফুসের ক্ষতি করে। যেকোনো বয়সে ছাড়লে উপকার হয়।',
      hi: 'धूम्रपान फेफड़ों को नुकसान पहुँचाता है। किसी भी उम्र में छोड़ने से फ़ायदा होता है।',
    },
  },
  {
    id: 'q-checkup',
    question: {
      en: 'How often should adults get a routine blood pressure check?',
      bn: 'প্রাপ্তবয়স্কদের নিয়মিত রক্তচাপ মাপা কত ঘন ঘন উচিত?',
      hi: 'वयस्कों को नियमित रूप से रक्तचाप कितनी बार जँचवाना चाहिए?',
    },
    options: [
      { en: 'At least once a year', bn: 'অন্তত বছরে একবার', hi: 'साल में कम से कम एक बार' },
      { en: 'Once in a lifetime', bn: 'জীবনে একবার', hi: 'जीवन में एक बार' },
      { en: 'Never', bn: 'কখনো না', hi: 'कभी नहीं' },
    ],
    answer: 0,
    why: {
      en: 'A yearly check helps find high blood pressure early.',
      bn: 'বছরে একবার মাপলে উচ্চ রক্তচাপ আগেই ধরা পড়ে।',
      hi: 'साल में एक बार जाँच से उच्च रक्तचाप जल्दी पता चलता है।',
    },
  },
  {
    id: 'q-protein',
    question: {
      en: 'Which food is a good source of protein for muscles?',
      bn: 'পেশির জন্য প্রোটিনের ভালো উৎস কোন খাবার?',
      hi: 'मांसपेशियों के लिए प्रोटीन का अच्छा स्रोत कौन सा खाना है?',
    },
    options: [
      { en: 'Dal and eggs', bn: 'ডাল ও ডিম', hi: 'दाल और अंडे' },
      { en: 'Sugar', bn: 'চিনি', hi: 'चीनी' },
      { en: 'Tea only', bn: 'শুধু চা', hi: 'सिर्फ़ चाय' },
    ],
    answer: 0,
    why: {
      en: 'Dal, eggs, curd and nuts help keep muscles strong.',
      bn: 'ডাল, ডিম, দই ও বাদাম পেশি মজবুত রাখতে সাহায্য করে।',
      hi: 'दाल, अंडे, दही और मेवे मांसपेशियाँ मज़बूत रखने में मदद करते हैं।',
    },
  },
  {
    id: 'q-sugary-drink',
    question: {
      en: 'Which drink is best for thirst without added sugar?',
      bn: 'চিনি ছাড়া তেষ্টা মেটানোর জন্য কোন পানীয় সবচেয়ে ভালো?',
      hi: 'बिना चीनी की प्यास बुझाने के लिए कौन सा पेय सबसे अच्छा है?',
    },
    options: [
      { en: 'Plain water', bn: 'সাধারণ জল', hi: 'सादा पानी' },
      { en: 'Cold drink', bn: 'ঠান্ডা পানীয়', hi: 'कोल्ड ड्रिंक' },
      { en: 'Sweet tea', bn: 'মিষ্টি চা', hi: 'मीठी चाय' },
    ],
    answer: 0,
    why: {
      en: 'Water quenches thirst without added sugar. Sweet drinks add sugar.',
      bn: 'জল চিনি ছাড়াই তেষ্টা মেটায়। মিষ্টি পানীয়ে বাড়তি চিনি থাকে।',
      hi: 'पानी बिना चीनी की प्यास बुझाता है। मीठे पेय में अतिरिक्त चीनी होती है।',
    },
  },
];

export type MythItem = {
  id: string;
  statement: Localized;
  truth: 'myth' | 'fact';
  why: Localized;
};

export const MYTH_ITEMS: ReadonlyArray<MythItem> = [
  {
    id: 'm-water',
    statement: {
      en: 'You should not drink water during your period.',
      bn: 'মাসিকের সময় জল খাওয়া উচিত নয়।',
      hi: 'पीरियड के दौरान पानी नहीं पीना चाहिए।',
    },
    truth: 'myth',
    why: {
      en: 'Water is good on every day, including period days.',
      bn: 'মাসিকের দিনসহ প্রতিদিনই জল ভালো।',
      hi: 'पीरियड के दिनों सहित हर दिन पानी अच्छा है।',
    },
  },
  {
    id: 'm-lemon',
    statement: {
      en: 'Lemon helps your body take in iron from green vegetables.',
      bn: 'লেবু শাক থেকে আয়রন নিতে শরীরকে সাহায্য করে।',
      hi: 'नींबू साग से आयरन लेने में शरीर की मदद करता है।',
    },
    truth: 'fact',
    why: {
      en: 'Vitamin C helps iron absorption.',
      bn: 'ভিটামিন সি আয়রন শোষণে সাহায্য করে।',
      hi: 'विटामिन सी आयरन सोखने में मदद करता है।',
    },
  },
  {
    id: 'm-cramps',
    statement: {
      en: 'Mild cramps mean something is wrong with you.',
      bn: 'সামান্য ব্যথা মানে শরীরে কিছু ভুল হয়েছে।',
      hi: 'हल्का दर्द मतलब शरीर में कुछ गड़बड़ है।',
    },
    truth: 'myth',
    why: {
      en: 'Mild cramps are common. Strong pain that stops your day needs a doctor.',
      bn: 'সামান্য ব্যথা সাধারণ। দিন থামিয়ে দেওয়া তীব্র ব্যথায় ডাক্তার দেখান।',
      hi: 'हल्का दर्द आम है। दिन रोकने वाला तेज़ दर्द हो तो डॉक्टर को दिखाएँ।',
    },
  },
  {
    id: 'm-walk',
    statement: {
      en: 'Walking every day is good for your bones and heart.',
      bn: 'প্রতিদিন হাঁটা হাড় ও হৃদয়ের জন্য ভালো।',
      hi: 'रोज़ चलना हड्डियों और दिल के लिए अच्छा है।',
    },
    truth: 'fact',
    why: {
      en: 'Gentle daily movement helps bones, heart and mood.',
      bn: 'রোজ হালকা নড়াচড়া হাড়, হৃদয় ও মনে সাহায্য করে।',
      hi: 'रोज़ हल्की गतिविधि हड्डियों, दिल और मन के लिए अच्छी है।',
    },
  },
  {
    id: 'm-eatless',
    statement: {
      en: 'Eating less always makes you healthier.',
      bn: 'কম খেলে সবসময় শরীর ভালো থাকে।',
      hi: 'कम खाना हमेशा सेहत के लिए अच्छा होता है।',
    },
    truth: 'myth',
    why: {
      en: 'Balanced food with enough iron, protein and calcium matters more.',
      bn: 'পর্যাপ্ত আয়রন, প্রোটিন ও ক্যালসিয়ামসহ সুষম খাবার বেশি জরুরি।',
      hi: 'भरपूर आयरन, प्रोटीन और कैल्शियम वाला संतुलित खाना ज़्यादा ज़रूरी है।',
    },
  },
  {
    id: 'm-rest',
    statement: {
      en: 'Rest days help your body get stronger.',
      bn: 'বিশ্রামের দিন শরীরকে আরও শক্তিশালী করে।',
      hi: 'आराम के दिन शरीर को और मज़बूत बनाते हैं।',
    },
    truth: 'fact',
    why: {
      en: 'Rest is part of care. It is never a failure.',
      bn: 'বিশ্রাম যত্নের অংশ। এটি কখনো ব্যর্থতা নয়।',
      hi: 'आराम देखभाल का हिस्सा है। यह कभी असफलता नहीं है।',
    },
  },
  {
    id: 'm-tea',
    statement: {
      en: 'Drinking strong tea with meals helps iron absorption.',
      bn: 'খাবারের সঙ্গে কড়া চা খেলে আয়রন শোষণ ভালো হয়।',
      hi: 'खाने के साथ कड़ी चाय पीने से आयरन अच्छे से सोखता है।',
    },
    truth: 'myth',
    why: {
      en: 'Tea with meals can make it harder for the body to take in iron. Wait about an hour after food.',
      bn: 'খাবারের সঙ্গে চা আয়রন নেওয়া কঠিন করে। খাবারের একটু পর চা খান।',
      hi: 'खाने के साथ चाय आयरन सोखने में रुकावट डाल सकती है। खाने के लगभग एक घंटे बाद चाय पिएँ।',
    },
  },
  {
    id: 'm-heavy',
    statement: {
      en: 'It is normal to soak a pad every hour on your period.',
      bn: 'মাসিকে প্রতি ঘণ্টায় প্যাড ভিজে যাওয়া স্বাভাবিক।',
      hi: 'पीरियड में हर घंटे पैड भर जाना सामान्य है।',
    },
    truth: 'myth',
    why: {
      en: 'A very heavy flow is not usual. Consider talking to a doctor.',
      bn: 'অনেক বেশি রক্তস্রাব সাধারণ নয়। ডাক্তারের সঙ্গে কথা ভাবুন।',
      hi: 'बहुत ज़्यादा रक्तस्राव सामान्य नहीं है। डॉक्टर से बात करने पर विचार करें।',
    },
  },
  {
    id: 'm-salt',
    statement: {
      en: 'Eating too much salt can raise blood pressure.',
      bn: 'বেশি নুন খেলে রক্তচাপ বাড়তে পারে।',
      hi: 'ज़्यादा नमक खाने से रक्तचाप बढ़ सकता है।',
    },
    truth: 'fact',
    why: {
      en: 'Less salt helps keep blood pressure healthy.',
      bn: 'কম নুন রক্তচাপ ভালো রাখতে সাহায্য করে।',
      hi: 'कम नमक रक्तचाप को ठीक रखने में मदद करता है।',
    },
  },
  {
    id: 'm-move',
    statement: {
      en: 'You should not move at all on days when you feel tired.',
      bn: 'ক্লান্ত লাগলে সেদিন একদম নড়াচড়া করা উচিত নয়।',
      hi: 'थकान लगे तो उस दिन बिल्कुल हिलना-डुलना नहीं चाहिए।',
    },
    truth: 'myth',
    why: {
      en: 'Gentle movement and rest both help. Rest when your body asks for it.',
      bn: 'হালকা নড়াচড়া ও বিশ্রাম দুটোই ভালো। শরীর চাইলে বিশ্রাম নিন।',
      hi: 'हल्की गतिविधि और आराम दोनों अच्छे हैं। शरीर जब कहे तब आराम करें।',
    },
  },
  {
    id: 'm-hands',
    statement: {
      en: 'You only need to wash your hands when they look dirty.',
      bn: 'হাত দেখতে নোংরা লাগলেই কেবল ধোয়া দরকার।',
      hi: 'हाथ सिर्फ़ तब धोने चाहिए जब वे गंदे दिखें।',
    },
    truth: 'myth',
    why: {
      en: 'Germs are too small to see. Wash with soap and water before eating and after the toilet.',
      bn: 'জীবাণু চোখে দেখা যায় না। খাওয়ার আগে ও টয়লেটের পর সাবান-জলে হাত ধুয়ে নিন।',
      hi: 'कीटाणु दिखते नहीं। खाने से पहले और शौच के बाद साबुन-पानी से हाथ धोइए।',
    },
  },
  {
    id: 'm-loud',
    statement: {
      en: 'Listening to loud music on earphones for hours can harm hearing.',
      bn: 'ঘণ্টার পর ঘণ্টা ইয়ারফোনে জোরে গান শুনলে শ্রবণশক্তির ক্ষতি হতে পারে।',
      hi: 'घंटों ईयरफ़ोन पर तेज़ संगीत सुनने से सुनने की क्षमता को नुकसान हो सकता है।',
    },
    truth: 'fact',
    why: {
      en: 'Keep the volume low and take breaks from earphones.',
      bn: 'আওয়াজ কম রাখুন ও মাঝে মাঝে ইয়ারফোন খুলে রাখুন।',
      hi: 'आवाज़ कम रखें और बीच-बीच में ईयरफ़ोन हटाएँ।',
    },
  },
];
