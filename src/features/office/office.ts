import type { L3 } from '@/features/tools/content';

function apiBaseUrl(): string {
  return (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
}

export type OfficeMove = { id: string; name: L3; minutes: number; steps: L3 };

export const OFFICE_MOVES: ReadonlyArray<OfficeMove> = [
  {
    id: 'desk-shoulder',
    name: { en: 'Shoulder roll', bn: 'কাঁধ ঘোরানো', hi: 'कंधे घुमाना' },
    minutes: 1,
    steps: {
      en: 'Sit tall. Roll shoulders back 8 times and breathe out slowly.',
      bn: 'সোজা বসুন। কাঁধ পেছনে ৮ বার ঘোরান ও ধীরে শ্বাস ছাড়ুন।',
      hi: 'सीधे बैठें। कंधे पीछे 8 बार घुमाएँ और धीरे साँस छोड़ें।',
    },
  },
  {
    id: 'eye-rest',
    name: { en: '20-20 eye rest', bn: 'চোখের বিশ্রাম', hi: 'आँखों का आराम' },
    minutes: 1,
    steps: {
      en: 'Every 20 minutes, look far away for 20 seconds. Blink a few times.',
      bn: 'প্রতি ২০ মিনিটে ২০ সেকেন্ড দূরে তাকান। কয়েকবার পলক ফেলুন।',
      hi: 'हर 20 मिनट पर 20 सेकंड दूर देखें। कुछ बार पलक झपकाएँ।',
    },
  },
  {
    id: 'desk-walk',
    name: { en: 'Short walk', bn: 'ছোট হাঁটা', hi: 'छोटी सैर' },
    minutes: 3,
    steps: {
      en: 'Stand up and walk to the water point and back. Shake out your hands.',
      bn: 'উঠে জলখাওয়ার জায়গা পর্যন্ত হেঁটে ফিরুন। হাত ঝাড়ুন।',
      hi: 'उठकर पानी तक चलकर वापस आएँ। हाथ झटकें।',
    },
  },
  {
    id: 'belly-breath',
    name: { en: 'Three slow breaths', bn: 'তিনটি ধীর শ্বাস', hi: 'तीन धीमी साँसें' },
    minutes: 1,
    steps: {
      en: 'Breathe in for 4 counts, out for 6. Do it 3 times before a hard talk.',
      bn: '৪ গুনে শ্বাস নিন, ৬ গুনে ছাড়ুন। কঠিন কথার আগে ৩ বার করুন।',
      hi: '4 गिनती में साँस लें, 6 में छोड़ें। कठिन बात से पहले 3 बार करें।',
    },
  },
];

export const RIGHTS_CHECKLIST: ReadonlyArray<{ id: string; text: L3 }> = [
  {
    id: 'equal-pay',
    text: {
      en: 'Same work should get the same pay, whatever the gender.',
      bn: 'একই কাজের জন্য একই বেতন হওয়া উচিত, লিঙ্গ যা-ই হোক।',
      hi: 'एक जैसा काम, एक जैसी तनख़्वाह — लिंग कोई भी हो।',
    },
  },
  {
    id: 'safe-space',
    text: {
      en: 'You have the right to a workplace free from harassment. Report it in writing.',
      bn: 'উৎপীড়নমুক্ত কর্মক্ষেত্রের অধিকার আপনার আছে। লিখিতভাবে জানান।',
      hi: 'उत्पीड़न से मुक्त कार्यस्थल आपका हक़ है। लिखित शिकायत करें।',
    },
  },
  {
    id: 'breaks',
    text: {
      en: 'Rest breaks and safe drinking water are part of a fair workday.',
      bn: 'বিশ্রাম ও নিরাপদ পানীয় জল ন্যায্য কাজের দিনের অংশ।',
      hi: 'आराम और साफ़ पीने का पानी न्यायपूर्ण कार्यदिन का हिस्सा है।',
    },
  },
  {
    id: 'maternity',
    text: {
      en: 'Maternity benefits and leave are protected by law where you work. Ask HR for the rules.',
      bn: 'যেখানে কাজ করেন সেখানে মাতৃত্বকালীন সুবিধা ও ছুটি আইনে সুরক্ষিত। এইচআর-এ নিয়ম জেনে নিন।',
      hi: 'जहाँ काम करती हैं वहाँ मातृत्व लाभ और छुट्टी क़ानून से सुरक्षित है। HR से नियम पूछें।',
    },
  },
  {
    id: 'transport',
    text: {
      en: 'Ask for safe transport for late shifts. Keep a copy of the request.',
      bn: 'দেরিতে শিফটে নিরাপদ যাতায়াতের ব্যবস্থা চান। অনুরোধের কপি রাখুন।',
      hi: 'देर की शिफ़्ट के लिए सुरक्षित आने-जाने का इंतज़ाम माँगें। अनुरोध की कॉपी रखें।',
    },
  },
];

export const CAREER_TIPS: ReadonlyArray<L3> = [
  {
    en: 'Keep a small monthly list of what you finished. It helps at review time.',
    bn: 'মাসে একবার ছোট তালিকা রাখুন কী কাজ শেষ করলেন। মূল্যায়নের সময় কাজে দেয়।',
    hi: 'हर महीने छोटी सूची रखें कि क्या पूरा किया। समीक्षा के समय काम आती है।',
  },
  {
    en: 'Learn one small new skill for 10 minutes a week, not all at once.',
    bn: 'সপ্তাহে ১০ মিনিট একটু নতুন দক্ষতা শিখুন, একসাথে সব নয়।',
    hi: 'हफ़्ते में 10 मिनट एक छोटा नया कौशल सीखें, एक साथ सब नहीं।',
  },
  {
    en: 'Find one person at work you can ask for honest advice.',
    bn: 'কাজের জায়গায় একজনকে খুঁজুন যাঁর কাছ থেকে সৎ পরামর্শ পাবেন।',
    hi: 'दफ़्तर में एक ऐसा व्यक्ति खोजें जिससे ईमानदार सलाह मिल सके।',
  },
];

export function leaveMessage(input: { days: number; reason: string; language: 'en' | 'bn' | 'hi' }): string {
  const days = Math.max(1, Math.min(30, Math.round(input.days)));
  const reason = input.reason.trim().slice(0, 120);
  if (input.language === 'bn') {
    return `নমস্কার,\nআমি ${days} দিনের ছুটির অনুরোধ করছি${reason ? ` (${reason})` : ''}। কাজের বাকি দায়িত্ব আমি আগে বুঝিয়ে দেব।\nধন্যবাদ।`;
  }
  if (input.language === 'hi') {
    return `नमस्ते,\nमैं ${days} दिन की छुट्टी के लिए अनुरोध कर रही हूँ${reason ? ` (${reason})` : ''}. बाक़ी काम की ज़िम्मेदारी मैं पहले समझा दूँगी।\nधन्यवाद।`;
  }
  return `Hello,\nI would like to request ${days} day${days === 1 ? '' : 's'} of leave${reason ? ` (${reason})` : ''}. I will hand over my pending work before I go.\nThank you.`;
}

/** Four short questions, 0..3 each. No diagnosis, only a kind hint. */
export function burnoutCheck(answers: ReadonlyArray<number>): 'fresh' | 'tired' | 'stretched' {
  const sum = answers.reduce((total, value) => total + Math.max(0, Math.min(3, value)), 0);
  if (sum <= 3) return 'fresh';
  if (sum <= 6) return 'tired';
  return 'stretched';
}

export function isValidOrgId(orgId: string): boolean {
  return /^[a-z0-9-]{3,40}$/.test(orgId.trim().toLowerCase());
}

export type PulseInput = { orgId: string; mood: number; stress: number };
const PULSE_QUEUE_KEY = 'ovisphere.office.pulse.v1';

export async function sendOfficePulse(
  input: PulseInput,
  baseUrl: string = apiBaseUrl(),
): Promise<'sent' | 'offline' | 'no-server' | 'invalid'> {
  const orgId = input.orgId.trim().toLowerCase();
  const mood = Math.round(input.mood);
  const stress = Math.round(input.stress);
  if (!isValidOrgId(orgId) || mood < 1 || mood > 5 || stress < 1 || stress > 5) return 'invalid';
  const { secureGetJson, secureSetJson } = await import('@/lib/secure-store');
  const queueRaw = await secureGetJson<unknown>(PULSE_QUEUE_KEY).catch(() => null);
  const queue: PulseInput[] = Array.isArray(queueRaw)
    ? (queueRaw as PulseInput[]).filter(
        (item) => item && typeof item.orgId === 'string' && typeof item.mood === 'number' && typeof item.stress === 'number',
      )
    : [];
  queue.push({ orgId, mood, stress });
  if (!baseUrl) {
    await secureSetJson(PULSE_QUEUE_KEY, queue.slice(-50));
    return 'no-server';
  }
  let remaining: PulseInput[] = [];
  let anySent = false;
  for (const item of queue.slice(-50)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10_000);
      const response = await fetch(`${baseUrl}/v1/office/checkins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (response.status === 201) anySent = true;
      else remaining.push(item);
    } catch {
      remaining.push(item);
    }
  }
  await secureSetJson(PULSE_QUEUE_KEY, remaining);
  return anySent ? 'sent' : 'offline';
}

export type PulseAggregate = {
  suppressed: boolean;
  k: number;
  count: number | null;
  avgMood: number | null;
  avgStress: number | null;
};

export async function fetchOfficeAggregate(
  orgId: string,
  baseUrl: string = apiBaseUrl(),
): Promise<PulseAggregate | 'no-server' | 'offline' | 'invalid'> {
  const id = orgId.trim().toLowerCase();
  if (!isValidOrgId(id)) return 'invalid';
  if (!baseUrl) return 'no-server';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    const response = await fetch(`${baseUrl}/v1/office/${encodeURIComponent(id)}/aggregate`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!response.ok) return 'offline';
    const data = (await response.json()) as Partial<PulseAggregate>;
    if (data.suppressed) {
      return { suppressed: true, k: Number(data.k) || 20, count: null, avgMood: null, avgStress: null };
    }
    return {
      suppressed: false,
      k: Number(data.k) || 20,
      count: Number(data.count) || 0,
      avgMood: Number(data.avgMood) || 0,
      avgStress: Number(data.avgStress) || 0,
    };
  } catch {
    return 'offline';
  }
}
