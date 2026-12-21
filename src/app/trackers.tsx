import { useEffect, useState } from 'react';

import { withFeatureGate } from '@/components/feature-gate';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { ChoiceChip } from '@/components/choice-chip';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { toISODate } from '@/lib/dates';
import { secureGetJson, secureSetJson } from '@/lib/secure-store';
import {
  SCREENING_KINDS,
  createDefaultTrackers,
  createMedicine,
  isMedicineTaken,
  menopauseSummary,
  pcosSummary,
  sanitizeTrackers,
  sortReminders,
  toggleMedicineTaken,
  type Severity,
  type TrackerState,
} from '@/features/trackers/trackers';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const TRACKERS_KEY = 'ovisphere.trackers.v1';
const SEVERITIES: Severity[] = [0, 1, 2, 3];
const SLEEP_MOOD: (1 | 2 | 3)[] = [1, 2, 3];
const TIMES = ['08:00', '14:00', '20:00'];

type Tab = 'pcos' | 'midlife' | 'medicines' | 'screening' | 'card';

function Chips<T extends number>({
  options,
  value,
  onChange,
  prefix,
}: {
  options: T[];
  value: T;
  onChange: (next: T) => void;
  prefix: string;
}) {
  const t = useT();
  return (
    <View style={styles.chips}>
      {options.map((option) => (
        <ChoiceChip
          key={option}
          testID={`${prefix}-${option}`}
          label={t(`trackers.sev.${option}` as TranslationKey)}
          selected={value === option}
          onPress={() => onChange(option)}
        />
      ))}
    </View>
  );
}

