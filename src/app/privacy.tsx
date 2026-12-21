import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { StyleSheet } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { PRIVACY_POLICY_URL, SUPPORT_URL, TERMS_URL } from '@/lib/links';
import { spacing } from '@/theme/tokens';

const POINTS: TranslationKey[] = ['privacy.point1', 'privacy.point2', 'privacy.point3', 'privacy.point4'];

export default function PrivacyScreen() {
  const t = useT();
  return (
    <Screen>
      <BackRow />
      <AppText variant="title" style={styles.title}>
        {t('privacy.title')}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.intro}>
        {t('privacy.intro')}
      </AppText>
      {POINTS.map((key) => (
        <Card key={key} style={styles.card}>
          <AppText variant="body">{t(key)}</AppText>
        </Card>
      ))}
      <AppButton
        variant="secondary"
        label={t('privacy.policyLink')}
        onPress={() => void WebBrowser.openBrowserAsync(PRIVACY_POLICY_URL)}
        testID="open-privacy-policy"
        style={styles.backButton}
      />
      <AppButton
        variant="secondary"
        label={t('legal.termsLink')}
        onPress={() => void WebBrowser.openBrowserAsync(TERMS_URL)}
        testID="open-terms"
        style={styles.backButton}
      />
      <AppButton
        variant="secondary"
        label={t('legal.supportLink')}
        onPress={() => void WebBrowser.openBrowserAsync(SUPPORT_URL)}
        testID="open-support"
        style={styles.backButton}
      />
      <AppButton
        variant="secondary"
        label={t('privacy.back')}
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/more');
        }}
        style={styles.backButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  intro: { marginTop: spacing.sm, marginBottom: spacing.xl },
  card: { marginBottom: spacing.md },
  backButton: { marginTop: spacing.sm },
});
