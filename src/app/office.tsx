import { useState } from 'react';

import { withFeatureGate } from '@/components/feature-gate';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { ChoiceChip } from '@/components/choice-chip';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import {
  CAREER_TIPS,
  OFFICE_MOVES,
  RIGHTS_CHECKLIST,
  burnoutCheck,
  fetchOfficeAggregate,
  leaveMessage,
  sendOfficePulse,
  type PulseAggregate,
} from '@/features/office/office';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Tab = 'breaks' | 'rights' | 'pulse';

function OfficeScreen() {
  const t = useT();
  const { colors, language, easyMode } = useTheme();
  const { settings } = useSettings();
  const [tab, setTab] = useState<Tab>('breaks');
  const [burnout, setBurnout] = useState<number[]>([]);
  const [leaveDays, setLeaveDays] = useState('1');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveText, setLeaveText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [orgId, setOrgId] = useState('');
  const [mood, setMood] = useState(3);
  const [stress, setStress] = useState(3);
  const [pulseStatus, setPulseStatus] = useState<string | null>(null);
  const [aggregate, setAggregate] = useState<PulseAggregate | null>(null);
  const [aggregateNote, setAggregateNote] = useState<string | null>(null);

  const adultOnly = settings.lifeStage.length > 0 && settings.lifeStage.every((stage) => stage === 'girl');
  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, fontSize: easyMode ? 20 : 17 },
  ];

  const copy = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(
        () => setCopied(true),
        () => setCopied(false),
      );
    }
  };

  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('office.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('office.subtitle')}
      </AppText>
      {adultOnly ? (
        <Card tone="soft" style={styles.card}>
          <AppText variant="body" testID="office-adult-only">
            {t('office.notAdult')}
          </AppText>
        </Card>
      ) : (
        <>
          <View style={styles.chips}>
            {(['breaks', 'rights', 'pulse'] as Tab[]).map((item) => (
              <ChoiceChip
                key={item}
                testID={`office-tab-${item}`}
                label={t(`office.tab${item[0].toUpperCase()}${item.slice(1)}` as TranslationKey)}
                selected={tab === item}
                onPress={() => setTab(item)}
              />
            ))}
          </View>

          {tab === 'breaks' ? (
            <View testID="office-breaks">
              <Card style={styles.card}>
                <AppText variant="heading">{t('office.burnout')}</AppText>
                <AppText variant="small" color="textMuted">
                  {t('office.burnoutIntro')}
                </AppText>
                {[0, 1, 2, 3].map((value) => (
                  <ChoiceChip
                    key={value}
                    testID={`burnout-${value}`}
                    label={t(`office.answer${value}` as TranslationKey)}
                    selected={burnout.includes(value)}
                    onPress={() =>
                      setBurnout((prev) =>
                        prev.length < 4
                          ? [...prev, value]
                          : [...prev.slice(0, 3), value],
                      )
                    }
                  />
                ))}
                {burnout.length >= 4 ? (
                  <AppText variant="bodyStrong" color="primary" testID="burnout-result">
                    {t(`office.burnout.${burnoutCheck(burnout)}` as TranslationKey)}
                  </AppText>
                ) : null}
              </Card>
              <Card style={styles.card}>
                <AppText variant="heading">{t('office.moves')}</AppText>
                {OFFICE_MOVES.map((move) => (
                  <View key={move.id} style={styles.item}>
                    <AppText variant="bodyStrong">
                      {move.name[language]} · {t('tools.minutes', { count: move.minutes })}
                    </AppText>
                    <AppText variant="small" color="textMuted">
                      {move.steps[language]}
                    </AppText>
                  </View>
                ))}
              </Card>
            </View>
          ) : null}

          {tab === 'rights' ? (
            <View testID="office-rights">
              <Card style={styles.card}>
                <AppText variant="heading">{t('office.checklist')}</AppText>
                {RIGHTS_CHECKLIST.map((item) => (
                  <AppText key={item.id} variant="body">
                    • {item.text[language]}
                  </AppText>
                ))}
              </Card>
              <Card style={styles.card}>
                <AppText variant="heading">{t('office.leaveTitle')}</AppText>
                <AppText variant="smallStrong">{t('office.leaveDays')}</AppText>
                <TextInput
                  testID="leave-days"
                  value={leaveDays}
                  onChangeText={setLeaveDays}
                  keyboardType="number-pad"
                  style={inputStyle}
                />
                <AppText variant="smallStrong">{t('office.leaveReason')}</AppText>
                <TextInput
                  testID="leave-reason"
                  value={leaveReason}
                  onChangeText={setLeaveReason}
                  placeholder={t('office.leaveReasonPlaceholder')}
                  placeholderTextColor={colors.textMuted}
                  style={inputStyle}
                />
                <AppButton
                  testID="leave-create"
                  label={t('office.leaveCreate')}
                  onPress={() => {
                    setCopied(false);
                    setLeaveText(
                      leaveMessage({ days: Number(leaveDays) || 1, reason: leaveReason, language }),
                    );
                  }}
                />
                {leaveText ? (
                  <>
                    <AppText variant="body" testID="leave-text" style={[styles.note, { borderColor: colors.border }]}>
                      {leaveText}
                    </AppText>
                    <AppButton
                      testID="leave-copy"
                      label={copied ? t('office.copied') : t('office.copy')}
                      variant="secondary"
                      onPress={() => copy(leaveText)}
                    />
                  </>
                ) : null}
              </Card>
              <Card style={styles.card}>
                <AppText variant="heading">{t('office.tips')}</AppText>
                {CAREER_TIPS.map((tip, i) => (
                  <AppText key={i} variant="body">
                    • {tip[language]}
                  </AppText>
                ))}
              </Card>
            </View>
          ) : null}

          {tab === 'pulse' ? (
            <View testID="office-pulse">
              <Card style={styles.card}>
                <AppText variant="heading">{t('office.pulseTitle')}</AppText>
                <AppText variant="small" color="textMuted">
                  {t('office.pulseBody')}
                </AppText>
                <AppText variant="smallStrong">{t('office.orgId')}</AppText>
                <TextInput
                  testID="pulse-org"
                  value={orgId}
                  onChangeText={(text) => setOrgId(text.toLowerCase())}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="my-workplace"
                  placeholderTextColor={colors.textMuted}
                  style={inputStyle}
                />
                <AppText variant="smallStrong">{t('office.mood')}</AppText>
                <View style={styles.chips}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <ChoiceChip
                      key={value}
                      testID={`pulse-mood-${value}`}
                      label={String(value)}
                      selected={mood === value}
                      onPress={() => setMood(value)}
                    />
                  ))}
                </View>
                <AppText variant="smallStrong">{t('office.stress')}</AppText>
                <View style={styles.chips}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <ChoiceChip
                      key={value}
                      testID={`pulse-stress-${value}`}
                      label={String(value)}
                      selected={stress === value}
                      onPress={() => setStress(value)}
                    />
                  ))}
                </View>
                <AppButton
                  testID="pulse-send"
                  label={t('office.send')}
                  onPress={() => {
                    void sendOfficePulse({ orgId, mood, stress }).then((result) => {
                      setPulseStatus(
                        result === 'sent'
                          ? t('office.sent')
                          : result === 'no-server'
                            ? t('office.noServer')
                            : result === 'invalid'
                              ? t('office.invalid')
                              : t('office.offline'),
                      );
                    });
                  }}
                />
                {pulseStatus ? (
                  <AppText variant="smallStrong" color="primary" testID="pulse-status">
                    {pulseStatus}
                  </AppText>
                ) : null}
              </Card>
              <Card style={styles.card}>
                <AppButton
                  testID="pulse-average"
                  label={t('office.seeAverage')}
                  variant="secondary"
                  onPress={() => {
                    setAggregate(null);
                    setAggregateNote(null);
                    void fetchOfficeAggregate(orgId).then((result) => {
                      if (typeof result === 'string') {
                        setAggregateNote(
                          result === 'no-server'
                            ? t('office.noServer')
                            : result === 'invalid'
                              ? t('office.invalid')
                              : t('office.offline'),
                        );
                      } else if (result.suppressed) {
                        setAggregateNote(t('office.suppressed'));
                      } else {
                        setAggregate(result);
                      }
                    });
                  }}
                />
                {aggregate ? (
                  <AppText variant="body" color="primary" testID="pulse-average-result">
                    {t('office.average', {
                      count: aggregate.count ?? 0,
                      mood: aggregate.avgMood ?? 0,
                      stress: aggregate.avgStress ?? 0,
                    })}
                  </AppText>
                ) : null}
                {aggregateNote ? (
                  <AppText variant="small" color="textMuted" testID="pulse-average-note">
                    {aggregateNote}
                  </AppText>
                ) : null}
              </Card>
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

export default withFeatureGate('office', OfficeScreen);

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  card: { gap: spacing.sm, marginBottom: spacing.md },
  item: { gap: 2, marginBottom: spacing.xs },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
  },
  note: { borderLeftWidth: 3, paddingLeft: spacing.md, paddingVertical: spacing.xs },
});
