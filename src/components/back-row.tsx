import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { useT } from '@/i18n/use-t';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';

export function BackRow({ fallbackHref = '/more' }: { fallbackHref?: '/more' | '/kitchen' | '/today' | '/explore' | '/garden' }) {
  const t = useT();
  const { colors, minTap } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      testID="back-row"
      onPress={() => {
        if (router.canGoBack()) router.back();
        else router.replace(fallbackHref);
      }}
      style={({ pressed }) => [styles.row, { minHeight: minTap, opacity: pressed ? 0.7 : 1 }]}>
      <ArrowLeft size={22} color={colors.text} />
      <AppText variant="smallStrong">{t('common.back')}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, alignSelf: 'flex-start' },
});
