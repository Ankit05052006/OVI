import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export type CardTone = 'default' | 'soft' | 'primary' | 'accent';

const SHADOW =
  Platform.OS === 'web'
    ? ({ boxShadow: '0 8px 24px rgba(43, 22, 38, 0.07)' } as object)
    : {
        shadowColor: '#2B1626',
        shadowOpacity: 0.07,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 1,
      };

export function Card({
  children,
  tone = 'default',
  style,
  testID,
}: {
  children: ReactNode;
  tone?: CardTone;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { colors } = useTheme();
  const backgroundColor =
    tone === 'soft'
      ? colors.surfaceAlt
      : tone === 'primary'
        ? colors.primarySoft
        : tone === 'accent'
          ? colors.accentSoft
          : colors.surface;

  return (
    <View
      testID={testID}
      style={[
        styles.card,
        SHADOW,
        { backgroundColor, borderColor: tone === 'default' ? colors.border : 'transparent' },
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.xl,
  },
});
