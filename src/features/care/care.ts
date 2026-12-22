// Care hub content and logic: Ritu seasons, Rescue Card, unexpected period,
// Phone Tutor tips and a daily line. Original text, written for Ovisphere.

export type Localized = { en: string; bn: string; hi: string };

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export const CYCLE_PHASES: ReadonlyArray<CyclePhase> = ['menstrual', 'follicular', 'ovulation', 'luteal'];

export type RituSeason = {
  id: string;
  name: Localized;
  months: Localized;
  phase: CyclePhase;
  body: Localized;
  food: Localized;
  care: Localized;
};

export const RITU_SEASONS: ReadonlyArray<RituSeason> = [
  {
    id: 'barsha',
    name: { en: 'Barsha · Monsoon', bn: 'বর্ষা', hi: 'बरसात' },
    months: { en: 'June to August', bn: 'জুন থেকে আগস্ট', hi: 'जून से अगस्त' },
    phase: 'menstrual',
    body: {
      en: 'Like the first rain, the body lets go and rests. Slower days are natural now.',
      bn: 'প্রথম বৃষ্টির মতো শরীর ছেড়ে দেয় ও বিশ্রাম নেয়। ধীর দিনগুলি এখন স্বাভাবিক।',
      hi: 'पहली बारिश की तरह शरीर छोड़ता है और आराम करता है। धीमे दिन अब स्वाभाविक हैं।',
    },
    food: {
      en: 'Warm dal, iron-rich greens and water keep you comfortable.',
      bn: 'গরম ডাল, আয়রনযুক্ত শাক ও জল আপনাকে আরাম দেবে।',
      hi: 'गरम दाल, आयरन भरपूर साग और पानी आपको आराम देंगे।',
    },
    care: {
      en: 'A warm pad on the belly and an early night are good care today.',
      bn: 'পেটে গরম সেঁক ও তাড়াতাড়ি ঘুম আজ ভালো যত্ন।',
      hi: 'पेट पर गरम सेंक और जल्दी सोना आज अच्छी देखभाल है।',
    },
  },
  {
    id: 'basanta',
    name: { en: 'Basanta · Spring', bn: 'বসন্ত', hi: 'बसंत' },
    months: { en: 'March to April', bn: 'মার্চ থেকে এপ্রিল', hi: 'मार्च से अप्रैल' },
    phase: 'follicular',
    body: {
      en: 'Energy returns like new leaves. It is a kind time to start small plans.',
      bn: 'নতুন পাতার মতো শক্তি ফিরে আসে। ছোট পরিকল্পনা শুরু করার ভালো সময়।',
      hi: 'नई पत्तियों की तरह ऊर्जा लौटती है। छोटे काम शुरू करने का अच्छा समय है।',
    },
    food: {
      en: 'Fresh vegetables, sprouts and fruit give steady strength.',
      bn: 'তাজা সবজি, অঙ্কুরিত ডাল ও ফল স্থির শক্তি দেয়।',
      hi: 'ताज़ी सब्ज़ियाँ, अंकुरित दालें और फल स्थिर शक्ति देते हैं।',
    },
    care: {
      en: 'A short walk and a glass of water make the most of this energy.',
      bn: 'ছোট হাঁটা ও এক গ্লাস জল এই শক্তির ভালো ব্যবহার করবে।',
      hi: 'छोटी सैर और एक गिलास पानी इस ऊर्जा का अच्छा उपयोग करेंगे।',
    },
  },
  {
    id: 'grishma',
    name: { en: 'Grishma · Summer', bn: 'গ্রীষ্ম', hi: 'ग्रीष्म' },
    months: { en: 'May to June', bn: 'মে থেকে জুন', hi: 'मई से जून' },
    phase: 'ovulation',
    body: {
      en: 'The summer peak brings bright energy. Notice it without pushing too hard.',
      bn: 'গ্রীষ্মের শীর্ষে উজ্জ্বল শক্তি আসে। খুব জোর না দিয়ে তাকে উপভোগ করুন।',
      hi: 'गर्मी के शिखर पर तेज़ ऊर्जा आती है। बहुत ज़ोर लगाए बिना उसका आनंद लें।',
    },
    food: {
      en: 'Water, curd, lemon water and juicy fruit help you stay cool.',
      bn: 'জল, দই, লেবু জল ও রসালো ফল শরীর ঠান্ডা রাখে।',
      hi: 'पानी, दही, नींबू पानी और रसीले फल शरीर को ठंडा रखते हैं।',
    },
    care: {
      en: 'Rest in shade in the afternoon and wear light cotton.',
      bn: 'দুপুরে ছায়ায় বিশ্রাম নিন ও হালকা সুতির পোশাক পরুন।',
      hi: 'दोपहर में छाया में आराम करें और हल्का सूती कपड़ा पहनें।',
    },
  },
  {
    id: 'sharat',
    name: { en: 'Sharat · Autumn', bn: 'শরৎ', hi: 'शरद' },
    months: { en: 'September to October', bn: 'সেপ্টেম্বর থেকে অক্টোবর', hi: 'सितंबर से अक्टूबर' },
    phase: 'luteal',
    body: {
      en: 'The harvest season can feel full. Moods may shift before your period; that is common.',
      bn: 'ফসলের সময়টি ব্যস্ত লাগতে পারে। পিরিয়ডের আগে মনের ভাব বদলাতে পারে; এটি সাধারণ।',
      hi: 'फसल का समय भरा-भरा लग सकता है। पीरियड से पहले मन बदल सकता है; यह आम है।',
    },
    food: {
      en: 'Whole grains, sesame and seasonal fruit steady the mood.',
      bn: 'গোটা শস্য, তিল ও মৌসুমি ফল মন স্থির রাখে।',
      hi: 'साबुत अनाज, तिल और मौसमी फल मन को स्थिर रखते हैं।',
    },
    care: {
      en: 'Say no to extra work when you can. Slow evenings help.',
      bn: 'সম্ভব হলে অতিরিক্ত কাজে না বলুন। ধীর সন্ধ্যা সাহায্য করে।',
      hi: 'जब हो सके, अतिरिक्त काम को ना कहें। धीमी शामें मदद करती हैं।',
    },
  },
  {
    id: 'hemanta',
    name: { en: 'Hemanta · Early winter', bn: 'হেমন্ত', hi: 'हेमंत' },
    months: { en: 'November to December', bn: 'নভেম্বর থেকে ডিসেম্বর', hi: 'नवंबर से दिसंबर' },
    phase: 'luteal',
    body: {
      en: 'The body starts to slow down and ask for warmth and rest.',
      bn: 'শরীর ধীর হতে শুরু করে, উষ্ণতা ও বিশ্রাম চায়।',
      hi: 'शरीर धीमा होने लगता है और गर्माहट व आराम माँगता है।',
    },
    food: {
      en: 'Warm soups, til sweets and cooked greens suit this season.',
      bn: 'গরম স্যুপ, তিলের মিষ্টি ও রান্না করা শাক এই সময়ে ভালো।',
      hi: 'गरम सूप, तिल की मिठाई और पका साग इस मौसम में अच्छे हैं।',
    },
    care: {
      en: 'A warm oil foot rub and a fixed sleep time help you settle.',
      bn: 'উষ্ণ তেলে পায়ে মালিশ ও নির্দিষ্ট ঘুমের সময় আরাম দেয়।',
      hi: 'गरम तेल से पैरों की मालिश और तय सोने का समय आराम देता है।',
    },
  },
  {
    id: 'shit',
    name: { en: 'Shit · Deep winter', bn: 'শীত', hi: 'सर्दी' },
    months: { en: 'January to February', bn: 'জানুয়ারি থেকে ফেব্রুয়ারি', hi: 'जनवरी से फरवरी' },
    phase: 'menstrual',
    body: {
      en: 'Deep rest is a strength in winter. The body stores energy for the season ahead.',
      bn: 'শীতে গভীর বিশ্রামই শক্তি। শরীর সামনের ঋতুর জন্য শক্তি জমায়।',
      hi: 'सर्दी में गहरा आराम ही ताकत है। शरीर आगे के मौसम के लिए ऊर्जा जमा करता है।',
    },
    food: {
      en: 'Warm khichdi, ghee in small amounts and iron-rich foods warm the body.',
      bn: 'গরম খিচুড়ি, অল্প ঘি ও আয়রনযুক্ত খাবার শরীর উষ্ণ রাখে।',
      hi: 'गरम खिचड़ी, थोड़ा घी और आयरन भरपूर भोजन शरीर को गरम रखते हैं।',
    },
    care: {
      en: 'Keep the lower back covered and drink warm water.',
      bn: 'কোমর ঢেকে রাখুন ও গরম জল পান করুন।',
      hi: 'कमर ढककर रखें और गरम पानी पिएँ।',
    },
  },
];

