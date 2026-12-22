import { useEffect, useState } from 'react';

import { DraftNotice } from '@/components/draft-notice';
import { withFeatureGate } from '@/components/feature-gate';
import { isFeatureEnabled } from '@/features/flags';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { toISODate } from '@/lib/dates';
import { useGarden } from '@/state/garden';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const CARDS: { id: string; titleKey: TranslationKey; bodyKey: TranslationKey }[] = [
  { id: 'cycle', titleKey: 'learn.cycle.title', bodyKey: 'learn.cycle.body' },
  { id: 'products', titleKey: 'learn.products.title', bodyKey: 'learn.products.body' },
  { id: 'cramps', titleKey: 'learn.cramps.title', bodyKey: 'learn.cramps.body' },
  { id: 'iron', titleKey: 'learn.iron.title', bodyKey: 'learn.iron.body' },
  { id: 'sleep', titleKey: 'learn.sleep.title', bodyKey: 'learn.sleep.body' },
  { id: 'doctor', titleKey: 'learn.doctor.title', bodyKey: 'learn.doctor.body' },
];

function LearnScreen() {
  const t = useT();
  const { colors, minTap } = useTheme();
  const { addAction } = useGarden();
  const [openId, setOpenId] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    },
    [],
  );

  const speak = (card: (typeof CARDS)[number]) => {
    if (typeof speechSynthesis === 'undefined') return;
    speechSynthesis.cancel();
    const text = `${t(card.titleKey)}. ${t(card.bodyKey)}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeaking(null);
    utterance.onerror = () => setSpeaking(null);
    setSpeaking(card.id);
    speechSynthesis.speak(utterance);
  };
  const stop = () => {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    setSpeaking(null);
  };

  return (
    <Screen>
      <BackRow />
      <AppText variant="title" style={styles.title}>
        {t('learn.title')}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.intro}>
        {t('learn.intro')}
      </AppText>
      <DraftNotice />

      {CARDS.map((card) => {
        const open = openId === card.id;
        return (
          <View
            key={card.id}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(card.titleKey)}
              accessibilityState={{ expanded: open }}
              testID={`learn-card-${card.id}`}
              onPress={() => {
                if (!open) addAction('learn', toISODate(new Date()));
                setOpenId(open ? null : card.id);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1, gap: spacing.sm }]}>
              <AppText variant="heading">{t(card.titleKey)}</AppText>
              {open ? (
                <AppText variant="body" color="textMuted" testID={`learn-body-${card.id}`}>
                  {t(card.bodyKey)}
                </AppText>
              ) : null}
              <AppText variant="smallStrong" color="primary">
                {open ? t('learn.close') : t('learn.read')}
              </AppText>
            </Pressable>
            {open && isFeatureEnabled('audioLessons') ? (
              <View style={styles.listenRow}>
                <Pressable
                  testID={`learn-listen-${card.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={t('learn.listen')}
                  onPress={() => {
                    if (speaking === card.id) stop();
                    else speak(card);
                  }}
                  style={[styles.listen, { backgroundColor: colors.accentSoft, minHeight: minTap }]}>
                  <AppText variant="smallStrong" color="primary">
                    {speaking === card.id ? t('learn.stop') : t('learn.listen')}
                  </AppText>
                </Pressable>
              </View>
            ) : null}
          </View>
        );
      })}
    </Screen>
  );
}

export default withFeatureGate('learnCards', LearnScreen);

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  intro: { marginTop: spacing.sm, marginBottom: spacing.lg },
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  listenRow: { flexDirection: 'row' },
  listen: { borderRadius: radius.pill, paddingHorizontal: spacing.lg, justifyContent: 'center' },
});
