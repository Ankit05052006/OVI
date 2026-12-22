import { Volume2 } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { useT } from '@/i18n/use-t';
import type { TranslationKey } from '@/i18n';
import { spacing, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';
import { OviMark } from './wordmark';

type Props = {
  messageKey: TranslationKey;
  quiet?: boolean;
  testID?: string;
};

function speechSynth(): SpeechSynthesis | null {
  if (typeof globalThis === 'undefined') return null;
  return (globalThis as { speechSynthesis?: SpeechSynthesis }).speechSynthesis ?? null;
}

/** True when this device has a text-to-speech engine (web browsers on web). */
export function canSpeak(): boolean {
  return Boolean(speechSynth()) && typeof SpeechSynthesisUtterance !== 'undefined';
}

function speak(text: string, language: string) {
  const synth = speechSynth();
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'bn' ? 'bn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
  synth.speak(utterance);
}

/** Ovi, the gentle guide. Hidden completely when quiet mode is on. */
export function OviGuide({ messageKey, quiet = false, testID = 'ovi-guide' }: Props) {
  const t = useT();
  const { colors, language, minTap } = useTheme();
  if (quiet) return null;
  const text = t(messageKey);
  return (
    <View testID={testID} style={[styles.row, { backgroundColor: colors.accentSoft, borderColor: colors.border }]}>
      <OviMark size={44} />
      <View style={styles.bubble}>
        <AppText variant="body" color="onAccentSoft">
          {text}
        </AppText>
        {canSpeak() ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('ovi.listen')}
            testID={`${testID}-listen`}
            onPress={() => speak(text, language)}
            style={[styles.listen, { minHeight: minTap, borderColor: colors.border }]}>
            <Volume2 size={18} color={colors.onAccentSoft} />
            <AppText variant="smallStrong" color="onAccentSoft">
              {t('ovi.listen')}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  bubble: { flex: 1, gap: spacing.sm },
  listen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
