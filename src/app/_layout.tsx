import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import {
  NotoSansBengali_400Regular,
  NotoSansBengali_600SemiBold,
  NotoSansBengali_700Bold,
} from '@expo-google-fonts/noto-sans-bengali';
import {
  NotoSansDevanagari_400Regular,
  NotoSansDevanagari_600SemiBold,
  NotoSansDevanagari_700Bold,
} from '@expo-google-fonts/noto-sans-devanagari';
import { router, Stack, usePathname, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import i18n from '@/i18n';
import { AppNav, CHROME_ROUTES } from '@/components/app-nav';
import { DecoyHome } from '@/components/decoy-home';
import { PinLock } from '@/components/pin-lock';
import { isFeatureEnabled } from '@/features/flags';
import { CycleDataProvider } from '@/state/cycle-data';
import { GardenProvider } from '@/state/garden';
import { ProfilesProvider } from '@/state/profiles';
import { listenForSyncNotification } from '@/lib/sync-link';
import { SettingsProvider, useSettings } from '@/state/settings';
import { layout } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

void SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { settings, hydrated, isLocked, isDecoy } = useSettings();
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const ready = fontsReady && hydrated;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  useEffect(() => {
    if (!settings.onboarded) return;
    return listenForSyncNotification(() => router.push('/sync'));
  }, [settings.onboarded]);

  if (!ready) return null;
  if (isDecoy && settings.onboarded && isFeatureEnabled('disguiseMode')) return <DecoyHome />;

  const wide = width >= layout.railBreakpoint;
  const showChrome = settings.onboarded && CHROME_ROUTES.includes(pathname);

  return (
    <View style={[styles.root, { flexDirection: wide ? 'row' : 'column', backgroundColor: colors.bg }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {showChrome && wide ? <AppNav /> : null}
      <View style={styles.content}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bg },
          }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          <Stack.Screen name="today" options={{ animation: 'fade' }} />
          <Stack.Screen name="explore" options={{ animation: 'fade' }} />
          <Stack.Screen name="garden" />
          <Stack.Screen name="calendar" options={{ animation: 'fade' }} />
          <Stack.Screen name="more" options={{ animation: 'fade' }} />
          <Stack.Screen name="kitchen" />
          <Stack.Screen name="recipe/[id]" />
          <Stack.Screen name="games" />
          <Stack.Screen name="care" />
          <Stack.Screen name="health-import" />
          <Stack.Screen name="trackers" />
          <Stack.Screen name="planner" />
          <Stack.Screen name="tools" />
          <Stack.Screen name="tool/[section]" />
          <Stack.Screen name="office" />
          <Stack.Screen name="community" />
          <Stack.Screen name="profiles" />
          <Stack.Screen name="backup" />
          <Stack.Screen name="sync" />
          <Stack.Screen name="reminders" />
          <Stack.Screen name="report" />
          <Stack.Screen name="warning-signs" />
          <Stack.Screen name="share-signal" />
          <Stack.Screen name="learn" />
          <Stack.Screen name="privacy" />
          <Stack.Screen name="about" />
        </Stack>
      </View>
      {showChrome && !wide ? <AppNav /> : null}
      {isLocked ? (
        <View style={[styles.lockOverlay, { backgroundColor: colors.bg }]}>
          <PinLock />
        </View>
      ) : null}
    </View>
  );
}

// Route-level error boundary: one broken screen shows a friendly message and
// keeps saved data (all data lives in local storage, not in screen state).
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.boundary}>
      <Text style={styles.boundaryTitle}>{i18n.t('common.errorTitle')}</Text>
      <Text style={styles.boundaryBody}>{i18n.t('common.errorBody')}</Text>
      <Pressable
        accessibilityRole="button"
        testID="error-retry"
        onPress={() => void retry()}
        style={styles.boundaryButton}>
        <Text style={styles.boundaryButtonText}>{i18n.t('common.retry')}</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    NotoSansBengali_400Regular,
    NotoSansBengali_600SemiBold,
    NotoSansBengali_700Bold,
    NotoSansDevanagari_400Regular,
    NotoSansDevanagari_600SemiBold,
    NotoSansDevanagari_700Bold,
  });

  return (
    <SafeAreaProvider>
      <ProfilesProvider>
        <SettingsProvider>
          <CycleDataProvider>
            <GardenProvider>
              <RootNavigator fontsReady={fontsLoaded || Boolean(fontError)} />
            </GardenProvider>
          </CycleDataProvider>
        </SettingsProvider>
      </ProfilesProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boundary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
    backgroundColor: '#FBF5EE',
  },
  boundaryTitle: { fontSize: 24, fontWeight: '700', color: '#2B1B26', textAlign: 'center' },
  boundaryBody: { fontSize: 18, color: '#5E4C58', textAlign: 'center', lineHeight: 27 },
  boundaryButton: {
    marginTop: 8,
    minHeight: 48,
    paddingHorizontal: 24,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#8C2F55',
  },
  boundaryButtonText: { fontSize: 18, fontWeight: '600', color: '#FFFFFF' },
  root: { flex: 1 },
  content: { flex: 1 },
  lockOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 20, elevation: 20 },
});
