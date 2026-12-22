import { router } from 'expo-router';
import {
  Activity,
  Bell,
  BookOpen,
  CalendarRange,
  ChefHat,
  ChevronRight,
  CloudUpload,
  Download,
  FileText,
  Gamepad2,
  Heart,
  HeartPulse,
  Info,
  Leaf,
  Send,
  ShieldCheck,
  TriangleAlert,
  Users,
  Wrench,
} from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { OviGuide } from '@/components/ovi-guide';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { isFeatureEnabled } from '@/features/flags';
import {
  availableExploreModules,
  forYouModules,
  orderExploreModules,
  type ExploreModuleId,
} from '@/features/explore/explore';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const ICONS: Record<ExploreModuleId, typeof Leaf> = {
  kitchen: ChefHat,
  garden: Leaf,
  games: Gamepad2,
  care: Heart,
  'health-import': Activity,
  learn: BookOpen,
  trackers: HeartPulse,
  planner: CalendarRange,
  tools: Wrench,
  reminders: Bell,
  office: FileText,
  community: Users,
  report: FileText,
  'warning-signs': TriangleAlert,
  'share-signal': Send,
  sync: CloudUpload,
  backup: Download,
  profiles: ShieldCheck,
};

export default function ExploreScreen() {
  const t = useT();
  const { colors } = useTheme();
  const { settings } = useSettings();
  const ordered = useMemo(() => {
    const modules = availableExploreModules();
    return orderExploreModules(modules, settings.lifeStage);
  }, [settings.lifeStage]);
  const { forYou, more } = forYouModules(ordered, settings.lifeStage);

  const renderCard = (module: (typeof ordered)[number]) => {
    const Icon = ICONS[module.id] ?? Info;
    return (
      <Pressable
        key={module.id}
        testID={`explore-${module.id}`}
        accessibilityRole="button"
        accessibilityLabel={t(module.titleKey as TranslationKey)}
        onPress={() => router.push(module.href as never)}
        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: colors.accentSoft }]}>
              <Icon size={26} color={colors.onAccentSoft} />
            </View>
            <View style={styles.flex}>
              <AppText variant="heading">{t(module.titleKey as TranslationKey)}</AppText>
              <AppText variant="small" color="textMuted">
                {t(module.bodyKey as TranslationKey)}
              </AppText>
            </View>
            <ChevronRight size={22} color={colors.textMuted} />
          </View>
        </Card>
      </Pressable>
    );
  };

  const showSections = settings.lifeStage.length > 0;

  return (
    <Screen>
      <AppText variant="title">{t('explore.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('explore.subtitle')}
      </AppText>
      {isFeatureEnabled('oviGuide') ? (
        <OviGuide messageKey="ovi.explore" quiet={settings.oviQuiet} testID="explore-ovi" />
      ) : null}

      {showSections ? (
        <>
          <AppText variant="smallStrong" color="primary" style={styles.section}>
            {t('explore.forYou')}
          </AppText>
          {forYou.map(renderCard)}
          {more.length > 0 ? (
            <>
              <AppText variant="smallStrong" color="primary" style={styles.section}>
                {t('explore.all')}
              </AppText>
              {more.map(renderCard)}
            </>
          ) : null}
        </>
      ) : (
        <>
          <AppText variant="smallStrong" color="primary" style={styles.section}>
            {t('explore.all')}
          </AppText>
          {forYou.map(renderCard)}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.lg },
  section: { marginTop: spacing.md, marginBottom: spacing.sm },
  card: { padding: spacing.lg, marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1, gap: 2 },
});
