import Constants from 'expo-constants';

export const PRIVACY_POLICY_URL =
  (Constants.expoConfig?.extra?.privacyPolicyUrl as string | undefined) ??
  'https://ovisphere.pages.dev/privacy-policy.html';

export const TERMS_URL = 'https://ovisphere.pages.dev/terms.html';
export const SUPPORT_URL = 'https://ovisphere.pages.dev/support.html';
export const SUPPORT_EMAIL = 'support@ovisphere.app';
