import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { DraftNotice } from '@/components/draft-notice';
import { Screen } from '@/components/screen';
import { withFeatureGate } from '@/components/feature-gate';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { requestDeviceImport } from '@/features/health-import/health-adapter';
import { scanLabReport, type LabScanDraft, type LabScanErrorCode } from '@/features/lab-scan/lab-scan';
import { canPickLabImage, pickLabImage } from '@/features/lab-scan/pick-image';
import {
  HEALTH_IMPORT_KEY,
  HEALTH_METRICS,
  addReading,
  clearHealthImport,
  createEmptyHealthImport,
  formatDuration,
  mergeImportedReadings,
  parseReadingInput,
  sanitizeHealthImport,
  summarizeHealth,
  type HealthImportState,
  type HealthMetric,
} from '@/features/health-import/health-import';
import { toISODate } from '@/lib/dates';
import { secureGetJson, secureSetJson } from '@/lib/secure-store';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Notice = { key: TranslationKey; params?: Record<string, string | number> };

const METRIC_ICON: Record<HealthMetric, string> = {
  steps: '👣',
  sleep: '🌙',
  heartRate: '💓',
  exercise: '🤸',
};

const SCAN_ERROR_KEYS: Record<LabScanErrorCode, TranslationKey> = {
  NO_SERVER: 'healthImport.scanError.noServer',
  OFFLINE: 'healthImport.scanError.offline',
  RATE_LIMITED: 'healthImport.scanError.rateLimited',
  OCR_NOT_CONFIGURED: 'healthImport.scanError.ocrMissing',
  TOO_LARGE: 'healthImport.scanError.tooLarge',
  BAD_IMAGE: 'healthImport.scanError.badImage',
  SERVER: 'healthImport.scanError.server',
};

