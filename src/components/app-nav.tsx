import { router, usePathname } from 'expo-router';
import { CalendarDays, Compass, Lock, Menu, Sun } from 'lucide-react-native';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { layout, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';
import { OviMark } from './wordmark';

type NavHref = '/today' | '/explore' | '/calendar' | '/more';

export const NAV_TABS: { href: NavHref; labelKey: TranslationKey; Icon: typeof Sun }[] = [
  { href: '/today', labelKey: 'tabs.today', Icon: Sun },
  { href: '/explore', labelKey: 'tabs.explore', Icon: Compass },
  { href: '/calendar', labelKey: 'tabs.calendar', Icon: CalendarDays },
  { href: '/more', labelKey: 'tabs.more', Icon: Menu },
];

export const CHROME_ROUTES: string[] = NAV_TABS.map((tab) => tab.href);

export function AppNav() {
  const t = useT();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const wide = width >= layout.railBreakpoint;

  return (
    <View
      style={[
        wide ? styles.rail : styles.bottomBar,
        wide
          ? {
              backgroundColor: colors.surface,
              borderRightColor: colors.border,
              paddingTop: insets.top + spacing.xl,
              paddingBottom: spacing.xl,
            }
          : {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              paddingBottom: Math.max(insets.bottom, spacing.sm),
            },
      ]}>
      {wide ? (
        <View style={styles.brand}>
          <OviMark size={40} />
          <AppText variant="heading">Ovisphere</AppText>
        </View>
      ) : null}
      {NAV_TABS.map(({ href, labelKey, Icon }) => {
        const focused = pathname === href;
        const tint = focused ? colors.onPrimarySoft : colors.textMuted;
        return (
          <Pressable
            key={href}
            accessibilityRole="button"
            accessibilityLabel={t(labelKey)}
            accessibilityState={{ selected: focused }}
            testID={`tab-${href.slice(1)}`}
            onPress={() => {
              if (!focused) router.replace(href);
            }}
            style={({ pressed }) => [
              wide ? styles.railItem : styles.bottomItem,
              { backgroundColor: focused ? colors.primarySoft : 'transparent', opacity: pressed ? 0.8 : 1 },
            ]}>
            <Icon size={24} color={tint} strokeWidth={2} />
            <AppText variant={focused ? 'smallStrong' : 'small'} color={focused ? 'onPrimarySoft' : 'textMuted'}>
              {t(labelKey)}
            </AppText>
          </Pressable>
        );
      })}
      {wide ? (
        <View style={[styles.railNote, { borderTopColor: colors.border }]}>
          <Lock size={18} color={colors.textMuted} />
          <AppText variant="small" color="textMuted">
            {t('today.privateBadge')}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    width: layout.railWidth,
    borderRightWidth: 1,
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  bottomBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xxl,
  },
  railItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  bottomItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 56,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  railNote: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderTopWidth: 1,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
});
