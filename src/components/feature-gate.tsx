import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

import { type FeatureFlag, isFeatureEnabled } from '@/features/flags';
import { useT } from '@/i18n/use-t';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';
import { BackRow } from './back-row';
import { Card } from './card';
import { Screen } from './screen';

/** Shown when a disabled feature route is opened directly. */
export function ComingSoonScreen() {
  const t = useT();
  const { colors } = useTheme();
  return (
    <Screen>
      <BackRow />
      <View style={styles.wrap} testID="coming-soon">
        <AppText variant="title" center>
          {t('common.soon')}
        </AppText>
        <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AppText variant="body" color="textMuted" center>
            {t('common.soonBody')}
          </AppText>
        </Card>
      </View>
    </Screen>
  );
}

export function withFeatureGate<P extends object>(flag: FeatureFlag, Component: ComponentType<P>) {
  function Gated(props: P) {
    if (!isFeatureEnabled(flag)) return <ComingSoonScreen />;
    return <Component {...props} />;
  }
  Gated.displayName = `Gated(${Component.displayName ?? Component.name ?? flag})`;
  return Gated;
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', gap: spacing.lg },
  card: { padding: spacing.xl },
});
