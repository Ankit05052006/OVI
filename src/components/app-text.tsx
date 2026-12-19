import { Text, type TextProps } from 'react-native';

import { scaledSize, typeScale, type Palette, type TypeVariant } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export type AppTextProps = TextProps & {
  variant?: TypeVariant;
  color?: keyof Palette;
  center?: boolean;
};

export function AppText({
  variant = 'body',
  color = 'text',
  center = false,
  style,
  ...rest
}: AppTextProps) {
  const { colors, easyMode, fontFor } = useTheme();
  const spec = typeScale[variant];
  return (
    <Text
      {...rest}
      style={[
        {
          color: colors[color],
          fontFamily: fontFor(spec.weight),
          fontSize: scaledSize(spec.size, easyMode),
          lineHeight: scaledSize(spec.line, easyMode),
        },
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}
