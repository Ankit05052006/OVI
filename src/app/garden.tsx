import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { PLANTS, nextPlant } from '@/features/garden/garden';
import { toISODate } from '@/lib/dates';
import { useGarden } from '@/state/garden';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const PLANT_ART: Record<string, string> = {
  sprout: '🌱',
  marigold: '🌼',
  tulsi: '🌿',
  mango: '🥭',
  banyan: '🌳',
};

export default function GardenScreen() {
  const t = useT();
  const { colors } = useTheme();
  const { garden, addAction, addWater } = useGarden();
  const todayISO = toISODate(new Date());
  const [message, setMessage] = useState<{ date: string; text: string } | null>(null);
  const next = nextPlant(garden);
  const waterToday = garden.water[todayISO] ?? 0;

  const announce = (awarded: number) => {
    setMessage({
      date: todayISO,
      text: awarded > 0 ? t('garden.reward', { count: awarded }) : t('garden.done'),
    });
  };

  return (
    <Screen>
      <BackRow fallbackHref="/today" />
      <AppText variant="title">{t('garden.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('garden.subtitle')}
      </AppText>

      <Card tone="soft" style={styles.summary}>
        <AppText variant="bodyStrong" color="primary" testID="garden-screen-points">
          {t('garden.points', { count: garden.points })}
        </AppText>
        <AppText variant="small" color="textMuted" testID="garden-rest-blooms">
          {t('garden.restBlooms', { count: garden.restBlooms })}
        </AppText>
        <AppText variant="small" color="textMuted" testID="garden-water-count">
          {t('garden.waterCount', { count: waterToday })}
        </AppText>
        <AppText variant="small" color="textMuted">
          {t('garden.noWilt')}
        </AppText>
        <AppText variant="smallStrong" color="primary" testID="garden-next-plant">
          {next ? t('garden.nextPlant', { count: next.remaining }) : t('garden.allPlants')}
        </AppText>
      </Card>

      <AppText variant="smallStrong" color="primary" style={styles.section}>
        {t('garden.yourPlants')}
      </AppText>
      <View style={styles.plants}>
        {PLANTS.map((plant) => {
          const unlocked = garden.unlocked.includes(plant.id);
          return (
            <Card
              key={plant.id}
              testID={`garden-plant-${plant.id}`}
              style={[
                styles.plant,
                { backgroundColor: unlocked ? colors.accentSoft : colors.surfaceAlt, opacity: unlocked ? 1 : 0.72 },
              ]}>
              <AppText variant="title" center>
                {unlocked ? PLANT_ART[plant.id] ?? '🌿' : '🌰'}
              </AppText>
              <AppText variant="smallStrong" center color={unlocked ? 'onAccentSoft' : 'textMuted'}>
                {t(plant.nameKey as TranslationKey)}
              </AppText>
              {unlocked ? (
                <AppText variant="small" center color="onAccentSoft">
                  {t('garden.grown')}
                </AppText>
              ) : (
                <AppText variant="small" center color="textMuted">
                  {t('garden.needsSteps', { count: Math.max(0, plant.at - garden.collected.length) })}
                </AppText>
              )}
            </Card>
          );
        })}
      </View>

      <AppText variant="smallStrong" color="primary" style={styles.section}>
        {t('garden.smallSteps')}
      </AppText>
      <AppText variant="small" color="textMuted" style={styles.note}>
        {t('garden.collectFor')}
      </AppText>
      <View style={styles.actions}>
        <AppButton
          testID="garden-screen-water"
          label={t('garden.water')}
          variant="secondary"
          onPress={() => announce(addWater(todayISO).awarded)}
        />
        <AppButton
          testID="garden-screen-stretch"
          label={t('garden.stretch')}
          variant="secondary"
          onPress={() => announce(addAction('stretch', todayISO).awarded)}
        />
        <AppButton
          testID="garden-screen-rest"
          label={t('garden.rest')}
          variant="ghost"
          onPress={() => announce(addAction('rest', todayISO).awarded)}
        />
      </View>
      {message && message.date === todayISO ? (
        <AppText variant="smallStrong" color="primary" testID="garden-message" style={styles.note}>
          {message.text}
        </AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.lg },
  summary: { gap: spacing.xs, marginBottom: spacing.md },
  section: { marginTop: spacing.md, marginBottom: spacing.sm },
  plants: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  plant: { width: 132, alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.md, borderRadius: radius.lg },
  note: { marginBottom: spacing.sm },
  actions: { gap: spacing.sm, marginBottom: spacing.md },
});
