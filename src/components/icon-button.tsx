import type { ReactNode } from 'react';
import { Pressable } from 'react-native';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  label: string;
  onPress: () => void;
  children: ReactNode;
  testID?: string;
  disabled?: boolean;
};

export function IconButton({ label, onPress, children, testID, disabled = false }: Props) {
  const { colors, minTap } = useTheme();
  const size = Math.max(48, minTap);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surfaceAlt,
        opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
      })}>
      {children}
    </Pressable>
  );
}
