# Google Play Checklist (draft for human submission)

Last updated: 21 December 2026. Play Console requirements change; verify on the official pages linked below before submitting.

## Requirements that apply to a new personal developer account (2026)

1. **Closed testing before production:** personal accounts created after 13 November 2023 must run a closed test with **at least 12 testers opted in continuously for 14 days** before applying for production access. Testers who opt out do not count, and the 14 days must be consecutive. Internal testing is optional; open testing comes after production access. Source: <https://support.google.com/googleplay/android-developer/answer/14151465>.
2. **Health apps declaration:** required for every app on Play (including closed testing and apps with no health features). Ovisphere must declare period tracking / fitness & wellness categories and provide the privacy policy. Source: <https://support.google.com/googleplay/android-developer/answer/14738291> and <https://support.google.com/googleplay/android-developer/answer/13996367>.
3. **Personal account + health apps caveat:** Play policy requires an **Organization account** for "Health apps, such as Medical apps and Human Subjects Research apps". Google's wording is not fully clear for non-medical wellness/period trackers. Verify in Play Console or with Play support before committing; be ready to switch to an Organization account. Source: <https://support.google.com/googleplay/android-developer/answer/10788890>.
4. **Data safety form:** required and must match this app and the privacy policy. On-device-only data is not "collected". Ovisphere's cloud vault is end-to-end encrypted (server cannot read the ciphertext); push token and rate-limit hashes are not health data. Do not claim "all data encrypted in transit" unless every connection uses HTTPS. Source: <https://support.google.com/googleplay/android-developer/answer/10787469>.
5. **Target audience:** select **13+ / 18+** groups that match the app; **the app is not for children under 13**. Do not select any group under 13. Under-18 users get no community, chat, public sharing or ads (those modules are off in the release). Source: <https://support.google.com/googleplay/android-developer/answer/9867159>.
6. **Store assets:** 512×512 app icon (32-bit PNG with alpha, max 1024 KB), 1024×500 feature graphic, at least 2 phone screenshots (max dimension 2.3× min), short description ≤80 characters, full description ≤4,000 characters, active public privacy-policy URL (not a PDF, not geofenced). Sources: <https://support.google.com/googleplay/android-developer/answer/9866151>, <https://support.google.com/googleplay/android-developer/answer/9859455>.

## Data safety answers (draft)

| Question | Draft answer |
|---|---|
| Does the app collect or share user data? | Health and fitness data is processed **on device only** by default and is not collected by us. If the user turns on Cloud sync, encrypted app data and a push token are sent to our server. Declare Health info / Fitness info and App info & performance only if Play's definitions require it for the encrypted sync copy; the server cannot read the health text. No ads, no analytics, no data selling. |
| Is data encrypted in transit? | Yes (HTTPS only; cleartext HTTP is blocked in the Android build). |
| Can users request deletion? | Yes: delete local data by deleting the app/clearing browser data; delete the cloud copy in More → Sync; contact support for help. |
| Is data shared with third parties? | No. Firebase Cloud Messaging is used for push delivery; payloads contain no health data. Supabase/Render host the encrypted vault. |
| Children under 13? | No, app is not directed to children under 13. |
| Security practices | PIN is PBKDF2-SHA256 hashed; backups and sync are AES-256-GCM encrypted on device; Android screenshots/recents are blocked with FLAG_SECURE. |

## Health apps declaration notes

- App category: fitness / wellbeing and period tracking. Not a medical device, no diagnosis or treatment claims, no Health Connect permissions requested.
- Medical disclaimer shown in onboarding, About, Terms, and on health screens.
- Health content shows a visible draft label until reviewed by a doctor; recipe/tracker/game/community/office modules are disabled in production.
- Emergency wording points to local emergency help and says "consider talking to a doctor".

## Content rating notes

- No violence, sexual content, gambling, drugs or user-to-user chat in the release build (community/chat modules disabled).
- Reference to menstrual health and wellbeing only. Complete the IARC questionnaire honestly; expect a mature/teen-appropriate rating because of health/period content, not adult content.

## Target audience

- Primary: adults 18+; teens 13–17 may use the core notebook. **Not for children under 13.**
- No ads, no public sharing, no chat for users under 18.

## Screenshots (existing files in `docs/screenshots/`)

- Phone: `04-today-phone.png`, `05-calendar-phone.png`, `06-more-phone.png`, `01-onboarding-language.png`, `09-pin-lock.png`, `34-pin-lockout.png`
- Extra if useful: `12-today-phone.png` / other route screenshots in `docs/screenshots/`. Use current production-build screenshots before submission (the app hides disabled modules now).

## Store listing text (draft, no medical claims)

### English

