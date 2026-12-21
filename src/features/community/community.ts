import type { L3 } from '@/features/tools/content';
import type { LifeStage } from '@/lib/settings';

function apiBaseUrl(): string {
  return (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
}

export type Circle = { id: string; name: L3; purpose: L3 };

export const CIRCLES: ReadonlyArray<Circle> = [
  {
    id: 'pcos-circle',
    name: { en: 'PCOS circle', bn: 'পিসিওএস বৃত্ত', hi: 'PCOS मंडली' },
    purpose: { en: 'Gentle support for PCOS and PCOD.', bn: 'পিসিওএস ও পিসিওডি-তে নরম সহায়তা।', hi: 'PCOS और PCOD के लिए नरम साथ।' },
  },
  {
    id: 'new-mothers',
    name: { en: 'New mothers', bn: 'নতুন মা', hi: 'नई माँएँ' },
    purpose: { en: 'Rest, feeding and recovery talk.', bn: 'বিশ্রাম, খাওয়ানো ও সেরে ওঠার কথা।', hi: 'आराम, दूध पिलाने और उबरने की बातें।' },
  },
  {
    id: 'midlife-cafe',
    name: { en: 'Midlife cafe', bn: 'মধ্যবয়সের আড্ডা', hi: 'मध्य उम्र की महफ़िल' },
    purpose: { en: 'Sleep, hot flashes and confidence after 40.', bn: '৪০-এর পরে ঘুম, গরম ভাব ও আত্মবিশ্বাস।', hi: '40 के बाद नींद, गर्मी और आत्मविश्वास।' },
  },
  {
    id: 'work-talk',
    name: { en: 'Work talk', bn: 'কাজের কথা', hi: 'काम की बातें' },
    purpose: { en: 'Balance, boundaries and careers.', bn: 'ভারসাম্য, সীমা ও কর্মজীবন।', hi: 'संतुलन, सीमाएँ और करियर।' },
  },
  {
    id: 'rural-sakhi',
    name: { en: 'Rural sakhi', bn: 'গ্রামীণ সখী', hi: 'गाँव की सखी' },
    purpose: { en: 'Village women helping each other.', bn: 'গ্রামের মহিলারা একে অন্যকে সাহায্য করছেন।', hi: 'गाँव की महिलाएँ एक-दूसरे की मदद में।' },
  },
];

export const GUIDELINES: ReadonlyArray<L3> = [
  { en: 'Be kind. No insults, shaming or selling.', bn: 'নরম থাকুন। কটূক্তি, লজ্জা দেওয়া বা বিক্রি নয়।', hi: 'नरम रहें। गाली, शर्मिंदा करना या बेचना नहीं।' },
  { en: 'No phone numbers, links or personal details.', bn: 'ফোন নম্বর, লিংক বা ব্যক্তিগত তথ্য নয়।', hi: 'फ़ोन नंबर, लिंक या निजी जानकारी नहीं।' },
  { en: 'Share experience, not prescriptions.', bn: 'অভিজ্ঞতা ভাগ করুন, ওষুধের নিয়ম নয়।', hi: 'अनुभव साझा करें, दवा के निर्देश नहीं।' },
  { en: 'Every post waits for a moderator first.', bn: 'প্রতিটি লেখা আগে মডারেটরের দেখায় অপেক্ষা করে।', hi: 'हर संदेश पहले मॉडरेटर देखता है।' },
  { en: 'For adults 18 and older only. No children or teens.', bn: 'শুধু ১৮ বছর বা বেশি বয়সের জন্য। শিশু বা কিশোর নয়।', hi: 'सिर्फ़ 18 साल या ज़्यादा उम्र के लिए। बच्चे या किशोर नहीं।' },
];

export function canUseCommunity(lifeStages: ReadonlyArray<LifeStage>): boolean {
  if (lifeStages.length === 0) return true;
  return !lifeStages.includes('girl');
}

/** Same simple screen as the server, so people get an answer before sending. */
export function screenPostText(text: string): { allowed: boolean; reason: string } {
  if (text.trim().length < 10) return { allowed: false, reason: 'short' };
  if (/\d[\d\s-]{8,}\d/.test(text)) return { allowed: false, reason: 'contact' };
  if (/https?:\/\/|www\./i.test(text)) return { allowed: false, reason: 'link' };
  if (/\b(idiot|stupid|whore|slut|bitch)\b/i.test(text)) return { allowed: false, reason: 'abuse' };
  if (/\b(buy|sell|cheap)\b.{0,20}\b(medicine|tablet|abortion pill)\b/i.test(text)) {
    return { allowed: false, reason: 'medical_sale' };
  }
  return { allowed: true, reason: 'ok' };
}

export type DirectoryKind = 'clinic' | 'ngo' | 'asha' | 'helpline';

export type DirectoryEntry = {
  id: string;
  name: L3;
  kind: DirectoryKind;
  womenOnly: boolean;
  ruralSafe: boolean;
  note: L3;
  contact: L3;
};

/** Sample listings only. Real local numbers must be checked before use. */
export const DIRECTORY: ReadonlyArray<DirectoryEntry> = [
  {
    id: 'gov-hospital',
    name: { en: 'Government hospital gynae desk', bn: 'সরকারি হাসপাতালের স্ত্রীরোগ বিভাগ', hi: 'सरकारी अस्पताल की स्त्रीरोग खिड़की' },
    kind: 'clinic',
    womenOnly: true,
    ruralSafe: true,
    note: { en: 'Low-cost check-up. Ask for the Ayushman counter.', bn: 'কম খরচে পরীক্ষা। আয়ুষ্মান কাউন্টারে জিজ্ঞাসা করুন।', hi: 'कम ख़र्च में जाँच। आयुष्मान काउंटर पर पूछें।' },
    contact: { en: 'Visit the nearest government hospital.', bn: 'নিকটতম সরকারি হাসপাতালে যান।', hi: 'नज़दीकी सरकारी अस्पताल जाएँ।' },
  },
  {
    id: 'asha-worker',
    name: { en: 'ASHA worker', bn: 'আশা কর্মী', hi: 'आशा कार्यकर्ता' },
    kind: 'asha',
    womenOnly: true,
    ruralSafe: true,
    note: { en: 'First point of help in many villages for pregnancy and newborn care.', bn: 'অনেক গ্রামে গর্ভাবস্থা ও নবজাতকের যত্নে প্রথম সাহায্য।', hi: 'कई गाँवों में गर्भावस्था और नवजात देखभाल की पहली मदद।' },
    contact: { en: 'Ask at your sub-centre or panchayat.', bn: 'সাব-সেন্টার বা পঞ্চায়েতে জিজ্ঞাসা করুন।', hi: 'उप-केंद्र या पंचायत में पूछें।' },
  },
  {
    id: 'women-helpline',
    name: { en: 'Women Helpline', bn: 'মহিলা হেল্পলাইন', hi: 'महिला हेल्पलाइन' },
    kind: 'helpline',
    womenOnly: true,
    ruralSafe: true,
    note: { en: 'Safety help for women, free from any phone.', bn: 'মহিলাদের নিরাপত্তায় সহায়তা, যেকোনো ফোন থেকে বিনামূল্যে।', hi: 'महिलाओं की सुरक्षा में मदद, किसी भी फ़ोन से मुफ़्त।' },
    contact: { en: 'Dial 181 (India). Check the local number.', bn: '১৮১ ডায়াল করুন (ভারত)। স্থানীয় নম্বর যাচাই করুন।', hi: '181 डायल करें (भारत)। स्थानीय नंबर जाँचें।' },
  },
  {
    id: 'local-ngo',
    name: { en: 'Local women’s group or NGO', bn: 'স্থানীয় মহিলা দল বা এনজিও', hi: 'स्थानीय महिला समूह या NGO' },
    kind: 'ngo',
    womenOnly: false,
    ruralSafe: false,
    note: { en: 'Self-help groups often know free camps and quiet support.', bn: 'স্বনির্ভর গোষ্ঠী প্রায়ই বিনামূল্যের শিবির ও গোপন সহায়তা জানে।', hi: 'स्वयं सहायता समूह अक्सर मुफ़्त शिविर और गोपनीय मदद जानते हैं।' },
    contact: { en: 'Ask the block office or a trusted teacher.', bn: 'ব্লক অফিস বা বিশ্বস্ত শিক্ষককে জিজ্ঞাসা করুন।', hi: 'ब्लॉक ऑफ़िस या किसी भरोसेमंद शिक्षक से पूछें।' },
  },
];

export function filterDirectory(
  entries: ReadonlyArray<DirectoryEntry>,
  filters: { kind?: DirectoryKind | 'all'; womenOnly?: boolean; ruralSafe?: boolean },
): DirectoryEntry[] {
  return entries.filter((entry) => {
    if (filters.kind && filters.kind !== 'all' && entry.kind !== filters.kind) return false;
    if (filters.womenOnly && !entry.womenOnly) return false;
    if (filters.ruralSafe && !entry.ruralSafe) return false;
    return true;
  });
}

export const PAD_BANK_TIPS: ReadonlyArray<L3> = [
  { en: 'Keep the box near the ASHA centre or school toilet, not in a locked office.', bn: 'বাক্সটি আশা কেন্দ্র বা স্কুলের শৌচালয়ের কাছে রাখুন, তালাবন্ধ ঘরে নয়।', hi: 'डिब्बा आशा केंद्र या स्कूल के शौचालय के पास रखें, बंद कमरे में नहीं।' },
  { en: 'A simple register with date, pads in and pads out is enough.', bn: 'তারিখ, প্যাড ঢুকল ও বেরোল লেখা একটি সাধারণ খাতা যথেষ্ট।', hi: 'तारीख़, पैड आए और गए वाली सादी रजिस्टर काफ़ी है।' },
  { en: 'Wrap used pads and keep a covered bin. Wash hands with soap.', bn: 'ব্যবহৃত প্যাড মুড়ে ঢাকা ডাস্টবিনে দিন। সাবান দিয়ে হাত ধুয়ে নিন।', hi: 'इस्तेमाल किया पैड लपेटकर ढक्कन वाले डिब्बे में डालें। साबुन से हाथ धोएँ।' },
];

export function adjustPadStock(stock: number, delta: number): number {
  return Math.max(0, Math.min(999, Math.round(stock + delta)));
}

export const ASHA_CARDS: ReadonlyArray<{ id: string; title: L3; body: L3 }> = [
  {
    id: 'danger-signs',
    title: { en: 'Danger signs in pregnancy', bn: 'গর্ভাবস্থায় বিপদের চিহ্ন', hi: 'गर्भावस्था में ख़तरे के संकेत' },
    body: {
      en: 'Bleeding, severe headache, blurred vision, fits or no baby movement — go to hospital now.',
      bn: 'রক্তপাত, তীব্র মাথাব্যথা, ঝাপসা দেখা, খিঁচুনি বা বাচ্চার নড়াচড়া না থাকলে — এখনই হাসপাতালে যান।',
      hi: 'खून आना, तेज़ सिरदर्द, धुंधला दिखना, दौरे या बच्चे की हरकत न होना — अभी अस्पताल जाएँ।',
    },
  },
  {
    id: 'anemia',
    title: { en: 'Anemia check', bn: 'রক্তাল্পতার খোঁজ', hi: 'खून की कमी की जाँच' },
    body: {
      en: 'Ask about tiredness, pale eyes and breathlessness. Refer for a hemoglobin test.',
      bn: 'ক্লান্তি, ফ্যাকাশে চোখ ও শ্বাসকষ্ট জিজ্ঞাসা করুন। হিমোগ্লোবিন পরীক্ষার জন্য পাঠান।',
      hi: 'थकान, पीली पलकें और साँस फूलना पूछें। हीमोग्लोबिन जाँच के लिए भेजें।',
    },
  },
  {
    id: 'newborn',
    title: { en: 'Newborn warmth', bn: 'নবজাতকের উষ্ণতা', hi: 'नवजात की गर्माहट' },
    body: {
      en: 'Dry the baby, cover the head, start feeding within one hour, weigh if possible.',
      bn: 'বাচ্চাকে শুকনো করুন, মাথা ঢাকুন, এক ঘণ্টার মধ্যে খাওয়ানো শুরু করুন, সম্ভব হলে ওজন নিন।',
      hi: 'बच्चे को सुखाएँ, सिर ढकें, एक घंटे में दूध शुरू कराएँ, हो सके तो वज़न लें।',
    },
  },
  {
    id: 'hygiene',
    title: { en: 'Clean birth kit', bn: 'পরিষ্কার প্রসবের কিট', hi: 'साफ़ प्रसव किट' },
    body: {
      en: 'Clean hands, clean cloth, clean surface. Never use anything on the cord.',
      bn: 'পরিষ্কার হাত, কাপড় ও জায়গা। নাড়িতে কিছুই লাগাবেন না।',
      hi: 'साफ़ हाथ, साफ़ कपड़ा, साफ़ जगह। नाल पर कुछ न लगाएँ।',
    },
  },
];

export type AshaVisit = { id: string; dateISO: string; note: string; followUpISO: string | null };

export function addVisit(visits: AshaVisit[], visit: Omit<AshaVisit, 'id'>, id: string): AshaVisit[] {
  return [...visits, { id, ...visit, note: visit.note.trim().slice(0, 300) }].slice(-500);
}

export function sanitizeVisits(value: unknown): AshaVisit[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === 'object')
    .filter((v) => typeof v.id === 'string' && typeof v.dateISO === 'string')
    .map((v) => ({
      id: v.id as string,
      dateISO: v.dateISO as string,
      note: typeof v.note === 'string' ? (v.note as string).slice(0, 300) : '',
      followUpISO: typeof v.followUpISO === 'string' ? (v.followUpISO as string) : null,
    }))
    .slice(-500);
}

