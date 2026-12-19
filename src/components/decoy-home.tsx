import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ALL_RECIPES } from '@/features/kitchen/data';
import { localize } from '@/features/kitchen/filters';
import { useT } from '@/i18n/use-t';
import { useSettings } from '@/state/settings';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppButton } from './app-button';
import { AppText } from './app-text';
import { Card } from './card';

/** Decoy view: a harmless recipe-only list. It shows no health data. */
export function DecoyHome() {
  const t = useT();
  const { colors, language } = useTheme();
  const { lock } = useSettings();
  const recipes = ALL_RECIPES.slice(0, 8);
  return (
    <SafeAreaView
      testID="decoy-screen"
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.inner}>
        <AppText variant="title">{t('decoy.title')}</AppText>
        <AppText variant="body" color="textMuted">
          {t('decoy.subtitle')}
        </AppText>
        {recipes.map((recipe) => (
          <Card key={recipe.id} style={styles.card}>
            <AppText variant="bodyStrong">{localize(recipe.title, language)}</AppText>
            <AppText variant="small" color="textMuted">
              {t('kitchen.minutes', { count: recipe.time_minutes })}
            </AppText>
          </Card>
        ))}
        <AppButton testID="decoy-exit" label={t('decoy.exit')} variant="secondary" onPress={lock} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  inner: { flex: 1, padding: spacing.xl, gap: spacing.sm, maxWidth: 720, width: '100%', alignSelf: 'center' },
  card: { padding: spacing.md, gap: 2 },
});