/** Six seasons pair with four cycle phases. Menstrual rest maps to rain or winter. */
export function rituForPhase(phase: CyclePhase, month: number = new Date().getMonth() + 1): RituSeason {
  const matches = RITU_SEASONS.filter((s) => s.phase === phase);
  if (matches.length === 0) return RITU_SEASONS[0];
  if (phase === 'menstrual') {
    // In the cooler months the deep-winter rest card fits better.
    const cold = month === 11 || month === 12 || month === 1 || month === 2;
    return RITU_SEASONS.find((s) => s.id === (cold ? 'shit' : 'barsha')) ?? matches[0];
  }
  if (phase === 'luteal') {
    const earlyWinter = month === 11 || month === 12 || month === 1;
    return RITU_SEASONS.find((s) => s.id === (earlyWinter ? 'hemanta' : 'sharat')) ?? matches[0];
  }
  return matches[0];
}

export type RescueStep = { id: string; icon: string; title: Localized; body: Localized };

export const RESCUE_STEPS: ReadonlyArray<RescueStep> = [
  {
    id: 'heat', icon: '🌡️',
    title: { en: 'Warm the belly', bn: 'পেট গরম করুন', hi: 'पेट गरम करें' },
    body: { en: 'A warm cloth or bottle for 20 minutes can ease cramps for many women.', bn: '২০ মিনিট গরম কাপড় বা বোতল অনেকের ব্যথা কমায়।', hi: '20 मिनट गरम कपड़ा या बोतल कई महिलाओं का दर्द कम करता है।' },
  },
  {
    id: 'move', icon: '🚶', title: { en: 'Gentle movement', bn: 'আলতো নড়াচড়া', hi: 'हल्की गति' },
    body: { en: 'A slow walk or child pose stretches the lower back kindly.', bn: 'ধীরে হাঁটা বা শিশু-ভঙ্গি কোমর আলতো করে প্রসারিত করে।', hi: 'धीमी सैर या चाइल्ड पोज़ कमर को आराम से खींचता है।' },
  },
  {
    id: 'breath', icon: '🌬️', title: { en: 'Slow breathing', bn: 'ধীর শ্বাস', hi: 'धीमी साँस' },
    body: { en: 'Breathe in for four counts and out for six. Repeat eight times.', bn: 'চার গুনে শ্বাস নিন, ছয় গুনে ছাড়ুন। আটবার করুন।', hi: 'चार गिनकर साँस लें, छह गिनकर छोड़ें। आठ बार करें।' },
  },
  {
    id: 'food', icon: '🍵', title: { en: 'Warm drink', bn: 'গরম পানীয়', hi: 'गरम पेय' },
    body: { en: 'Sip warm water, ginger tea or light dal water. Avoid too much tea on an empty stomach.', bn: 'গরম জল, আদা চা বা হালকা ডালের জল খান। খালি পেটে বেশি চা নয়।', hi: 'गरम पानी, अदरक की चाय या हल्का दाल का पानी पिएँ। खाली पेट ज़्यादा चाय न लें।' },
  },
  {
    id: 'ask', icon: '🤝', title: { en: 'Tell someone', bn: 'কাউকে বলুন', hi: 'किसी को बताएँ' },
    body: { en: 'Ask a trusted person for help with chores today. Rest is allowed.', bn: 'আজ কাজে সাহায্যের জন্য বিশ্বস্ত কাউকে বলুন। বিশ্রাম নেওয়া যায়।', hi: 'आज काम में मदद के लिए किसी भरोसेमंद को कहें। आराम करना ठीक है।' },
  },
];