function TrackersScreen() {
  const t = useT();
  const { colors, easyMode } = useTheme();
  const [tab, setTab] = useState<Tab>('pcos');
  const [state, setState] = useState<TrackerState>(createDefaultTrackers);
  const [hydrated, setHydrated] = useState(false);
  const todayISO = toISODate(new Date());

  // PCOS form
  const [cycleLength, setCycleLength] = useState('');
  const [acne, setAcne] = useState<Severity>(0);
  const [hair, setHair] = useState<Severity>(0);
  // Midlife form
  const [hotFlashes, setHotFlashes] = useState<Severity>(0);
  const [sleep, setSleep] = useState<1 | 2 | 3>(2);
  const [mood, setMood] = useState<1 | 2 | 3>(2);
  const [jointPain, setJointPain] = useState<Severity>(0);
  // Medicine form
  const [medName, setMedName] = useState('');
  const [medTime, setMedTime] = useState('08:00');

  useEffect(() => {
    let alive = true;
    secureGetJson<unknown>(TRACKERS_KEY)
      .then((stored) => {
        if (alive) setState(sanitizeTrackers(stored));
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    secureSetJson(TRACKERS_KEY, state).catch(() => {});
  }, [state, hydrated]);

  const pcosInfo = pcosSummary(state.pcos);
  const midlifeInfo = menopauseSummary(state.menopause);
  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, fontSize: easyMode ? 21 : 18 },
  ];

  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('trackers.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('trackers.subtitle')}
      </AppText>
      <Card tone="soft" style={styles.notice}>
        <AppText variant="small" color="textMuted">
          {t('trackers.disclaimer')}
        </AppText>
      </Card>
      <View style={styles.chips}>
        {(['pcos', 'midlife', 'medicines', 'screening', 'card'] as Tab[]).map((item) => (
          <ChoiceChip
            key={item}
            testID={`trackers-tab-${item}`}
            label={t(`trackers.tab${item[0].toUpperCase()}${item.slice(1)}` as TranslationKey)}
            selected={tab === item}
            onPress={() => setTab(item)}
          />
        ))}
      </View>

      {tab === 'pcos' ? (
        <Card style={styles.card} testID="pcos-panel">
          <AppText variant="smallStrong">{t('trackers.pcos.cycle')}</AppText>
          <TextInput
            testID="pcos-cycle"
            value={cycleLength}
            onChangeText={setCycleLength}
            keyboardType="number-pad"
            placeholder="28"
            placeholderTextColor={colors.textMuted}
            style={inputStyle}
          />
          <AppText variant="smallStrong">{t('trackers.pcos.acne')}</AppText>
          <Chips options={SEVERITIES} value={acne} onChange={setAcne} prefix="pcos-acne" />
          <AppText variant="smallStrong">{t('trackers.pcos.hair')}</AppText>
          <Chips options={SEVERITIES} value={hair} onChange={setHair} prefix="pcos-hair" />
          <AppButton
            testID="pcos-save"
            label={t('trackers.pcos.save')}
            onPress={() => {
              const parsed = Number(cycleLength);
              const log = {
                dateISO: todayISO,
                cycleLengthDays: Number.isFinite(parsed) && parsed > 0 ? parsed : null,
                acne,
                hairGrowth: hair,
                weightKg: null,
              };
              setState((prev) => ({
                ...prev,
                pcos: [...prev.pcos.filter((l) => l.dateISO !== todayISO), log].slice(-400),
              }));
            }}
          />
          <View testID="pcos-summary">
            <AppText variant="small" color="textMuted">
              {t('trackers.pcos.logged', { count: pcosInfo.logged })}
            </AppText>
            {pcosInfo.averageCycle !== null ? (
              <AppText variant="small" color="textMuted">
                {t('trackers.pcos.avgCycle', { count: pcosInfo.averageCycle })}
              </AppText>
            ) : null}
            {pcosInfo.flags.length > 0 ? (
              <>
                <AppText variant="smallStrong">{t('trackers.pcos.flags')}</AppText>
                {pcosInfo.flags.map((flag) => (
                  <AppText key={flag} variant="small" color="textMuted">
                    · {t(flag as TranslationKey)}
                  </AppText>
                ))}
              </>
            ) : null}
          </View>
        </Card>
      ) : null}

      {tab === 'midlife' ? (
        <Card style={styles.card} testID="midlife-panel">
          <AppText variant="smallStrong">{t('trackers.midlife.hot')}</AppText>
          <Chips options={SEVERITIES} value={hotFlashes} onChange={setHotFlashes} prefix="midlife-hot" />
          <AppText variant="smallStrong">{t('trackers.midlife.sleep')}</AppText>
          <Chips options={SLEEP_MOOD} value={sleep} onChange={(v) => setSleep(v)} prefix="midlife-sleep" />
          <AppText variant="smallStrong">{t('trackers.midlife.mood')}</AppText>
          <Chips options={SLEEP_MOOD} value={mood} onChange={(v) => setMood(v)} prefix="midlife-mood" />
          <AppText variant="smallStrong">{t('trackers.midlife.joint')}</AppText>
          <Chips options={SEVERITIES} value={jointPain} onChange={setJointPain} prefix="midlife-joint" />
          <AppButton
            testID="midlife-save"
            label={t('trackers.midlife.save')}
            onPress={() => {
              const log = { dateISO: todayISO, hotFlashes, sleep, mood, jointPain };
              setState((prev) => ({
                ...prev,
                menopause: [...prev.menopause.filter((l) => l.dateISO !== todayISO), log].slice(-400),
              }));
            }}
          />
          <View testID="midlife-summary">
            <AppText variant="small" color="textMuted">
              {t('trackers.midlife.logged', { count: midlifeInfo.logged })}
            </AppText>
            {midlifeInfo.logged > 0 ? (
              <AppText variant="small" color="textMuted">
                {t('trackers.midlife.summary', {
                  hot: midlifeInfo.averageHotFlashes,
                  sleep: midlifeInfo.averageSleep,
                  mood: midlifeInfo.averageMood,
                  joint: midlifeInfo.averageJointPain,
                })}
              </AppText>
            ) : null}
          </View>
        </Card>
      ) : null}

      {tab === 'medicines' ? (
        <Card style={styles.card} testID="medicines-panel">
          <AppText variant="small" color="textMuted">
            {t('trackers.med.note')}
          </AppText>
          <AppText variant="smallStrong">{t('trackers.med.name')}</AppText>
          <TextInput
            testID="med-name"
            value={medName}
            onChangeText={setMedName}
            placeholder={t('trackers.med.namePlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={inputStyle}
          />
          <AppText variant="smallStrong">{t('trackers.med.time')}</AppText>
          <View style={styles.chips}>
            {TIMES.map((time) => (
              <ChoiceChip
                key={time}
                testID={`med-time-${time}`}
                label={time}
                selected={medTime === time}
                onPress={() => setMedTime(time)}
              />
            ))}
          </View>
          <AppButton
            testID="med-add"
            label={t('trackers.med.add')}
            disabled={medName.trim().length === 0}
            onPress={() => {
              setState((prev) => ({
                ...prev,
                medicines: [...prev.medicines, createMedicine(medName, medTime, `med-${Date.now()}`)],
              }));
              setMedName('');
            }}
          />
          {state.medicines.length === 0 ? (
            <AppText variant="small" color="textMuted">
              {t('trackers.med.empty')}
            </AppText>
          ) : (
            sortReminders(state.medicines).map((med) => {
              const taken = isMedicineTaken(med, todayISO);
              return (
                <Card key={med.id} tone="soft" style={styles.innerCard}>
                  <AppText variant="bodyStrong">{med.name}</AppText>
                  <AppText variant="small" color="textMuted">
                    {med.time}
                  </AppText>
                  <AppButton
                    testID={`med-taken-${med.name}`}
                    label={taken ? `✓ ${t('trackers.med.tick')}` : t('trackers.med.taken')}
                    variant={taken ? 'secondary' : 'primary'}
                    onPress={() =>
                      setState((prev) => ({
                        ...prev,
                        medicines: prev.medicines.map((m) =>
                          m.id === med.id ? toggleMedicineTaken(m, todayISO) : m,
                        ),
                      }))
                    }
                  />
                </Card>
              );
            })
          )}
        </Card>
      ) : null}

      {tab === 'screening' ? (
        <Card style={styles.card} testID="screening-panel">
          <AppText variant="small" color="textMuted">
            {t('trackers.screen.note')}
          </AppText>
          {SCREENING_KINDS.map((kind) => {
            const saved = state.screenings.find((s) => s.kind === kind);
            const enabled = Boolean(saved?.enabled);
            return (
              <Card key={kind} tone="soft" style={styles.innerCard}>
                <AppText variant="bodyStrong">{t(`trackers.screen.${kind}` as TranslationKey)}</AppText>
                <AppButton
                  testID={`screening-toggle-${kind}`}
                  label={enabled ? t('trackers.screen.on') : t('trackers.screen.off')}
                  variant={enabled ? 'primary' : 'secondary'}
                  onPress={() =>
                    setState((prev) => ({
                      ...prev,
                      screenings: prev.screenings.map((s) => (s.kind === kind ? { ...s, enabled: !enabled } : s)),
                    }))
                  }
                />
              </Card>
            );
          })}
        </Card>
      ) : null}

      {tab === 'card' ? (
        <Card style={styles.card} testID="emergency-panel">
          <AppText variant="small" color="textMuted">
            {t('trackers.card.note')}
          </AppText>
          {(
            [
              ['bloodGroup', 'trackers.card.blood', 'emergency-blood'],
              ['allergies', 'trackers.card.allergies', 'emergency-allergies'],
              ['medicines', 'trackers.card.medicines', 'emergency-medicines'],
              ['familyContact', 'trackers.card.contact', 'emergency-contact'],
            ] as const
          ).map(([field, labelKey, testID]) => (
            <View key={field}>
              <AppText variant="smallStrong">{t(labelKey)}</AppText>
              <TextInput
                testID={testID}
                value={state.emergency[field]}
                onChangeText={(text) =>
                  setState((prev) => ({ ...prev, emergency: { ...prev.emergency, [field]: text } }))
                }
                style={inputStyle}
              />
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

export default withFeatureGate('lifeTrackers', TrackersScreen);

const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.md },
  notice: { marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  card: { gap: spacing.sm, marginBottom: spacing.lg },
  innerCard: { padding: spacing.md, gap: spacing.xs },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
  },
});
