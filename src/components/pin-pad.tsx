import { Delete } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { PIN_LENGTH } from '@/lib/pin-rules';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'empty', '0', 'delete'] as const;

type Props = {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (pin: string) => void;
  length?: number;
  disabled?: boolean;
};

export function PinPad({ value, onChange, onComplete, length = PIN_LENGTH, disabled = false }: Props) {
  const { colors } = useTheme();

  const press = (key: string) => {
    if (disabled || key === 'empty') return;
    if (key === 'delete') {
      onChange(value.slice(0, -1));
      return;
    }
    if (value.length >= length) return;
    const next = value + key;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  return (
    <View style={styles.wrap}>
      <View
        style={styles.dots}
        accessibilityLabel={`PIN, ${value.length} of ${length} digits`}
        testID="pin-dots">
        {Array.from({ length }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              {
                borderColor: colors.primary,
                backgroundColor: index < value.length ? colors.primary : 'transparent',
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.grid}>
        {KEYS.map((key) =>
          key === 'empty' ? (
            <View key={key} style={styles.key} />
          ) : (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === 'delete' ? 'Delete' : key}
              disabled={disabled}
              testID={`pin-key-${key}`}
              onPress={() => press(key)}
              style={({ pressed }) => [
                styles.key,
                {
                  backgroundColor:
                    key === 'delete' ? 'transparent' : pressed ? colors.surfaceAlt : colors.surface,
                  borderWidth: key === 'delete' ? 0 : 1,
                  borderColor: colors.border,
                  opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
                },
              ]}>
              {key === 'delete' ? (
                <Delete size={24} color={colors.text} />
              ) : (
                <AppText variant="heading">{key}</AppText>
              )}
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.xxl },
  dots: { flexDirection: 'row', gap: spacing.lg },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 3 * 72 + 2 * 14,
    justifyContent: 'center',
    gap: 14,
  },
  key: {
    width: 72,
    height: 64,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
