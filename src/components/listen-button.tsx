import { Volume2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { useT } from '@/i18n/use-t';
import { canSpeak, speakText, stopSpeaking } from '@/lib/speech';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  text: string;
  testID?: string;
};

/** Small read-aloud button. Hidden on devices with no speech engine. */
export function ListenButton({ text, testID = 'listen' }: Props) {
  const t = useT();
  const { colors, language, minTap } = useTheme();
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  useEffect(() => stopSpeaking, []);
  useEffect(() => {
    stopSpeaking();
  }, [text]);

  if (!canSpeak()) return null;
  const speaking = speakingText === text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={speaking ? t('games.stop') : t('games.listen')}
      testID={testID}
      onPress={() => {
        if (speaking) {
          stopSpeaking();
          setSpeakingText(null);
          return;
        }
        const started = speakText(text, language, () => setSpeakingText(null));
        setSpeakingText(started ? text : null);
      }}
      style={[styles.button, { minHeight: minTap, backgroundColor: colors.accentSoft, borderColor: colors.border }]}>
      <Volume2 size={18} color={colors.primary} />
      <AppText variant="smallStrong" color="primary">
        {speaking ? t('games.stop') : t('games.listen')}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
