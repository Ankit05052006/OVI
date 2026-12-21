import Constants from 'expo-constants';

export const PRIVACY_POLICY_URL =
  (Constants.expoConfig?.extra?.privacyPolicyUrl as string | undefined) ??
  'https://ovisphere.pages.dev/privacy';
