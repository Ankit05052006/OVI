import { BookOpen, ChefHat, Gamepad2, LayoutGrid, Lightbulb, MessageCircle, Palette, Search, Sparkles, Timer } from 'lucide-react-native';

import { withFeatureGate } from '@/components/feature-gate';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { DraftNotice } from '@/components/draft-notice';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import {
  Alpona,
  DailyQuiz,
  FocusSprint,
  MemoryMatch,
  MythBuster,
  PoolQuiz,
  ThaliBuilder,
} from '@/features/games/game-views';
import { SPICE_QUESTIONS, WORD_POOLS } from '@/features/games/content-extra';
import { findGame, gamesForLifeStage, pickGameOfTheDay, type GameId } from '@/features/games/framework';
import { toISODate } from '@/lib/dates';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const GAME_ICONS: Record<GameId, typeof Gamepad2> = {
  'daily-quiz': Sparkles,
  'myth-buster': Lightbulb,
  'focus-sprint': Timer,
  alpona: Palette,
  'memory-match': LayoutGrid,
  'word-play': BookOpen,
  proverb: MessageCircle,
  'thali-builder': ChefHat,
  'name-spice': Search,
};

function GamesScreen() {
  const t = useT();
  const { colors } = useTheme();
  const { settings } = useSettings();
  const [selected, setSelected] = useState<GameId | null>(null);
  const todayISO = toISODate(new Date());
  const games = gamesForLifeStage(settings.lifeStage);
  const pickOfDay = pickGameOfTheDay(games, todayISO);
  const game = selected ? findGame(selected) : undefined;

  const exit = () => setSelected(null);

  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('games.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('games.subtitle')}
      </AppText>
      <Card tone="soft" style={styles.notice}>
        <AppText variant="small" color="textMuted">
          {t('games.disclaimer')}
        </AppText>
      </Card>
      <DraftNotice />

      {game ? (
        <>
          <AppText variant="heading">{t(game.titleKey as TranslationKey)}</AppText>
          {game.id === 'daily-quiz' ? <DailyQuiz todayISO={todayISO} onExit={exit} /> : null}
          {game.id === 'myth-buster' ? <MythBuster todayISO={todayISO} onExit={exit} /> : null}
          {game.id === 'alpona' ? <Alpona todayISO={todayISO} onExit={exit} /> : null}
          {game.id === 'memory-match' ? <MemoryMatch todayISO={todayISO} onExit={exit} /> : null}
          {game.id === 'focus-sprint' ? <FocusSprint todayISO={todayISO} onExit={exit} /> : null}
          {game.id === 'word-play' ? (
            <PoolQuiz pool={WORD_POOLS['word-play']} todayISO={todayISO} onExit={exit} testID="word-quiz" />
          ) : null}
          {game.id === 'proverb' ? (
            <PoolQuiz pool={WORD_POOLS.proverb} todayISO={todayISO} onExit={exit} testID="proverb-quiz" />
          ) : null}
          {game.id === 'thali-builder' ? <ThaliBuilder todayISO={todayISO} onExit={exit} /> : null}
          {game.id === 'name-spice' ? (
            <PoolQuiz pool={SPICE_QUESTIONS} todayISO={todayISO} onExit={exit} testID="spice-quiz" />
          ) : null}
        </>
      ) : (
        <>
          {pickOfDay ? (
            <Pressable
              testID="game-of-the-day"
              accessibilityRole="button"
              accessibilityLabel={`${t('games.pickOfDay')}: ${t(pickOfDay.titleKey as TranslationKey)}`}
              onPress={() => setSelected(pickOfDay.id)}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <Card tone="accent" style={styles.pickCard}>
                <AppText variant="smallStrong" color="primary">
                  ✨ {t('games.pickOfDay')}
                </AppText>
                <AppText variant="bodyStrong">{t(pickOfDay.titleKey as TranslationKey)}</AppText>
                <AppText variant="small" color="textMuted">
                  {t(pickOfDay.bodyKey as TranslationKey)}
                </AppText>
              </Card>
            </Pressable>
          ) : null}
          <AppText variant="smallStrong" color="primary" style={styles.section}>
            {t('games.forYou')}
          </AppText>
          {games.map((item) => {
            const Icon = GAME_ICONS[item.id] ?? Gamepad2;
            return (
            <Pressable
              key={item.id}
              testID={item.testID}
              accessibilityRole="button"
              accessibilityLabel={t(item.titleKey as TranslationKey)}
              onPress={() => setSelected(item.id)}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <Card style={styles.gameCard}>
                <View style={styles.gameRow}>
                  <View style={[styles.iconBox, { backgroundColor: colors.accentSoft }]}>
                    <Icon size={22} color={colors.onAccentSoft} />
                  </View>
                  <View style={styles.flex}>
                    <AppText variant="bodyStrong">{t(item.titleKey as TranslationKey)}</AppText>
                    <AppText variant="small" color="textMuted">
                      {t(item.bodyKey as TranslationKey)}
                    </AppText>
                    <AppText variant="small" color="primary">
                      {t('games.minutes', { count: item.minutes })}
                    </AppText>
                  </View>
                </View>
              </Card>
            </Pressable>
            );
          })}
        </>
      )}
    </Screen>
  );
}

export default withFeatureGate('games', GamesScreen);

const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.md },
  notice: { marginBottom: spacing.md },
  section: { marginBottom: spacing.sm },
  pickCard: { padding: spacing.lg, marginBottom: spacing.md, gap: 2 },
  gameCard: { padding: spacing.lg, marginBottom: spacing.sm },
  gameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
});