export const RESCUE_TIMER_SECONDS = 20 * 60;

export const PERIOD_CHECKLIST: ReadonlyArray<{ id: string; label: Localized }> = [
  { id: 'pad', label: { en: 'One pad in the bag', bn: 'ব্যাগে একটি প্যাড', hi: 'बैग में एक पैड' } },
  { id: 'cloth', label: { en: 'Clean spare cloth in a pouch', bn: 'থলেতে পরিষ্কার অতিরিক্ত কাপড়', hi: 'थैली में साफ़ अतिरिक्त कपड़ा' } },
  { id: 'water', label: { en: 'Water bottle filled', bn: 'জলের বোতল ভরা', hi: 'पानी की बोतल भरी' } },
  { id: 'wear', label: { en: 'Dark or comfortable clothes', bn: 'গাঢ় বা আরামদায়ক পোশাক', hi: 'गहरे या आरामदायक कपड़े' } },
  { id: 'tell', label: { en: 'One person knows where you are', bn: 'একজন জানে আপনি কোথায়', hi: 'एक व्यक्ति जानता है आप कहाँ हैं' } },
];

/** Message to send to a trusted person. The code word is set by the user. */
export function unexpectedPeriodMessage(language: 'en' | 'bn' | 'hi', codeWord: string): string {
  const word = codeWord.trim().slice(0, 30) || 'Chai';
  if (language === 'bn') return `“${word}” — আজ আমার পিরিয়ড শুরু হয়েছে। একটু সাহায্য দরকার।`;
  if (language === 'hi') return `“${word}” — आज मेरा पीरियड शुरू हो गया है। थोड़ी मदद चाहिए।`;
  return `“${word}” — My period started today. I need a little help.`;
}

