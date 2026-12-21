import { useState } from 'react';

import { withFeatureGate } from '@/components/feature-gate';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { useT } from '@/i18n/use-t';
import { makeBackup, readBackup } from '@/lib/backup';
import { MIN_PASSPHRASE_LENGTH } from '@/lib/backup-crypto';
import { toISODate } from '@/lib/dates';
import { canPickFile, pickBackupFile, saveTextFile } from '@/lib/transfer';
import { useCycleData } from '@/state/cycle-data';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function BackupScreen() {
  const t = useT();
  const { colors, fontFor, easyMode } = useTheme();
  const { cycles, entries, replaceAll } = useCycleData();

  const [passphrase, setPassphrase] = useState('');
  const [confirm, setConfirm] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [createdMessage, setCreatedMessage] = useState<string | null>(null);
  const [createdText, setCreatedText] = useState<string | null>(null);

  const [restoreText, setRestoreText] = useState('');
  const [restorePassphrase, setRestorePassphrase] = useState('');
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);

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

  const handleCreate = async () => {
    setCreateError(null);
    setCreatedMessage(null);
    if (passphrase.length < MIN_PASSPHRASE_LENGTH) {
      setCreateError(t('backup.passphraseShort'));
      return;
    }
    if (passphrase !== confirm) {
      setCreateError(t('backup.passphraseMismatch'));
      return;
    }
    setBusy(true);
    try {
      const text = await makeBackup(cycles, Object.values(entries), passphrase);
      setCreatedText(text);
      await saveTextFile(`ovisphere-backup-${toISODate(new Date())}.ovibackup`, text);
      setCreatedMessage(t('backup.created'));
    } catch {
      setCreateError(t('common.somethingWrong'));
    }
    setBusy(false);
  };

  const handlePickFile = async () => {
    setRestoreError(null);
    const text = await pickBackupFile();
    if (!text) return;
    setRestoreText(text);
    setRestoreMessage(t('backup.fileLoaded'));
  };

  const handleRestore = async () => {
    setRestoreError(null);
    setRestoreMessage(null);
    if (!restoreText.trim() || !restorePassphrase) {
      setRestoreError(t('backup.empty'));
      return;
    }
    setBusy(true);
    try {
      const payload = await readBackup(restoreText, restorePassphrase);
      await replaceAll(payload);
      setRestoreMessage(
        t('backup.restored', { periods: payload.cycles.length, checkins: payload.entries.length }),
      );
      setRestorePassphrase('');
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setRestoreError(code === 'WRONG_PASSPHRASE' ? t('backup.wrongPassphrase') : t('backup.invalid'));
    }
    setBusy(false);
  };

  return (
    <Screen>
      <BackRow />
      <AppText variant="title" style={styles.title}>
        {t('backup.title')}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.intro}>
        {t('backup.intro')}
      </AppText>

      <Card tone="accent" style={styles.card}>
        <AppText variant="smallStrong" color="onAccentSoft">
          {t('backup.warning')}
        </AppText>
      </Card>

      <Card style={styles.card}>
        <AppText variant="heading">{t('backup.createTitle')}</AppText>
        <AppText variant="body" color="textMuted">
          {t('backup.createBody')}
        </AppText>
        <View style={styles.field}>
          <AppText variant="smallStrong">{t('backup.passphrase')}</AppText>
          <TextInput
            testID="backup-passphrase"
            value={passphrase}
            onChangeText={(text) => {
              setPassphrase(text);
              setCreateError(null);
            }}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={t('backup.passphrase')}
            placeholderTextColor={colors.textMuted}
            style={inputStyle}
          />
        </View>
        <View style={styles.field}>
          <AppText variant="smallStrong">{t('backup.confirmPassphrase')}</AppText>
          <TextInput
            testID="backup-confirm"
            value={confirm}
            onChangeText={(text) => {
              setConfirm(text);
              setCreateError(null);
            }}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={t('backup.confirmPassphrase')}
            placeholderTextColor={colors.textMuted}
            style={inputStyle}
          />
        </View>
        {createError ? (
          <AppText variant="smallStrong" color="danger" testID="backup-create-error">
            {createError}
          </AppText>
        ) : null}
        {createdMessage ? (
          <AppText variant="smallStrong" color="accent" testID="backup-created">
            {createdMessage}
          </AppText>
        ) : null}
        <AppButton
          label={t('backup.create')}
          onPress={() => void handleCreate()}
          disabled={busy}
          testID="backup-create"
        />
        {createdText ? (
          <AppButton
            variant="secondary"
            label={t('backup.saveAgain')}
            onPress={() => void saveTextFile(`ovisphere-backup-${toISODate(new Date())}.ovibackup`, createdText)}
            testID="backup-save-again"
          />
        ) : null}
      </Card>

      <Card style={styles.card}>
        <AppText variant="heading">{t('backup.restoreTitle')}</AppText>
        <AppText variant="body" color="textMuted">
          {t('backup.restoreBody')}
        </AppText>
        {canPickFile() ? (
          <AppButton
            variant="secondary"
            label={t('backup.chooseFile')}
            onPress={() => void handlePickFile()}
            testID="backup-pick"
          />
        ) : null}
        <View style={styles.field}>
          <AppText variant="smallStrong">{t('backup.textLabel')}</AppText>
          <TextInput
            testID="backup-text"
            value={restoreText}
            onChangeText={(text) => {
              setRestoreText(text);
              setRestoreError(null);
            }}
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={t('backup.textPlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={[inputStyle, styles.textArea]}
          />
        </View>
        <View style={styles.field}>
          <AppText variant="smallStrong">{t('backup.restorePassphrase')}</AppText>
          <TextInput
            testID="backup-passphrase-restore"
            value={restorePassphrase}
            onChangeText={(text) => {
              setRestorePassphrase(text);
              setRestoreError(null);
            }}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={t('backup.restorePassphrase')}
            placeholderTextColor={colors.textMuted}
            style={inputStyle}
          />
        </View>
        {restoreError ? (
          <AppText variant="smallStrong" color="danger" testID="backup-restore-error">
            {restoreError}
          </AppText>
        ) : null}
        {restoreMessage ? (
          <AppText variant="smallStrong" color="accent" testID="backup-restore-message">
            {restoreMessage}
          </AppText>
        ) : null}
        <AppButton
          label={t('backup.restore')}
          onPress={() => void handleRestore()}
          disabled={busy}
          testID="backup-restore"
        />
      </Card>
    </Screen>
  );
}

export default withFeatureGate('encryptedBackup', BackupScreen);

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  intro: { marginTop: spacing.sm, marginBottom: spacing.lg },
  card: { marginBottom: spacing.lg, gap: spacing.md },
  field: { gap: spacing.xs },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
});
