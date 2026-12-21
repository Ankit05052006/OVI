import { useEffect, useState } from 'react';

import { DraftNotice } from '@/components/draft-notice';
import { withFeatureGate } from '@/components/feature-gate';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { scopedKeyForActive } from '@/lib/active-profile';
import { formatDateRange, toISODate } from '@/lib/dates';
import {
  SIGNAL_KEY,
  activeGrants,
  makeGrant,
  parseGrants,
  revokeGrant,
  signalFor,
  type SignalGrant,
} from '@/lib/signals';
import * as storage from '@/lib/storage';
import { shareOrCopyText } from '@/lib/transfer';
import { useCycleData } from '@/state/cycle-data';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function newGrantId(): string {
  return `sig-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function ShareSignalScreen() {
  const t = useT();
  const { colors, language, fontFor, easyMode } = useTheme();
  const { entries } = useCycleData();
  const [grants, setGrants] = useState<SignalGrant[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const todayISO = toISODate(new Date());
  const signalKey = scopedKeyForActive(SIGNAL_KEY);
  const latest = Object.values(entries).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))[0] ?? null;
  const current = signalFor(latest);

  useEffect(() => {
    let alive = true;
    storage
      .getItem(signalKey)
      .then((raw) => {
        if (alive) setGrants(parseGrants(raw));
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [signalKey]);

  const saveGrants = (next: SignalGrant[]) => {
    setGrants(next);
    storage.setItem(signalKey, JSON.stringify(next)).catch(() => setError(t('common.somethingWrong')));
  };

  const messageFor = (grant: SignalGrant) =>
    t('signal.message', {
      label: t(`signal.${grant.signal}.label` as TranslationKey),
      body: t(`signal.${grant.signal}.body` as TranslationKey),
      date: formatDateRange(grant.expiresOn, grant.expiresOn, language),
    });

  const handleCreate = () => {
    setError(null);
    setStatus(null);
    if (recipient.trim().length === 0) {
      setError(t('signal.recipientMissing'));
      return;
    }
    const grant = makeGrant(recipient, current, todayISO, newGrantId());
    saveGrants([grant, ...grants]);
    setRecipient('');
  };

  const handleCopy = async (grant: SignalGrant) => {
    setStatus(null);
    const ok = await shareOrCopyText(messageFor(grant));
    setStatus(ok ? t('signal.messageReady') : t('signal.copyFailed'));
  };

  const active = activeGrants(grants, todayISO);
  const past = grants.filter((grant) => !active.some((item) => item.id === grant.id));

  return (
    <Screen>
      <BackRow />
      <AppText variant="title" style={styles.title}>
        {t('signal.title')}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.intro}>
        {t('signal.intro')}
      </AppText>
      <DraftNotice />

      <Card tone="accent" style={styles.card}>
        <AppText variant="smallStrong" color="onAccentSoft">
          {t('signal.todayTitle')}
        </AppText>
        <AppText variant="heading" color="onAccentSoft" testID="signal-today">
          {t(`signal.${current}.label` as TranslationKey)}
        </AppText>
        <AppText variant="body" color="onAccentSoft">
          {t(`signal.${current}.body` as TranslationKey)}
        </AppText>
        <AppText variant="small" color="onAccentSoft">
          {latest ? t('signal.todayNote') : t('signal.noCheckin')}
        </AppText>
      </Card>

      <Card style={styles.card}>
        <AppText variant="smallStrong">{t('signal.recipient')}</AppText>
        <TextInput
          testID="signal-recipient"
          value={recipient}
          onChangeText={(text) => {
            setRecipient(text);
            setError(null);
          }}
          placeholder={t('signal.recipientPlaceholder')}
          placeholderTextColor={colors.textMuted}
          maxLength={60}
          style={[
            styles.input,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
              fontFamily: fontFor('regular'),
              fontSize: easyMode ? 21 : 18,
              lineHeight: easyMode ? 30 : 27,
            },
          ]}
        />
        {error ? (
          <AppText variant="smallStrong" color="danger" testID="signal-error">
            {error}
          </AppText>
        ) : null}
        <AppButton label={t('signal.create')} onPress={handleCreate} testID="signal-create" />
        {status ? (
          <AppText
            variant="smallStrong"
            color={status === t('signal.copyFailed') ? 'danger' : 'accent'}
            testID="signal-status">
            {status}
          </AppText>
        ) : null}
      </Card>

      <Card style={styles.card}>
        <AppText variant="heading">{t('signal.activeTitle')}</AppText>
        {!loaded ? null : active.length === 0 ? (
          <AppText variant="body" color="textMuted" testID="signal-none">
            {t('signal.none')}
          </AppText>
        ) : (
          active.map((grant) => {
            const message = messageFor(grant);
            return (
              <View key={grant.id} style={styles.grant} testID={`signal-grant-${grant.id}`}>
                <AppText variant="bodyStrong">{grant.recipient}</AppText>
                <AppText variant="small" color="textMuted">
                  {message}
                </AppText>
                <View style={styles.actions}>
                  <AppButton
                    variant="secondary"
                    label={Platform.OS === 'web' ? t('signal.copy') : t('signal.share')}
                    onPress={() => void handleCopy(grant)}
                    testID={`signal-copy-${grant.id}`}
                  />
                  <AppButton
                    variant="ghost"
                    label={t('signal.revoke')}
                    onPress={() => {
                      setStatus(null);
                      saveGrants(revokeGrant(grants, grant.id));
                    }}
                    testID={`signal-revoke-${grant.id}`}
                  />
                </View>
              </View>
            );
          })
        )}
      </Card>

      {past.length > 0 ? (
        <Card style={styles.card}>
          <AppText variant="heading">{t('signal.recentTitle')}</AppText>
          {past.map((grant) => (
            <View key={grant.id} style={styles.pastRow} testID={`signal-past-${grant.id}`}>
              <AppText variant="bodyStrong">{grant.recipient}</AppText>
              <AppText variant="small" color="textMuted">
                {t(`signal.${grant.signal}.label` as TranslationKey)} ·{' '}
                {grant.revoked ? t('signal.revoked') : t('signal.expired')}
              </AppText>
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

export default withFeatureGate('shareSignal', ShareSignalScreen);

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  intro: { marginTop: spacing.sm, marginBottom: spacing.lg },
  card: { marginBottom: spacing.lg, gap: spacing.md },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  grant: { gap: spacing.xs, paddingTop: spacing.sm },
  actions: { gap: spacing.sm, marginTop: spacing.xs },
  pastRow: { gap: 2, paddingVertical: spacing.xs },
});