export type PhoneTip = { id: string; icon: string; title: Localized; body: Localized };

export const PHONE_TIPS: ReadonlyArray<PhoneTip> = [
  {
    id: 'tap', icon: '👆',
    title: { en: 'Tap once', bn: 'একবার ট্যাপ করুন', hi: 'एक बार टैप करें' },
    body: { en: 'Touch a button once and wait for the screen to change. A second tap is not needed.', bn: 'একবার বোতামে ট্যাপ করে অপেক্ষা করুন। দ্বিতীয়বার ট্যাপের দরকার নেই।', hi: 'बटन पर एक बार टैप करें और स्क्रीन बदलने का इंतज़ार करें। दूसरी बार टैप की ज़रूरत नहीं।' },
  },
  {
    id: 'scroll', icon: '📜',
    title: { en: 'Scroll down', bn: 'নিচে স্ক্রল করুন', hi: 'नीचे स्क्रॉल करें' },
    body: { en: 'Slide your finger up to see more. The page moves opposite to your finger.', bn: 'আঙুল উপরে সরালে আরও দেখা যায়। পাতা আঙুলের উল্টো দিকে সরে।', hi: 'उँगली ऊपर सरकाने पर और दिखता है। पेज उँगली के उल्टी दिशा में चलता है।' },
  },
  {
    id: 'voice', icon: '🔊',
    title: { en: 'Use the voice button', bn: 'ভয়েস বোতাম ব্যবহার করুন', hi: 'आवाज़ बटन इस्तेमाल करें' },
    body: { en: 'Tap the speaker icon to hear the text read aloud when your phone supports it.', bn: 'ফোন সমর্থন করলে লেখা শুনতে স্পিকার আইকনে ট্যাপ করুন।', hi: 'फ़ोन समर्थन करे तो लिखा सुनने के लिए स्पीकर आइकन पर टैप करें।' },
  },
  {
    id: 'share', icon: '📤',
    title: { en: 'Share a page', bn: 'পাতা শেয়ার করুন', hi: 'पेज शेयर करें' },
    body: { en: 'Use the share button to send a recipe or report. Check the name before you send.', bn: 'রেসিপি বা রিপোর্ট পাঠাতে শেয়ার বোতাম ব্যবহার করুন। পাঠানোর আগে নাম দেখে নিন।', hi: 'रेसिपी या रिपोर्ट भेजने के लिए शेयर बटन इस्तेमाल करें। भेजने से पहले नाम जाँचें।' },
  },
  {
    id: 'payments', icon: '💳',
    title: { en: 'Safe payments', bn: 'নিরাপদ পেমেন্ট', hi: 'सुरक्षित भुगतान' },
    body: { en: 'Never share your OTP or PIN. Pay only after you see the amount on your own phone.', bn: 'OTP বা PIN কারও সঙ্গে ভাগ করবেন না। নিজের ফোনে টাকা দেখে তবেই দিন।', hi: 'OTP या PIN किसी से साझा न करें। अपने फ़ोन पर रकम देखकर ही भुगतान करें।' },
  },
  {
    id: 'fraud', icon: '⚠️',
    title: { en: 'A call that scares you', bn: 'ভয় দেখানো ফোন', hi: 'डराने वाला फ़ोन' },
    body: { en: 'A bank or police caller who asks for money or a code is likely fraud. Hang up and call a relative.', bn: 'ব্যাঙ্ক বা পুলিশ বলে টাকা বা কোড চাইলে সম্ভবত প্রতারণা। ফোন কেটে আত্মীয়কে জানান।', hi: 'बैंक या पुलिस बताकर पैसे या कोड माँगने वाला संभवतः धोखा है। फ़ोन काटें और परिजन को बताएँ।' },
  },
];

