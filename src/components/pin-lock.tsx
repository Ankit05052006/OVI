import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useT } from '@/i18n/use-t';
import { useSettings } from '@/state/settings';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';
import { PinPad } from './pin-pad';
import { OviMark } from './wordmark';

export function PinLock() {
  const { unlock } = useSettings();
  const t = useT();
  const { colors } = useTheme();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const onComplete = async (entered: string) => {
    const ok = await unlock(entered);
    if (!ok) {
      setError(true);
      setPin('');
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.inner}>
        <OviMark size={64} />
        <AppText variant="title" center>
          {t('pin.unlockTitle')}
        </AppText>
        <AppText variant="body" color="textMuted" center>
          {t('pin.unlockSubtitle')}
        </AppText>
        <PinPad
          value={pin}
          onChange={(next) => {
            setError(false);
            setPin(next);
          }}
          onComplete={onComplete}
        />
        {error ? (
          <AppText variant="smallStrong" color="danger" center testID="pin-error">
            {t('pin.wrong')}
          </AppText>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
});
