import { useState } from 'react';

import { DraftNotice } from '@/components/draft-notice';
import { withFeatureGate } from '@/components/feature-gate';
import { Platform, StyleSheet } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { useT } from '@/i18n/use-t';
import { toISODate } from '@/lib/dates';
import { buildDoctorReport } from '@/lib/report';
import { saveTextFile } from '@/lib/transfer';
import { useCycleData } from '@/state/cycle-data';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function ReportScreen() {
  const t = useT();
  const { colors, language } = useTheme();
  const { cycles, entries } = useCycleData();
  const [status, setStatus] = useState<string | null>(null);
  const todayISO = toISODate(new Date());
  const report = buildDoctorReport({
    cycles,
    entries: Object.values(entries),
    todayISO,
    language,
    t,
  });

  const handleShare = async () => {
    setStatus(null);
    try {
      await saveTextFile(`ovisphere-doctor-report-${todayISO}.txt`, report);
      if (Platform.OS === 'web') setStatus(t('report.saved'));
    } catch {
      setStatus(t('report.shareFailed'));
    }
  };

  return (
    <Screen>
      <BackRow />
      <AppText variant="title" style={styles.title}>
        {t('report.title')}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.intro}>
        {t('report.intro')}
      </AppText>
      <DraftNotice />

      <AppText variant="smallStrong" color="primary" style={styles.label}>
        {t('report.preview')}
      </AppText>
      <Card tone="soft" style={styles.card}>
        <AppText variant="small" selectable testID="report-preview">
          {report}
        </AppText>
      </Card>

      {status ? (
        <AppText
          variant="smallStrong"
          color={status === t('report.saved') ? 'accent' : 'danger'}
          style={styles.status}
          testID="report-status">
          {status}
        </AppText>
      ) : null}

      <AppButton label={t('report.share')} onPress={() => void handleShare()} testID="report-share" />

      <Card tone="accent" style={styles.note}>
        <AppText variant="smallStrong" color="onAccentSoft">
          {t('report.disclaimer')}
        </AppText>
      </Card>
    </Screen>
  );
}

export default withFeatureGate('doctorReport', ReportScreen);

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  intro: { marginTop: spacing.sm, marginBottom: spacing.lg },
  label: { marginBottom: spacing.sm },
  card: { marginBottom: spacing.lg },
  status: { marginBottom: spacing.md },
  note: { marginTop: spacing.lg },
});