export type DailyLine = { id: string; text: Localized; source: Localized };

// Original lines written for Ovisphere. Public-domain style proverbs are avoided
// where the exact source is uncertain.
export const DAILY_LINES: ReadonlyArray<DailyLine> = [
  {
    id: 'line-1',
    text: { en: 'A small lamp is enough to start a bright morning.', bn: 'ছোট প্রদীপই উজ্জ্বল সকাল শুরু করতে যথেষ্ট।', hi: 'छोटा दीपक भी उजली सुबह शुरू करने के लिए काफ़ी है।' },
    source: { en: 'Ovisphere original', bn: 'ওভিস্ফিয়ার মৌলিক', hi: 'ओविस्फीयर मौलिक' },
  },
  {
    id: 'line-2',
    text: { en: 'The river does not hurry, yet it reaches the sea.', bn: 'নদী তাড়াহুড়ো করে না, তবু সমুদ্রে পৌঁছায়।', hi: 'नदी जल्दी नहीं करती, फिर भी समुद्र तक पहुँचती है।' },
    source: { en: 'Ovisphere original', bn: 'ওভিস্ফিয়ার মৌলিক', hi: 'ओविस्फीयर मौलिक' },
  },
  {
    id: 'line-3',
    text: { en: 'Rest is also a step on the path.', bn: 'বিশ্রামও পথের একটি পদক্ষেপ।', hi: 'आराम भी रास्ते का एक कदम है।' },
    source: { en: 'Ovisphere original', bn: 'ওভিস্ফিয়ার মৌলিক', hi: 'ओविस्फीयर मौलिक' },
  },
  {
    id: 'line-4',
    text: { en: 'A full pot pours slowly and does not spill.', bn: 'ভরা কলস ধীরে ঢালে, উপচে পড়ে না।', hi: 'भरा घड़ा धीरे उँडेलता है, छलकता नहीं।' },
    source: { en: 'Ovisphere original', bn: 'ওভিস্ফিয়ার মৌলিক', hi: 'ओविस्फीयर मौलिक' },
  },
  {
    id: 'line-5',
    text: { en: 'Share the shade of your tree with someone tired today.', bn: 'আজ ক্লান্ত কাউকে আপনার গাছের ছায়া দিন।', hi: 'आज थके किसी को अपने पेड़ की छाँव दें।' },
    source: { en: 'Ovisphere original', bn: 'ওভিস্ফিয়ার মৌলিক', hi: 'ओविस्फ़ीयर मौलिक' },
  },
  {
    id: 'line-6',
    text: { en: 'The seed trusts the dark soil before it sees the sun.', bn: 'বীজ সূর্য দেখার আগে অন্ধকার মাটিতে ভরসা রাখে।', hi: 'बीज सूरज देखने से पहले अँधेरी मिट्टी पर भरोसा करता है।' },
    source: { en: 'Ovisphere original', bn: 'ওভিস্ফিয়ার মৌলিক', hi: 'ओविस्फीयर मौलिक' },
  },
];

function hash(text: string): number {
  let value = 0;
  for (let i = 0; i < text.length; i += 1) value = (value * 31 + text.charCodeAt(i)) >>> 0;
  return value;
}

/** Same date gives the same line, so the daily card stays steady through the day. */
export function dailyLineFor(dateISO: string): DailyLine {
  return DAILY_LINES[hash(dateISO) % DAILY_LINES.length];
}
