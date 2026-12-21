import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { OviMark } from '@/components/wordmark';
import { useT } from '@/i18n/use-t';
import { PRIVACY_POLICY_URL, SUPPORT_URL, TERMS_URL } from '@/lib/links';
import { spacing } from '@/theme/tokens';

export default function AboutScreen() {
  const t = useT();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <BackRow />
      <View style={styles.hero}>
        <OviMark size={72} />
        <AppText variant="title" center>
          {t('about.title')}
        </AppText>
        <AppText variant="small" color="textMuted" center>
          {t('about.version', { version })}
        </AppText>
      </View>
      <Card style={styles.card}>
        <AppText variant="body">{t('about.body1')}</AppText>
      </Card>
      <Card style={styles.card}>
        <AppText variant="body">{t('about.body2')}</AppText>
      </Card>
      <Card style={styles.card} tone="soft">
        <AppText variant="body">{t('about.body3')}</AppText>
      </Card>
      <Card style={styles.card} tone="soft">
        <AppText variant="smallStrong" color="danger">
          {t('legal.disclaimerTitle')}
        </AppText>
        <AppText variant="body">{t('legal.disclaimerBody')}</AppText>
        <AppText variant="small" color="textMuted">
          {t('legal.termsSummary')}
        </AppText>
      </Card>
      <AppButton
        variant="secondary"
        label={t('privacy.policyLink')}
        onPress={() => void WebBrowser.openBrowserAsync(PRIVACY_POLICY_URL)}
        testID="about-privacy-policy"
        style={styles.backButton}
      />
      <AppButton
        variant="secondary"
        label={t('legal.termsLink')}
        onPress={() => void WebBrowser.openBrowserAsync(TERMS_URL)}
        testID="about-terms"
        style={styles.backButton}
      />
      <AppButton
        variant="secondary"
        label={t('legal.supportLink')}
        onPress={() => void WebBrowser.openBrowserAsync(SUPPORT_URL)}
        testID="about-support"
        style={styles.backButton}
      />
      <AppButton
        variant="secondary"
        label={t('about.back')}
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
  hero: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg, marginBottom: spacing.xl },
  card: { marginBottom: spacing.md },
  backButton: { marginTop: spacing.sm },
});
