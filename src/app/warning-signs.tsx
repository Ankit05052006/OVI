import { useMemo } from 'react';

import { DraftNotice } from '@/components/draft-notice';
import { withFeatureGate } from '@/components/feature-gate';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { toISODate } from '@/lib/dates';
import { findWarningFlags, type WarningFlag } from '@/lib/warning-signs';
import { useCycleData } from '@/state/cycle-data';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const SIGNS: TranslationKey[] = [
  'warning.sign1',
  'warning.sign2',
  'warning.sign3',
  'warning.sign4',
  'warning.sign5',
  'warning.sign6',
  'warning.sign7',
];

const FLAG_KEYS: Record<WarningFlag, TranslationKey> = {
  longPeriod: 'warning.longPeriod',
  heavyFlow: 'warning.heavyFlow',
};

function WarningSignsScreen() {
  const t = useT();
  const { colors } = useTheme();
  const { cycles, entries } = useCycleData();
  const todayISO = toISODate(new Date());
  const flags = useMemo(
    () => findWarningFlags(cycles, Object.values(entries), todayISO),
    [cycles, entries, todayISO],
  );

  return (
    <Screen>
      <BackRow />
      <AppText variant="title" style={styles.title}>
        {t('warning.title')}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.intro}>
        {t('warning.intro')}
      </AppText>
      <DraftNotice />

      {flags.length > 0 ? (
        <Card style={[styles.card, { backgroundColor: colors.dangerSoft, borderColor: 'transparent' }]}>
          <AppText variant="smallStrong" color="danger">
            {t('warning.personalTitle')}
          </AppText>
          {flags.map((flag) => (
            <AppText key={flag} variant="body" color="danger" testID={`warning-flag-${flag}`}>
              {t(FLAG_KEYS[flag])}
            </AppText>
          ))}
        </Card>
      ) : null}

      <Card style={styles.card}>
        <AppText variant="heading">{t('warning.signsTitle')}</AppText>
        <View style={styles.list}>
          {SIGNS.map((key) => (
            <View key={key} style={styles.row}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <AppText variant="body" style={styles.rowText}>
                {t(key)}
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      <Card style={[styles.card, { backgroundColor: colors.dangerSoft, borderColor: 'transparent' }]}>
        <AppText variant="heading" color="danger">
          {t('warning.emergencyTitle')}
        </AppText>
        <AppText variant="body" color="danger">
          {t('warning.emergencyBody')}
        </AppText>
      </Card>

      <AppText variant="small" color="textMuted" style={styles.note}>
        {t('warning.note')}
      </AppText>
    </Screen>
  );
}

export default withFeatureGate('warningSigns', WarningSignsScreen);

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  intro: { marginTop: spacing.sm, marginBottom: spacing.lg },
  card: { marginBottom: spacing.lg, gap: spacing.sm },
  list: { gap: spacing.md, marginTop: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  dot: { width: 10, height: 10, borderRadius: radius.pill, marginTop: 9 },
  rowText: { flex: 1 },
  note: { marginTop: spacing.xs },
});
