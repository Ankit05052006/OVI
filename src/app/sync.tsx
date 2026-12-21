import * as Crypto from 'expo-crypto';

import { withFeatureGate } from '@/components/feature-gate';
import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { getPushToken } from '@/lib/push';
import {
  SyncError,
  apiBaseUrl,
  deleteCloudCopy,
  registerPushToken,
  restoreFromCloud,
  syncToCloud,
  type SyncErrorCode,
} from '@/lib/sync';
import { generateRecoveryCode, normalizeRecoveryCode } from '@/lib/sync-code';
import { useCycleData } from '@/state/cycle-data';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Message = { kind: 'ok' | 'error'; text: string } | null;

const ERROR_KEYS: Record<SyncErrorCode, TranslationKey> = {
  NO_SERVER: 'sync.noServer',
  OFFLINE: 'sync.offline',
  INVALID_CODE: 'sync.invalidCode',
  WRONG_CODE: 'sync.wrongCode',
  NO_CLOUD_COPY: 'sync.noCloudCopy',
  CONFLICT: 'sync.serverError',
  PUSH_FAILED: 'sync.pushFailed',
  SERVER: 'sync.serverError',
};

function SyncScreen() {
  const t = useT();
  const { colors, fontFor, easyMode } = useTheme();
  const { cycles, entries, replaceAll } = useCycleData();
  const { settings, update } = useSettings();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const baseUrl = apiBaseUrl();
  const syncCode = settings.syncCode;

  const errorText = (error: unknown): string => {
    return t(error instanceof SyncError ? ERROR_KEYS[error.code] : 'sync.serverError');
  };

  const run = async (action: string, work: () => Promise<string>) => {
    if (busy) return;
    setBusy(action);
    setMessage(null);
    try {
      const text = await work();
      setMessage({ kind: 'ok', text });
    } catch (error) {
      setMessage({ kind: 'error', text: errorText(error) });
    }
    setBusy(null);
  };

  const handleCreate = () =>
    run('create', async () => {
      const code = generateRecoveryCode((count) => Crypto.getRandomBytes(count));
      await syncToCloud(code, cycles, Object.values(entries), baseUrl);
      update({ syncCode: code });
      return t('sync.synced');
    });

  const handleSync = () =>
    run('sync', async () => {
      if (!syncCode) return t('sync.invalidCode');
      await syncToCloud(syncCode, cycles, Object.values(entries), baseUrl);
      return t('sync.synced');
    });

  const handleRestore = (rawCode: string) =>
    run('restore', async () => {
      const code = normalizeRecoveryCode(rawCode);
      if (!code) throw new SyncError('INVALID_CODE');
      const payload = await restoreFromCloud(code, baseUrl);
      await replaceAll(payload);
      update({ syncCode: code });
      setInput('');
      return t('sync.restored');
    });

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setConfirmDelete(false);
    void run('delete', async () => {
      if (!syncCode) return t('sync.deleted');
      await deleteCloudCopy(syncCode, baseUrl);
      update({ syncCode: null });
      return t('sync.deleted');
    });
  };

  const handleForget = () => {
    update({ syncCode: null });
    setMessage({ kind: 'ok', text: t('sync.forgotten') });
  };

  const handlePush = () =>
    run('push', async () => {
      if (!syncCode) return t('sync.pushFailed');
      const token = await getPushToken();
      if (!token) throw new SyncError('PUSH_FAILED');
      await registerPushToken(syncCode, token, 'android', baseUrl);
      return t('sync.pushOn');
    });

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      color: colors.text,
      fontFamily: fontFor('regular'),
      fontSize: easyMode ? 21 : 18,
      lineHeight: easyMode ? 30 : 27,
    },
  ];

  return (
    <Screen>
      <BackRow />
      <AppText variant="title" style={styles.title}>
        {t('sync.title')}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.intro}>
        {t('sync.intro')}
      </AppText>

      {!baseUrl ? (
        <Card tone="accent" style={styles.card}>
          <AppText variant="smallStrong" color="onAccentSoft" testID="sync-no-server">
            {t('sync.noServer')}
          </AppText>
        </Card>
      ) : null}

      {syncCode ? (
        <>
          <Card style={styles.card}>
            <AppText variant="smallStrong">{t('sync.codeLabel')}</AppText>
            <AppText variant="heading" color="primary" selectable testID="sync-code">
              {syncCode}
            </AppText>
            <AppText variant="small" color="textMuted">
              {t('sync.codeHelp')}
            </AppText>
          </Card>

          <Card style={styles.card}>
            <AppText variant="heading">{t('sync.cloudTitle')}</AppText>
            <AppText variant="body" color="textMuted">
              {t('sync.restoreBody')}
            </AppText>
            <AppButton
              label={t('sync.syncNow')}
              onPress={() => void handleSync()}
              disabled={!baseUrl || busy !== null}
              testID="sync-now"
            />
            <AppButton
              variant="secondary"
              label={t('sync.restore')}
              onPress={() => void handleRestore(syncCode)}
              disabled={!baseUrl || busy !== null}
              testID="sync-restore"
            />
            {Platform.OS === 'android' ? (
              <View style={styles.pushBlock}>
                <AppText variant="smallStrong">{t('sync.pushTitle')}</AppText>
                <AppText variant="small" color="textMuted">
                  {t('sync.pushBody')}
                </AppText>
                <AppButton
                  variant="secondary"
                  label={t('sync.pushEnable')}
                  onPress={() => void handlePush()}
                  disabled={!baseUrl || busy !== null}
                  testID="sync-push"
                />
              </View>
            ) : null}
          </Card>

          <Card style={styles.card}>
            <AppButton
              variant="ghost"
              label={t('sync.forget')}
              onPress={handleForget}
              testID="sync-forget"
            />
            <AppButton
              variant="ghost"
              label={confirmDelete ? t('sync.deleteConfirm') : t('sync.deleteCloud')}
              onPress={handleDelete}
              disabled={!baseUrl || busy !== null}
              testID="sync-delete"
            />
          </Card>
        </>
      ) : (
        <>
          <Card style={styles.card}>
            <AppText variant="heading">{t('sync.createTitle')}</AppText>
            <AppText variant="body" color="textMuted">
              {t('sync.createBody')}
            </AppText>
            <AppButton
              label={t('sync.create')}
              onPress={() => void handleCreate()}
              disabled={!baseUrl || busy !== null}
              testID="sync-create"
            />
          </Card>

          <Card style={styles.card}>
            <AppText variant="heading">{t('sync.haveCode')}</AppText>
            <AppText variant="body" color="textMuted">
              {t('sync.restoreBody')}
            </AppText>
            <TextInput
              testID="sync-input"
              value={input}
              onChangeText={(text) => {
                setInput(text);
                setMessage(null);
              }}
              placeholder={t('sync.restorePlaceholder')}
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={24}
              style={inputStyle}
            />
            <AppButton
              variant="secondary"
              label={t('sync.restore')}
              onPress={() => void handleRestore(input)}
              disabled={!baseUrl || busy !== null}
              testID="sync-restore"
            />
          </Card>
        </>
      )}

      {message ? (
        <AppText
          variant="smallStrong"
          color={message.kind === 'error' ? 'danger' : 'accent'}
          testID="sync-status">
          {message.text}
        </AppText>
      ) : null}
    </Screen>
  );
}

export default withFeatureGate('cloudSync', SyncScreen);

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
  pushBlock: { gap: spacing.xs, marginTop: spacing.xs },
});
