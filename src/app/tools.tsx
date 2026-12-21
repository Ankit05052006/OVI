import { router } from 'expo-router';

import { withFeatureGate } from '@/components/feature-gate';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const TOOLS: { section: string; titleKey: TranslationKey; testID: string }[] = [
  { section: 'remedies', titleKey: 'tools.remedies', testID: 'tool-remedies' },
  { section: 'bazaar', titleKey: 'tools.bazaar', testID: 'tool-bazaar' },
  { section: 'schemes', titleKey: 'tools.schemes', testID: 'tool-schemes' },
  { section: 'savings', titleKey: 'tools.savings', testID: 'tool-savings' },
  { section: 'passport', titleKey: 'tools.passport', testID: 'tool-passport' },
  { section: 'products', titleKey: 'tools.products', testID: 'tool-products' },
  { section: 'routines', titleKey: 'tools.routines', testID: 'tool-routines' },
];

function ToolsHubScreen() {
  const t = useT();
  const { colors } = useTheme();
  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('tools.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('tools.subtitle')}
      </AppText>
      <Card tone="soft" style={styles.notice}>
        <AppText variant="small" color="textMuted">
          {t('tools.disclaimer')}
        </AppText>
      </Card>
      {TOOLS.map((tool) => (
        <Pressable
          key={tool.section}
          testID={tool.testID}
          accessibilityRole="button"
          accessibilityLabel={t(tool.titleKey)}
          onPress={() => router.push({ pathname: '/tool/[section]', params: { section: tool.section } })}
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
          <Card style={styles.row}>
            <View style={[styles.dot, { backgroundColor: colors.accentSoft }]} />
            <AppText variant="bodyStrong" style={styles.flex}>
              {t(tool.titleKey)}
            </AppText>
            <ChevronRight size={20} color={colors.textMuted} />
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

export default withFeatureGate('moreTools', ToolsHubScreen);

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.md },
  notice: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, marginBottom: spacing.sm },
  dot: { width: 14, height: 14, borderRadius: radius.pill },
  flex: { flex: 1 },
});