function HealthImportScreen() {
  const t = useT();
  const { colors } = useTheme();
  const todayISO = toISODate(new Date());
  const [data, setData] = useState<HealthImportState | null>(null);
  const [metric, setMetric] = useState<HealthMetric>('steps');
  const [input, setInput] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scan, setScan] = useState<LabScanDraft | null>(null);
  const [scanError, setScanError] = useState<TranslationKey | null>(null);

  useEffect(() => {
    let alive = true;
    void secureGetJson<unknown>(HEALTH_IMPORT_KEY).then((stored) => {
      if (alive) setData(sanitizeHealthImport(stored));
    });
    return () => {
      alive = false;
    };
  }, []);

  const save = async (next: HealthImportState) => {
    setData(next);
    await secureSetJson(HEALTH_IMPORT_KEY, next);
  };

  const connect = async () => {
    if (!data || busy) return;
    setBusy(true);
    try {
      const result = await requestDeviceImport(todayISO);
      if (!result.ok) {
        const key: TranslationKey =
          result.reason === 'web'
            ? 'healthImport.reasonWeb'
            : result.reason === 'permission-denied'
              ? 'healthImport.reasonDenied'
              : result.reason === 'read-failed'
                ? 'healthImport.importError'
                : 'healthImport.reasonMissing';
        setNotice({ key });
        return;
      }
      const merged = mergeImportedReadings(data, result.readings, todayISO);
      await save(merged.state);
      setNotice(
        merged.added > 0
          ? { key: 'healthImport.imported', params: { count: merged.added } }
          : { key: 'healthImport.reasonEmpty' },
      );
    } finally {
      setBusy(false);
    }
  };

  const addManual = async () => {
    if (!data) return;
    const parsed = parseReadingInput(metric, input);
    if (!parsed.ok) {
      setNotice({ key: 'healthImport.invalid', params: { min: parsed.min, max: parsed.max } });
      return;
    }
    const result = addReading(data, { metric, dateISO: todayISO, value: parsed.value, source: 'manual' });
    if (!result.reading) {
      setNotice({ key: 'healthImport.invalid', params: { min: 1, max: 1 } });
      return;
    }
    await save(result.state);
    setInput('');
    setNotice({ key: 'healthImport.saved' });
  };

  const clearAll = async () => {
    await save(clearHealthImport());
    setInput('');
    setNotice({ key: 'healthImport.cleared' });
  };

  const scanReport = async () => {
    if (scanning) return;
    const picked = await pickLabImage();
    if (!picked.ok) {
      if (picked.reason === 'cancelled') return;
      setScanError(
        picked.reason === 'size'
          ? 'healthImport.scanError.tooLarge'
          : picked.reason === 'type'
            ? 'healthImport.scanError.badImage'
            : 'healthImport.scanError.read',
      );
      return;
    }
    setScanning(true);
    setScanError(null);
    try {
      const result = await scanLabReport(picked.imageBase64, picked.mimeType);
      if (!result.ok) {
        setScan(null);
        setScanError(SCAN_ERROR_KEYS[result.code]);
        return;
      }
      setScan(result.draft);
    } finally {
      setScanning(false);
    }
  };

  const state = data ?? createEmptyHealthImport();
  const summary = summarizeHealth(state);
  const recent = [...state.readings].reverse().slice(0, 20);

  return (
    <Screen>
      <BackRow fallbackHref="/explore" />
      <AppText variant="title">{t('healthImport.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('healthImport.intro')}
      </AppText>
      <DraftNotice />

      <Card tone="soft" style={styles.card}>
        <AppText variant="small" color="textMuted">
          {t('healthImport.privacy')}
        </AppText>
      </Card>

      <Card style={styles.card} testID="health-import-device">
        <AppText variant="heading">{t('healthImport.deviceTitle')}</AppText>
        <AppText variant="small" color="textMuted">
          {t('healthImport.deviceBody')}
        </AppText>
        <AppButton
          testID="health-import-connect"
          label={t('healthImport.connect')}
          variant="secondary"
          onPress={() => void connect()}
        />
      </Card>

      <Card style={styles.card} testID="health-import-scan">
        <AppText variant="heading">{t('healthImport.scanTitle')}</AppText>
        <AppText variant="small" color="textMuted">
          {t('healthImport.scanBody')}
        </AppText>
        <AppText variant="small" color="textMuted">
          {t('healthImport.scanPrivacy')}
        </AppText>
        {canPickLabImage() ? (
          <AppButton
            testID="lab-scan-choose"
            label={scanning ? t('healthImport.scanReading') : t('healthImport.scanChoose')}
            variant="secondary"
            disabled={scanning}
            onPress={() => void scanReport()}
          />
        ) : (
          <AppText variant="small" color="textMuted" testID="lab-scan-native-note">
            {t('healthImport.scanNativeNote')}
          </AppText>
        )}
        {scanError ? (
          <AppText variant="bodyStrong" color="primary" testID="lab-scan-error">
            {t(scanError)}
          </AppText>
        ) : null}
      </Card>

      {scan ? (
        <Card style={styles.card} testID="lab-scan-result">
          {scan.values.length === 0 ? (
            <AppText variant="body" color="textMuted">
              {t('healthImport.scanNoValues')}
            </AppText>
          ) : (
            <>
              <AppText variant="heading">{t('healthImport.scanDraftTitle')}</AppText>
              {scan.values.map((value) => (
                <View key={value.testId} testID={`lab-scan-value-${value.testId}`} style={styles.labRow}>
                  <AppText variant="bodyStrong">
                    {value.name}: {value.value}
                    {value.unit ? ` ${value.unit}` : ''}
                  </AppText>
                  {value.referenceRange ? (
                    <AppText variant="small" color="textMuted">
                      {t('healthImport.scanRange', { range: value.referenceRange })}
                    </AppText>
                  ) : null}
                  {value.lowConfidence ? (
                    <AppText variant="smallStrong" color="primary">
                      {t('healthImport.scanLowConfidence')}
                    </AppText>
                  ) : null}
                </View>
              ))}
            </>
          )}
          <AppText variant="small" color="textMuted" testID="lab-scan-draft-note">
            {t('healthImport.scanDraftNote')}
          </AppText>
          <AppButton
            testID="lab-scan-clear"
            label={t('healthImport.scanClear')}
            variant="ghost"
            onPress={() => {
              setScan(null);
              setScanError(null);
            }}
          />
        </Card>
      ) : null}

      <Card style={styles.card} testID="health-import-manual">
        <AppText variant="heading">{t('healthImport.manualTitle')}</AppText>
        <AppText variant="small" color="textMuted">
          {t('healthImport.manualBody')}
        </AppText>
        <View style={styles.metricRow}>
          {HEALTH_METRICS.map((item) => {
            const active = metric === item;
            return (
              <Pressable
                key={item}
                testID={`health-metric-${item}`}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={t(`healthImport.metric.${item}` as TranslationKey)}
                onPress={() => {
                  setMetric(item);
                  setNotice(null);
                }}
                style={[
                  styles.metric,
                  { backgroundColor: active ? colors.accentSoft : colors.surfaceAlt, borderColor: colors.border },
                ]}>
                <AppText variant="bodyStrong">
                  {METRIC_ICON[item]} {t(`healthImport.metric.${item}` as TranslationKey)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          testID="health-value-input"
          accessibilityLabel={t(`healthImport.metric.${metric}` as TranslationKey)}
          value={input}
          onChangeText={setInput}
          keyboardType="number-pad"
          inputMode="numeric"
          maxLength={6}
          placeholder={t('healthImport.valuePlaceholder')}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
        />
        <AppButton testID="health-add" label={t('healthImport.add')} onPress={() => void addManual()} />
      </Card>

      {notice ? (
        <Card tone="soft" style={styles.card} testID="health-import-result">
          <AppText variant="bodyStrong" color="primary">
            {t(notice.key, notice.params)}
          </AppText>
        </Card>
      ) : null}

      <Card style={styles.card} testID="health-summary">
        <AppText variant="heading">{t('healthImport.summaryTitle')}</AppText>
        <View style={styles.summaryRow}>
          <AppText variant="small" color="textMuted" style={styles.flex}>
            {t('healthImport.sumSteps')}: {summary.stepsTotal}
          </AppText>
          <AppText variant="small" color="textMuted" style={styles.flex} testID="health-sum-sleep">
            {t('healthImport.sumSleep')}:{' '}
            {summary.sleepAvgMinutes === null ? '—' : formatDuration(summary.sleepAvgMinutes)}
          </AppText>
        </View>
        <View style={styles.summaryRow}>
          <AppText variant="small" color="textMuted" style={styles.flex} testID="health-sum-heart">
            {t('healthImport.sumHeart')}: {summary.latestHeartRate === null ? '—' : `${summary.latestHeartRate} bpm`}
          </AppText>
          <AppText variant="small" color="textMuted" style={styles.flex}>
            {t('healthImport.sumExercise')}: {summary.exerciseTotal} min
          </AppText>
        </View>
        <AppText variant="small" color="textMuted">
          {t('healthImport.notMedical')}
        </AppText>
      </Card>

      <AppText variant="smallStrong" color="primary" style={styles.section}>
        {t('healthImport.readingsTitle')}
      </AppText>
      {recent.length === 0 ? (
        <Card style={styles.card} testID="health-empty">
          <AppText variant="body" color="textMuted">
            {t('healthImport.empty')}
          </AppText>
        </Card>
      ) : (
        <View testID="health-readings">
          {recent.map((reading) => (
            <Card key={reading.id} style={styles.reading} testID={`health-reading-${reading.id}`}>
              <AppText variant="bodyStrong">
                {METRIC_ICON[reading.metric]} {t(`healthImport.metric.${reading.metric}` as TranslationKey)}:{' '}
                {reading.value}
              </AppText>
              <AppText variant="small" color="textMuted">
                {reading.dateISO}
              </AppText>
            </Card>
          ))}
          <AppButton
            testID="health-clear"
            label={t('healthImport.clear')}
            variant="ghost"
            onPress={() => void clearAll()}
          />
        </View>
      )}
    </Screen>
  );
}

export default withFeatureGate('healthImport', HealthImportScreen);

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.md },
  card: { padding: spacing.lg, marginBottom: spacing.md, gap: spacing.sm },
  metricRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  metric: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
    minHeight: 48,
  },
  summaryRow: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  section: { marginBottom: spacing.sm },
  reading: { padding: spacing.md, marginBottom: spacing.sm, gap: 2 },
  labRow: { paddingVertical: spacing.xs, gap: 2 },
});
