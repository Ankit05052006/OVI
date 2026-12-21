import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { LifeStageOptions } from '@/components/life-stage-options';
import { OptionCard } from '@/components/option-card';
import { PinPad } from '@/components/pin-pad';
import { Screen } from '@/components/screen';
import { OviMark, Wordmark } from '@/components/wordmark';
import { LANGUAGES } from '@/i18n/languages';
import { useT } from '@/i18n/use-t';
import type { DateChoice } from '@/lib/dates';
import { TERMS_URL } from '@/lib/links';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { isValidPin } from '@/lib/pin';
import { lastPeriodFromChoice, type LifeStage } from '@/lib/settings';
import { useSettings } from '@/state/settings';

type Step = 0 | 1 | 2 | 3 | 4;

export default function OnboardingScreen() {
  const { settings, update, finishOnboarding } = useSettings();
  const t = useT();
  const { colors, minTap } = useTheme();
  const [step, setStep] = useState<Step>(0);
  const [periodChoice, setPeriodChoice] = useState<DateChoice>('today');
  const [usePin, setUsePin] = useState(false);
  const [pin, setPin] = useState('');
  const [firstPin, setFirstPin] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lifeStage, setLifeStage] = useState<ReadonlyArray<LifeStage>>(settings.lifeStage);

  const totalSteps = usePin ? 5 : 4;

  const finish = async (chosenPin: string | null) => {
    if (busy) return;
    setBusy(true);
    await finishOnboarding({
      lastPeriod: lastPeriodFromChoice(periodChoice),
      pin: chosenPin,
      lifeStage,
    });
    router.replace('/today');
  };

  const goToPinStep = () => {
    setPin('');
    setFirstPin(null);
    setError(null);
    setStep(4);
  };

  const goBack = () => {
    setError(null);
    setPin('');
    setFirstPin(null);
    if (step > 0) setStep((step - 1) as Step);
  };

  const onPinComplete = async (entered: string) => {
    if (firstPin === null) {
      setFirstPin(entered);
      setPin('');
      setError(null);
      return;
    }
    if (entered !== firstPin || !isValidPin(entered)) {
      setError(t('onboarding.pinMismatch'));
      setFirstPin(null);
      setPin('');
      return;
    }
    await finish(entered);
  };

  return (
    <Screen>
      <View style={styles.top}>
        {step > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            testID="onboarding-back"
            onPress={goBack}
            style={({ pressed }) => [styles.back, { minHeight: minTap, opacity: pressed ? 0.7 : 1 }]}
          >
            <ArrowLeft size={22} color={colors.text} />
            <AppText variant="smallStrong">{t('common.back')}</AppText>
          </Pressable>
        ) : (
          <Wordmark size={32} />
        )}
      </View>

      <View style={styles.progressRow}>
        <View style={styles.dots}>
          {Array.from({ length: totalSteps }).map((_, index) => (
            <View
              key={index}
              style={[styles.progressDot, { backgroundColor: index <= step ? colors.primary : colors.border }]}
            />
          ))}
        </View>
        <AppText variant="small" color="textMuted">
          {t('common.stepOf', { current: step + 1, total: totalSteps })}
        </AppText>
      </View>

      {step === 0 ? (
        <View style={styles.step}>
          <View style={styles.hero}>
            <OviMark size={76} />
          </View>
          <AppText variant="title" center>
            {t('lang.title')}
          </AppText>
          <AppText variant="body" color="textMuted" center>
            {t('lang.subtitle')}
          </AppText>
          <View style={styles.options}>
            {LANGUAGES.map((lang) => (
              <OptionCard
                key={lang.code}
                testID={`language-${lang.code}`}
                title={lang.nativeName}
                body={lang.nativeName === lang.englishName ? undefined : lang.englishName}
                selected={settings.language === lang.code}
                onPress={() => update({ language: lang.code })}
              />
            ))}
          </View>
          <AppText variant="small" color="textMuted" center>
            {t('common.machineNote')}
          </AppText>
          <AppButton label={t('common.continue')} onPress={() => setStep(1)} testID="onboarding-continue" />
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.step}>
          <AppText variant="title">{t('onboarding.lastPeriodTitle')}</AppText>
          <AppText variant="body" color="textMuted">
            {t('onboarding.lastPeriodSubtitle')}
          </AppText>
          <View style={styles.options}>
            <OptionCard
              testID="period-today"
              title={t('onboarding.optionToday')}
              selected={periodChoice === 'today'}
              onPress={() => setPeriodChoice('today')}
            />
            <OptionCard
              testID="period-yesterday"
              title={t('onboarding.optionYesterday')}
              selected={periodChoice === 'yesterday'}
              onPress={() => setPeriodChoice('yesterday')}
            />
            <OptionCard
              testID="period-skip"
              title={t('onboarding.optionSkip')}
              selected={periodChoice === 'skip'}
              onPress={() => setPeriodChoice('skip')}
            />
          </View>
          <AppButton label={t('common.continue')} onPress={() => setStep(2)} testID="onboarding-continue" />
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.step}>
          <AppText variant="title">{t('onboarding.privacyTitle')}</AppText>
          <AppText variant="body" color="textMuted">
            {t('onboarding.privacySubtitle')}
          </AppText>
          <View style={styles.options}>
            <OptionCard
              testID="privacy-phone"
              title={t('onboarding.phoneOnlyTitle')}
              body={t('onboarding.phoneOnlyBody')}
              selected={!usePin}
              onPress={() => setUsePin(false)}
            />
            <OptionCard
              testID="privacy-pin"
              title={t('onboarding.pinTitle')}
              body={t('onboarding.pinBody')}
              selected={usePin}
              onPress={() => setUsePin(true)}
            />
          </View>
          <Card tone="soft">
            <AppText variant="smallStrong" color="danger">
              {t('legal.disclaimerTitle')}
            </AppText>
            <AppText variant="small" color="textMuted">
              {t('legal.disclaimerBody')}
            </AppText>
            <AppText variant="small" color="textMuted">
              {t('legal.termsSummary')}
            </AppText>
          </Card>
          <AppButton
            variant="secondary"
            label={t('legal.termsLink')}
            onPress={() => void WebBrowser.openBrowserAsync(TERMS_URL)}
            testID="onboarding-terms"
          />
          <AppButton
            label={t('common.continue')}
            onPress={() => setStep(3)}
            testID="onboarding-continue"
          />
        </View>
      ) : null}

      {step === 3 ? (
        <View style={styles.step}>
          <AppText variant="title" center>
            {t('onboarding.lifeStageTitle')}
          </AppText>
          <AppText variant="body" color="textMuted" center>
            {t('onboarding.lifeStageSubtitle')}
          </AppText>
          <LifeStageOptions value={lifeStage} onChange={setLifeStage} />
          <AppButton
            label={usePin ? t('common.continue') : t('onboarding.start')}
            onPress={() => {
              if (usePin) goToPinStep();
              else void finish(null);
            }}
            testID="onboarding-continue"
            disabled={busy}
          />
        </View>
      ) : null}

      {step === 4 ? (
        <View style={styles.step}>
          <AppText variant="title" center>
            {firstPin === null ? t('onboarding.pinCreateTitle') : t('onboarding.pinConfirmTitle')}
          </AppText>
          <AppText variant="body" color="textMuted" center>
            {firstPin === null ? t('onboarding.pinCreateSubtitle') : t('onboarding.pinConfirmSubtitle')}
          </AppText>
          <PinPad value={pin} onChange={setPin} onComplete={onPinComplete} />
          {error ? (
            <AppText variant="smallStrong" color="danger" center testID="onboarding-error">
              {error}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { minHeight: 48, justifyContent: 'center', marginBottom: spacing.lg },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, alignSelf: 'flex-start' },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xxl,
  },
  dots: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  progressDot: { width: 8, height: 8, borderRadius: 4 },
  step: { gap: spacing.lg, paddingBottom: spacing.xl },
  hero: { alignItems: 'center', marginBottom: spacing.sm },
  options: { gap: spacing.md, marginTop: spacing.sm },
});
