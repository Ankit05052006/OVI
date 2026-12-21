import { StyleSheet, View } from 'react-native';

import { useT } from '@/i18n/use-t';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';

/** Visible label for health text that a doctor or native speaker has not reviewed yet. */
export function DraftNotice({ testID = 'draft-label' }: { testID?: string }) {
  const t = useT();
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      style={[styles.box, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
      <AppText variant="smallStrong" color="danger">
        {t('content.draftTitle')}
      </AppText>
      <AppText variant="small" color="textMuted">
        {t('content.draftBody')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
});
