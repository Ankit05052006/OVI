import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';

import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';

const DECORATIVE =
  Platform.OS === 'web'
    ? ({ 'aria-hidden': true } as object)
    : ({ accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as object);

export function OviMark({ size = 40 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" {...DECORATIVE}>
      <Circle cx="24" cy="24" r="23" fill={colors.primarySoft} />
      <Ellipse cx="24" cy="25" rx="11" ry="14" fill={colors.primary} />
      <Ellipse cx="19.5" cy="19" rx="3.2" ry="4.4" fill={colors.bg} opacity={0.5} />
      <Circle cx="35" cy="13" r="4" fill={colors.accent} />
    </Svg>
  );
}

export function Wordmark({ size = 36 }: { size?: number }) {
  return (
    <View style={styles.row}>
      <OviMark size={size} />
      <AppText variant={size >= 36 ? 'heading' : 'bodyStrong'}>Ovisphere</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
