import { router } from 'expo-router';

import { withFeatureGate } from '@/components/feature-gate';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { DEFAULT_PROFILE_ID, type ProfileNameError } from '@/lib/profiles';
import { useProfiles } from '@/state/profiles';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const ERROR_KEYS: Record<ProfileNameError, TranslationKey> = {
  empty: 'profiles.error.empty',
  long: 'profiles.error.long',
  duplicate: 'profiles.error.duplicate',
  full: 'profiles.error.full',
  'bad-id': 'profiles.error.empty',
};

function ProfilesScreen() {
  const t = useT();
  const { colors, easyMode } = useTheme();
  const { profiles, activeId, addProfile, switchProfile, removeProfile, maxProfiles } = useProfiles();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, fontSize: easyMode ? 20 : 17 },
  ];

  const labelFor = (profile: { id: string; name: string }) =>
    profile.id === DEFAULT_PROFILE_ID || !profile.name ? t('profiles.defaultName') : profile.name;

  const handleAdd = () => {
    setError(null);
    const problem = addProfile(name);
    if (problem) {
      setError(t(ERROR_KEYS[problem]));
      return;
    }
    setName('');
    setConfirmRemove(null);
    router.replace('/');
  };

  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('profiles.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('profiles.subtitle')}
      </AppText>
      <Card tone="soft" style={styles.card}>
        <AppText variant="small" color="textMuted" testID="profiles-count">
          {t('profiles.limit', { count: profiles.length, max: maxProfiles })}
        </AppText>
        <AppText variant="small" color="textMuted">
          {t('profiles.note')}
        </AppText>
      </Card>

      <View testID="profiles-list">
        {profiles.map((profile) => {
          const active = profile.id === activeId;
          const isDefault = profile.id === DEFAULT_PROFILE_ID;
          return (
            <Card key={profile.id} style={styles.card} testID={`profile-row-${profile.id}`}>
              <View style={styles.rowTop}>
                <AppText variant="heading" style={styles.flex} testID={`profile-name-${profile.id}`}>
                  {labelFor(profile)}
                </AppText>
                {active ? (
                  <AppText variant="smallStrong" color="primary" testID="profile-active-badge">
                    {t('profiles.active')}
                  </AppText>
                ) : null}
              </View>
              {!active ? (
                <AppButton
                  testID={`profile-switch-${profile.id}`}
                  label={t('profiles.switch')}
                  variant="secondary"
                  onPress={() => {
                    switchProfile(profile.id);
                    setConfirmRemove(null);
                    router.replace('/');
                  }}
                />
              ) : null}
              {!isDefault ? (
                <AppButton
                  testID={`profile-remove-${profile.id}`}
                  label={confirmRemove === profile.id ? t('profiles.removeConfirm') : t('profiles.remove')}
                  variant="ghost"
                  onPress={() => {
                    if (confirmRemove !== profile.id) {
                      setConfirmRemove(profile.id);
                      return;
                    }
                    setConfirmRemove(null);
                    removeProfile(profile.id);
                    router.replace('/');
                  }}
                />
              ) : null}
            </Card>
          );
        })}
      </View>

      <Card style={styles.card}>
        <AppText variant="heading">{t('profiles.addTitle')}</AppText>
        <AppText variant="small" color="textMuted">
          {t('profiles.limitNote', { max: maxProfiles })}
        </AppText>
        <AppText variant="smallStrong">{t('profiles.nameLabel')}</AppText>
        <TextInput
          testID="profile-name-input"
          value={name}
          onChangeText={(text) => {
            setName(text);
            setError(null);
          }}
          placeholder={t('profiles.namePlaceholder')}
          placeholderTextColor={colors.textMuted}
          maxLength={30}
          style={inputStyle}
        />
        {error ? (
          <AppText variant="smallStrong" color="danger" testID="profile-error">
            {error}
          </AppText>
        ) : null}
        <AppButton
          testID="profile-add"
          label={t('profiles.add')}
          disabled={profiles.length >= maxProfiles || name.trim().length === 0}
          onPress={handleAdd}
        />
      </Card>
    </Screen>
  );
}

export default withFeatureGate('sharedProfiles', ProfilesScreen);

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.md },
  card: { gap: spacing.sm, marginBottom: spacing.md },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
  },
});
