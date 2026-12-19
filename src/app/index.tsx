import { Redirect } from 'expo-router';

import { useSettings } from '@/state/settings';

export default function Index() {
  const { settings, hydrated } = useSettings();
  if (!hydrated) return null;
  return <Redirect href={settings.onboarded ? '/today' : '/onboarding'} />;
}
