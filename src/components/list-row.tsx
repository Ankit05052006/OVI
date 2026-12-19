import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';

type Props = {
  icon: ReactNode;
  title: string;
  body?: string;
  right?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
};

export function ListRow({ icon, title, body, right, onPress, disabled = false, testID }: Props) {
  const { colors, minTap } = useTheme();
  const muted = disabled;
  const inner = (
    <>
      <View style={[styles.iconBox, { backgroundColor: muted ? colors.surfaceAlt : colors.accentSoft }]}>
        {icon}
      </View>
      <View style={styles.texts}>
        <AppText variant="body" color={muted ? 'textMuted' : 'text'}>
          {title}
        </AppText>
        {body ? (
          <AppText variant="small" color="textMuted">
            {body}
          </AppText>
        ) : null}
      </View>
      {right}
    </>
  );

  if (!onPress || disabled) {
    return (
      <View testID={testID} style={[styles.row, { minHeight: minTap }]}>
        {inner}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.row,
        { minHeight: minTap, opacity: pressed ? 0.75 : 1 },
      ]}>
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
});
