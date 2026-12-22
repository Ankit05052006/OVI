// Adds M9 health import text (en/bn/hi) and review metadata for care.* and healthImport.*.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const keys = {
  'healthImport.open': ['Health import', 'স্বাস্থ্য আমদানি', 'स्वास्थ्य आयात'],
  'healthImport.openBody': ['Bring steps, sleep and heart rate from your device into one private place.', 'ডিভাইস থেকে পদক্ষেপ, ঘুম ও হৃদস্পন্দন এক ব্যক্তিগত জায়গায় আনুন।', 'डिवाइस से कदम, नींद और धड़कन एक निजी जगह लाएँ।'],
  'healthImport.title': ['Health import', 'স্বাস্থ্য আমদানি', 'स्वास्थ्य आयात'],
  'healthImport.intro': ['Read health data from your device when the health module is linked. Data stays on this phone, encrypted.', 'স্বাস্থ্য মডিউল যুক্ত থাকলে ডিভাইস থেকে স্বাস্থ্য ডেটা পড়ুন। ডেটা এই ফোনেই এনক্রিপ্ট করে থাকে।', 'स्वास्थ्य मॉड्यूल जुड़ा हो तो डिवाइस से स्वास्थ्य डेटा पढ़ें। डेटा इसी फ़ोन में एन्क्रिप्ट होकर रहता है।'],
  'healthImport.privacy': ['Imported readings stay on this phone in encrypted storage. They are never sent to the server, analytics or notifications.', 'আমদানি করা রিডিং এই ফোনের এনক্রিপ্ট করা স্টোরেজে থাকে। এগুলি কখনও সার্ভার, অ্যানালিটিক্স বা নোটিফিকেশনে পাঠানো হয় না।', 'आयातित रीडिंग इसी फ़ोन के एन्क्रिप्टेड स्टोरेज में रहती हैं। ये कभी सर्वर, एनालिटिक्स या नोटिफिकेशन में नहीं भेजी जातीं।'],
  'healthImport.deviceTitle': ['From your device', 'আপনার ডিভাইস থেকে', 'आपके डिवाइस से'],
  'healthImport.deviceBody': ['Uses Health Connect on Android and HealthKit on iPhone. This needs a development build with the health module.', 'অ্যান্ড্রয়েডে Health Connect ও আইফোনে HealthKit ব্যবহার করে। এর জন্য স্বাস্থ্য মডিউলসহ একটি ডেভেলপমেন্ট বিল্ড দরকার।', 'एंड्रॉइड पर Health Connect और आईफ़ोन पर HealthKit इस्तेमाल करता है। इसके लिए स्वास्थ्य मॉड्यूल वाला डेवलपमेंट बिल्ड चाहिए।'],
  'healthImport.connect': ['Import from device', 'ডিভাইস থেকে আনুন', 'डिवाइस से आयात करें'],
  'healthImport.reasonWeb': ['Device import is not available in the web preview. Add a reading by hand below.', 'ওয়েব প্রিভিউতে ডিভাইস আমদানি নেই। নিচে হাতে একটি রিডিং যোগ করুন।', 'वेब प्रीव्यू में डिवाइस आयात उपलब्ध नहीं है। नीचे हाथ से रीडिंग जोड़ें।'],
  'healthImport.reasonMissing': ['The device health module is not linked in this build. Add a reading by hand below, or use a development build with Health Connect or HealthKit.', 'এই বিল্ডে ডিভাইস স্বাস্থ্য মডিউল যুক্ত নেই। নিচে হাতে রিডিং যোগ করুন, বা Health Connect/HealthKitসহ ডেভেলপমেন্ট বিল্ড ব্যবহার করুন।', 'इस बिल्ड में डिवाइस स्वास्थ्य मॉड्यूल जुड़ा नहीं है। नीचे हाथ से रीडिंग जोड़ें, या Health Connect/HealthKit वाला डेवलपमेंट बिल्ड इस्तेमाल करें।'],
  'healthImport.reasonDenied': ['Permission was not given. Nothing was imported.', 'অনুমতি দেওয়া হয়নি। কিছুই আমদানি হয়নি।', 'अनुमति नहीं दी गई। कुछ भी आयात नहीं हुआ।'],
  'healthImport.reasonEmpty': ['No new readings were found for the last 7 days.', 'গত ৭ দিনে নতুন কোনো রিডিং পাওয়া যায়নি।', 'पिछले 7 दिनों में कोई नई रीडिंग नहीं मिली।'],
  'healthImport.imported': ['{count} readings imported and saved on this phone.', '{count}টি রিডিং আমদানি করে এই ফোনে সংরক্ষণ করা হয়েছে।', '{count} रीडिंग आयात कर इस फ़ोन में सहेजी गईं।'],
  'healthImport.importError': ['The device health module could not be read. Try again later.', 'ডিভাইস স্বাস্থ্য মডিউল পড়া যায়নি। পরে আবার চেষ্টা করুন।', 'डिवाइस स्वास्थ्य मॉड्यूल नहीं पढ़ा जा सका। बाद में फिर कोशिश करें।'],
  'healthImport.manualTitle': ['Add a reading by hand', 'হাতে একটি রিডিং যোগ করুন', 'हाथ से रीडिंग जोड़ें'],
  'healthImport.manualBody': ["Use this when device import is not available. Enter today's value.", 'ডিভাইস আমদানি না থাকলে এটি ব্যবহার করুন। আজকের মান লিখুন।', 'डिवाइस आयात उपलब्ध न हो तो यह करें। आज का मान लिखें।'],
  'healthImport.metric.steps': ['Steps', 'পদক্ষেপ', 'कदम'],
  'healthImport.metric.sleep': ['Sleep (minutes)', 'ঘুম (মিনিট)', 'नींद (मिनट)'],
  'healthImport.metric.heartRate': ['Heart rate (bpm)', 'হৃদস্পন্দন (bpm)', 'धड़कन (bpm)'],
  'healthImport.metric.exercise': ['Exercise (minutes)', 'ব্যায়াম (মিনিট)', 'व्यायाम (मिनट)'],
  'healthImport.valuePlaceholder': ['Number', 'সংখ্যা', 'संख्या'],
  'healthImport.add': ['Save reading', 'রিডিং সংরক্ষণ', 'रीडिंग सहेजें'],
  'healthImport.invalid': ['Enter a whole number between {min} and {max}.', '{min} থেকে {max}-এর মধ্যে একটি পূর্ণ সংখ্যা লিখুন।', '{min} और {max} के बीच पूर्ण संख्या लिखें।'],
  'healthImport.saved': ['Reading saved on this phone.', 'রিডিং এই ফোনে সংরক্ষিত হয়েছে।', 'रीडिंग इस फ़ोन में सहेजी गई।'],
  'healthImport.summaryTitle': ['Your readings', 'আপনার রিডিং', 'आपकी रीडिंग'],
  'healthImport.sumSteps': ['Steps total', 'মোট পদক্ষেপ', 'कुल कदम'],
  'healthImport.sumSleep': ['Average sleep', 'গড় ঘুম', 'औसत नींद'],
  'healthImport.sumHeart': ['Latest heart rate', 'সর্বশেষ হৃদস্পন্দন', 'हाल की धड़कन'],
  'healthImport.sumExercise': ['Exercise total', 'মোট ব্যায়াম', 'कुल व्यायाम'],
  'healthImport.empty': ['No readings yet. Import from your device or add one by hand.', 'এখনও কোনো রিডিং নেই। ডিভাইস থেকে আনুন বা হাতে যোগ করুন।', 'अभी कोई रीडिंग नहीं। डिवाइस से आयात करें या हाथ से जोड़ें।'],
  'healthImport.readingsTitle': ['Saved readings', 'সংরক্ষিত রিডিং', 'सहेजी गई रीडिंग'],
  'healthImport.clear': ['Delete imported data', 'আমদানি করা ডেটা মুছুন', 'आयात किया डेटा मिटाएँ'],
  'healthImport.cleared': ['All readings were deleted from this phone.', 'সব রিডিং এই ফোন থেকে মুছে ফেলা হয়েছে।', 'सभी रीडिंग इस फ़ोन से मिटा दी गईं।'],
  'healthImport.notMedical': ['These readings are for your own tracking, not a medical record or diagnosis. Consider talking to a doctor about your health.', 'এই রিডিংগুলি নিজের ট্র্যাকিংয়ের জন্য, চিকিৎসা রেকর্ড বা রোগনির্ণয় নয়। স্বাস্থ্য নিয়ে ডাক্তারের সঙ্গে কথা ভাবুন।', 'ये रीडिंग अपनी निगरानी के लिए हैं, चिकित्सा रिकॉर्ड या निदान नहीं। अपनी सेहत पर डॉक्टर से बात करने पर विचार करें।'],
};

const langs = ['en', 'bn', 'hi'];
for (let i = 0; i < langs.length; i += 1) {
  const path = join(root, 'src', 'i18n', 'locales', `${langs[i]}.json`);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  for (const [key, values] of Object.entries(keys)) data[key] = values[i];
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log('updated', langs[i], Object.keys(data).length);
}

const metaPath = join(root, 'content', 'health-text.json');
const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
const en = JSON.parse(readFileSync(join(root, 'src', 'i18n', 'locales', 'en.json'), 'utf8'));
const reviewed = { needs_review: true, reviewed_by: null, reviewed_on: null };
let added = 0;
for (const key of Object.keys(en)) {
  const surface = key.split('.')[0];
  if (surface !== 'care' && surface !== 'healthImport') continue;
  if (meta.strings[key]) continue;
  meta.strings[key] = { surface, en: { ...reviewed }, bn: { ...reviewed }, hi: { ...reviewed } };
  added += 1;
}
meta.updated_on = '2026-12-22';
writeFileSync(metaPath, JSON.stringify(meta, null, 2).replace(/\n/g, '\r\n'), 'utf8');
console.log('health-text strings', Object.keys(meta.strings).length, 'added', added);