export function visitsDue(visits: ReadonlyArray<AshaVisit>, todayISO: string): AshaVisit[] {
  return visits.filter((v) => v.followUpISO !== null && v.followUpISO <= todayISO);
}

export type CommunityPost = { id: string; text: string; createdAt: string };

export async function fetchCirclePosts(
  circleId: string,
  baseUrl: string = apiBaseUrl(),
): Promise<CommunityPost[] | 'no-server' | 'offline'> {
  if (!baseUrl) return 'no-server';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    const response = await fetch(`${baseUrl}/v1/community/${encodeURIComponent(circleId)}/posts`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!response.ok) return 'offline';
    const data = (await response.json()) as { posts?: CommunityPost[] };
    return Array.isArray(data.posts) ? data.posts : [];
  } catch {
    return 'offline';
  }
}

export async function submitCommunityPost(
  circleId: string,
  text: string,
  baseUrl: string = apiBaseUrl(),
): Promise<'pending' | 'blocked' | 'no-server' | 'offline' | 'minor'> {
  const check = screenPostText(text);
  if (!check.allowed) return 'blocked';
  if (!baseUrl) return 'no-server';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    const response = await fetch(`${baseUrl}/v1/community/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ circleId, text, ageGate: 'adult' }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (response.status === 201) return 'pending';
    if (response.status === 422) return 'blocked';
    if (response.status === 403) return 'minor';
    return 'offline';
  } catch {
    return 'offline';
  }
}

export async function reportCommunityPost(
  postId: string,
  token: string,
  baseUrl: string = apiBaseUrl(),
): Promise<boolean> {
  if (!baseUrl || !token) return false;
  try {
    const response = await fetch(`${baseUrl}/v1/community/posts/${encodeURIComponent(postId)}/report`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.ok;
  } catch {
    return false;
  }
}