- **Title (≤30):** Ovisphere (9)
- **Short description (≤80):** Private period tracker and wellness notes. No ads. No tracking. (66)
- **Full description:** Ovisphere is a free, private notebook for your period and daily wellbeing. Log your period dates on a simple calendar, keep a short daily check-in and see an estimated range for your next period. Reminders, an encrypted backup, an optional encrypted cloud copy and a plain-language doctor report help you keep your own notes in one place. Your notes stay on your phone unless you choose cloud sync; cloud sync encrypts your data on the phone before upload, so the server cannot read your notes. There is no account, no ads and no tracking code. Set an optional PIN with attempt lockout to keep the app private on a shared phone. Ovisphere is a wellness tool, not a medical device. It does not diagnose or treat any condition and is not birth control. Health text is marked as draft until reviewed, and some modules are not yet enabled. Consider talking to a doctor about your health. For emergencies, use local emergency services. Not for children under 13. Support: support@ovisphere.app (placeholder).
- **Privacy policy:** `https://ovisphere.pages.dev/privacy-policy.html`

### Bengali

- **শিরোনাম:** Ovisphere
- **সংক্ষিপ্ত বর্ণনা:** ব্যক্তিগত মাসিক ট্র্যাকার ও সুস্থতার নোট। বিজ্ঞাপন নেই, ট্র্যাকিং নেই।
- **পূর্ণ বর্ণনা:** Ovisphere একটি বিনামূল্যের, ব্যক্তিগত মাসিক ও দৈনন্দিন সুস্থতার নোটবুক। সহজ ক্যালেন্ডারে মাসিকের তারিখ লিখুন, প্রতিদিনের ছোট চেক-ইন রাখুন এবং পরের মাসিকের আনুমানিক সময় দেখুন। রিমাইন্ডার, এনক্রিপ্টেড ব্যাকআপ, ঐচ্ছিক এনক্রিপ্টেড ক্লাউড কপি ও সহজ ভাষার ডাক্তার রিপোর্ট আপনার নোট এক জায়গায় রাখে। ক্লাউড সিঙ্ক না বেছে নিলে নোট ফোনেই থাকে; সিঙ্কে আপলোডের আগে ফোনেই তথ্য এনক্রিপ্ট হয়, তাই সার্ভার নোট পড়তে পারে না। অ্যাকাউন্ট, বিজ্ঞাপন বা ট্র্যাকিং নেই। Ovisphere সুস্থতার সহায়ক, চিকিৎসা যন্ত্র নয়। এটি কোনো রোগ নির্ণয় বা চিকিৎসা করে না এবং জন্মনিয়ন্ত্রণ নয়। স্বাস্থ্য লেখা যাচাই না হওয়া পর্যন্ত খসড়া হিসেবে চিহ্নিত; কিছু মডিউল এখনো বন্ধ। স্বাস্থ্য নিয়ে দুশ্চিন্তা থাকলে ডাক্তারের সঙ্গে কথা বলার কথা ভাবুন। জরুরি অবস্থায় স্থানীয় জরুরি সাহায্য নিন। ১৩ বছরের কম শিশুদের জন্য নয়। সহায়তা: support@ovisphere.app (প্লেসহোল্ডার)।

### Hindi

- **शीर्षक:** Ovisphere
- **संक्षिप्त विवरण:** निजी पीरियड ट्रैकर और सेहत की नोटबुक। विज्ञापन नहीं, ट्रैकिंग नहीं।
- **पूरा विवरण:** Ovisphere एक मुफ़्त, निजी पीरियड और रोज़ की सेहत की नोटबुक है। आसान कैलेंडर पर पीरियड की तारीखें दर्ज करें, रोज़ का छोटा चेक-इन रखें और अगले पीरियड का अनुमानित समय देखें। रिमाइंडर, एन्क्रिप्टेड बैकअप, वैकल्पिक एन्क्रिप्टेड क्लाउड कॉपी और आसान भाषा की डॉक्टर रिपोर्ट आपके नोट्स एक जगह रखती हैं। क्लाउड सिंक न चुनने पर नोट्स फ़ोन में ही रहते हैं; सिंक में अपलोड से पहले फ़ोन पर डेटा एन्क्रिप्ट होता है, इसलिए सर्वर नोट्स नहीं पढ़ सकता। कोई खाता, विज्ञापन या ट्रैकिंग नहीं है। Ovisphere सेहत का सहायक है, चिकित्सा उपकरण नहीं। यह किसी बीमारी को नहीं पहचानता या इलाज नहीं करता और गर्भनिरोधक नहीं है। स्वास्थ्य टेक्स्ट समीक्षा तक मसौदा चिह्नित हैं; कुछ मॉड्यूल अभी बंद हैं। सेहत की चिंता हो तो डॉक्टर से बात करने पर विचार करें। आपातकाल में स्थानीय आपातकालीन मदद लें। 13 वर्ष से कम बच्चों के लिए नहीं। सहायता: support@ovisphere.app (प्लेसहोल्डर)।

## Submission notes

- Upload the signed AAB (`android/app/build/outputs/bundle/release/app-release.aab`).
- Keep the upload keystore and password in a safe backup; Play needs the same signing key for every update.
- Privacy policy URL must be live first (`/privacy-policy.html`), plus `/terms.html` and `/support.html`.
- Complete closed testing with 12+ testers for 14 consecutive days before applying for production.
