import { router } from 'expo-router';
import {
  Bell,
  BookOpen,
  ChefHat,
  ChevronRight,
  CloudUpload,
  Download,
  EyeOff,
  FileText,
  Gamepad2,
  HeartPulse,
  Info,
  LogOut,
  Languages,
  Lock,
  Send,
  ShieldCheck,
  TrendingUp,
  TriangleAlert,
  Type,
  Users,
} from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { LifeStageOptions } from '@/components/life-stage-options';
import { ListRow } from '@/components/list-row';
import { OptionCard } from '@/components/option-card';
import { PinPad } from '@/components/pin-pad';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { LANGUAGES } from '@/i18n/languages';
import { useT } from '@/i18n/use-t';
import { isFeatureEnabled, type FeatureFlag } from '@/features/flags';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const CARE_ITEMS: {
  key: TranslationKey;
  href:
    | '/reminders'
    | '/report'
    | '/warning-signs'
    | '/share-signal'
    | '/learn'
    | '/kitchen'
    | '/games'
    | '/trackers'
    | '/planner'
    | '/tools'
    | '/office'
    | '/community'
    | '/profiles';
  Icon: typeof TrendingUp;
  testID: string;
  flag: FeatureFlag;
}[] = [
  { key: 'kitchen.open', href: '/kitchen', Icon: ChefHat, testID: 'open-kitchen', flag: 'recipeKitchen' },
  { key: 'games.open', href: '/games', Icon: Gamepad2, testID: 'open-games', flag: 'games' },
  { key: 'trackers.open', href: '/trackers', Icon: HeartPulse, testID: 'open-trackers', flag: 'lifeTrackers' },
  { key: 'planner.open', href: '/planner', Icon: FileText, testID: 'open-planner', flag: 'weeklyRhythms' },
  { key: 'tools.open', href: '/tools', Icon: HeartPulse, testID: 'open-tools', flag: 'moreTools' },
  { key: 'office.open', href: '/office', Icon: FileText, testID: 'open-office', flag: 'office' },
  { key: 'community.open', href: '/community', Icon: HeartPulse, testID: 'open-community', flag: 'community' },
  { key: 'profiles.open', href: '/profiles', Icon: Users, testID: 'open-profiles', flag: 'sharedProfiles' },
  { key: 'more.reminders', href: '/reminders', Icon: Bell, testID: 'open-reminders', flag: 'reminders' },
  { key: 'more.doctorReport', href: '/report', Icon: FileText, testID: 'open-report', flag: 'doctorReport' },
  { key: 'more.warningSigns', href: '/warning-signs', Icon: TriangleAlert, testID: 'open-warning-signs', flag: 'warningSigns' },
  { key: 'more.shareSignal', href: '/share-signal', Icon: Send, testID: 'open-share-signal', flag: 'shareSignal' },
  { key: 'more.learn', href: '/learn', Icon: BookOpen, testID: 'open-learn', flag: 'learnCards' },
];

type PinSetup = { first: string | null; pin: string; error: string | null };

export default function MoreScreen() {
  const t = useT();
  const { colors, minTap } = useTheme();
  const { settings, update, enablePin, disablePin, lock, enableDecoyPin, disableDecoyPin } = useSettings();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [lifeStageOpen, setLifeStageOpen] = useState(false);
  const [pinSetup, setPinSetup] = useState<PinSetup | null>(null);
  const [decoySetup, setDecoySetup] = useState<PinSetup | null>(null);

  const currentLanguage = LANGUAGES.find((lang) => lang.code === settings.language) ?? LANGUAGES[0];

  const onPinComplete = async (entered: string) => {
    if (!pinSetup) return;
    if (pinSetup.first === null) {
      setPinSetup({ first: entered, pin: '', error: null });
      return;
    }
    if (pinSetup.first !== entered) {
      setPinSetup({ first: null, pin: '', error: t('onboarding.pinMismatch') });
      return;
    }
    await enablePin(entered);
    setPinSetup(null);
  };

  const onDecoyComplete = async (entered: string) => {
    if (!decoySetup) return;
    if (decoySetup.first === null) {
      setDecoySetup({ first: entered, pin: '', error: null });
      return;
    }
    if (decoySetup.first !== entered) {
      setDecoySetup({ first: null, pin: '', error: t('onboarding.pinMismatch') });
      return;
    }
    await enableDecoyPin(entered);
    setDecoySetup(null);
  };

  const separator = <View style={[styles.separator, { backgroundColor: colors.border }]} />;

  return (
    <Screen>
      <AppText variant="title">{t('more.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('more.subtitle')}
      </AppText>

      <AppText variant="smallStrong" color="primary" style={styles.section}>
        {t('more.sectionSettings')}
      </AppText>
      <Card style={styles.group}>
        <ListRow
          icon={<Type size={20} color={colors.accent} />}
          title={t('more.easyMode')}
          body={t('more.easyModeBody')}
          right={
            <Switch
              accessibilityLabel={t('more.easyMode')}
              testID="easy-mode-switch"
              value={settings.easyMode}
              onValueChange={(value) => update({ easyMode: value })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
            />
          }
        />
        {separator}
        <ListRow
          icon={<Type size={20} color={colors.accent} />}
          title={t('more.lowLiteracy')}
          body={t('more.lowLiteracyBody')}
          right={
            <Switch
              accessibilityLabel={t('more.lowLiteracy')}
              testID="low-literacy-switch"
              value={settings.lowLiteracy}
              onValueChange={(value) => update({ lowLiteracy: value })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
            />
          }
        />
        {isFeatureEnabled('oviGuide') ? (
          <>
            {separator}
            <ListRow
              icon={<EyeOff size={20} color={colors.accent} />}
              title={t('more.oviQuiet')}
              body={t('more.oviQuietBody')}
              right={
                <Switch
                  accessibilityLabel={t('more.oviQuiet')}
                  testID="ovi-quiet-switch"
                  value={settings.oviQuiet}
                  onValueChange={(value) => update({ oviQuiet: value })}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor={colors.surface}
                />
              }
            />
          </>
        ) : null}
        {separator}
        <ListRow
          icon={<Languages size={20} color={colors.accent} />}
          title={t('more.language')}
          right={
            <View style={styles.rightInline}>
              <AppText variant="small" color="textMuted">
                {currentLanguage.nativeName}
              </AppText>
              <ChevronRight size={20} color={colors.textMuted} />
            </View>
          }
          onPress={() => setLanguageOpen(true)}
          testID="open-language"
        />
        {separator}
        <ListRow
          icon={<Users size={20} color={colors.accent} />}
          title={t('more.lifeStage')}
          body={t('more.lifeStageBody')}
          right={<ChevronRight size={20} color={colors.textMuted} />}
          onPress={() => setLifeStageOpen(true)}
          testID="open-life-stage"
        />
        {separator}
        <ListRow
          icon={<Lock size={20} color={colors.accent} />}
          title={t('more.pin')}
          body={t('more.pinBody')}
          right={
            <Switch
              accessibilityLabel={t('more.pin')}
              testID="pin-switch"
              value={Boolean(settings.pinHash)}
              onValueChange={(value) => {
                if (value) setPinSetup({ first: null, pin: '', error: null });
                else disablePin();
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
            />
          }
        />
        {settings.pinHash ? (
          <>
            {separator}
            <ListRow
              icon={<ShieldCheck size={20} color={colors.accent} />}
              title={t('pin.lockNow')}
              right={<ChevronRight size={20} color={colors.textMuted} />}
              onPress={lock}
              testID="lock-now"
            />
            {isFeatureEnabled('disguiseMode') ? (
              <>
                {separator}
                <ListRow
                  icon={<Lock size={20} color={colors.accent} />}
                  title={t('more.disguise')}
                  body={t('more.disguiseBody')}
                  right={
                    <Switch
                      accessibilityLabel={t('more.disguise')}
                      testID="disguise-switch"
                      value={settings.disguiseMode}
                      onValueChange={(value) => {
                        if (!value) disableDecoyPin();
                        else if (settings.decoyPinHash) update({ disguiseMode: true });
                        else setDecoySetup({ first: null, pin: '', error: null });
                      }}
                      trackColor={{ false: colors.border, true: colors.primary }}
                      thumbColor={colors.surface}
                    />
                  }
                />
              </>
            ) : null}
            {separator}
            <ListRow
              icon={<LogOut size={20} color={colors.accent} />}
              title={t('more.quickExit')}
              body={t('more.quickExitBody')}
              right={<ChevronRight size={20} color={colors.textMuted} />}
              onPress={lock}
              testID="quick-exit"
            />
          </>
        ) : null}
      </Card>

      <AppText variant="smallStrong" color="primary" style={styles.section}>
        {t('more.sectionCare')}
      </AppText>
      <Card style={styles.group}>
        {CARE_ITEMS.filter((item) => isFeatureEnabled(item.flag)).map(({ key, href, Icon, testID }) => (
          <View key={key}>
            <ListRow
              icon={<Icon size={20} color={colors.accent} />}
              title={t(key)}
              right={<ChevronRight size={20} color={colors.textMuted} />}
              onPress={() => router.push(href)}
              testID={testID}
            />
            {separator}
          </View>
        ))}
        <ListRow
          icon={<TrendingUp size={20} color={colors.textMuted} />}
          title={t('more.insights')}
          disabled
          right={
            <View style={[styles.soonBadge, { backgroundColor: colors.surfaceAlt }]}>
              <AppText variant="smallStrong" color="textMuted">
                {t('common.soon')}
              </AppText>
            </View>
          }
        />
      </Card>

      <AppText variant="smallStrong" color="primary" style={styles.section}>
        {t('more.sectionPrivacy')}
      </AppText>
      <Card style={styles.group}>
        <ListRow
          icon={<CloudUpload size={20} color={colors.accent} />}
          title={t('more.sync')}
          right={<ChevronRight size={20} color={colors.textMuted} />}
          onPress={() => router.push('/sync')}
          testID="open-sync"
        />
        {separator}
        <ListRow
          icon={<Download size={20} color={colors.accent} />}
          title={t('more.backup')}
          right={<ChevronRight size={20} color={colors.textMuted} />}
          onPress={() => router.push('/backup')}
          testID="open-backup"
        />
        {separator}
        <ListRow
          icon={<ShieldCheck size={20} color={colors.accent} />}
          title={t('more.privacy')}
          right={<ChevronRight size={20} color={colors.textMuted} />}
          onPress={() => router.push('/privacy')}
          testID="open-privacy"
        />
        {separator}
        <ListRow
          icon={<Info size={20} color={colors.accent} />}
          title={t('more.about')}
          right={<ChevronRight size={20} color={colors.textMuted} />}
          onPress={() => router.push('/about')}
          testID="open-about"
        />
      </Card>

      <Modal visible={languageOpen} transparent animationType="fade" onRequestClose={() => setLanguageOpen(false)}>
        <View style={styles.backdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <AppText variant="heading">{t('settings.languageTitle')}</AppText>
            <AppText variant="body" color="textMuted">
              {t('settings.languageBody')}
            </AppText>
            <View style={styles.options}>
              {LANGUAGES.map((lang) => (
                <OptionCard
                  key={lang.code}
                  testID={`language-${lang.code}`}
                  title={lang.nativeName}
                  body={lang.nativeName === lang.englishName ? undefined : lang.englishName}
                  selected={settings.language === lang.code}
                  onPress={() => update({ language: lang.code })}
                />
              ))}
            </View>
            <AppButton
              label={t('settings.done')}
              onPress={() => setLanguageOpen(false)}
              style={styles.modalButton}
              testID="language-done"
            />
          </View>
        </View>
      </Modal>

      <Modal visible={lifeStageOpen} transparent animationType="fade" onRequestClose={() => setLifeStageOpen(false)}>
        <View style={styles.backdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <AppText variant="heading">{t('onboarding.lifeStageTitle')}</AppText>
            <AppText variant="body" color="textMuted">
              {t('onboarding.lifeStageSubtitle')}
            </AppText>
            <LifeStageOptions
              value={settings.lifeStage}
              onChange={(next) => update({ lifeStage: next })}
            />
            <AppButton
              label={t('settings.done')}
              onPress={() => setLifeStageOpen(false)}
              style={styles.modalButton}
              testID="life-stage-done"
            />
          </View>
        </View>
      </Modal>

      <Modal visible={decoySetup !== null} transparent animationType="fade" onRequestClose={() => setDecoySetup(null)}>
        <View style={styles.backdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <AppText variant="heading" center>
              {decoySetup?.first === null ? t('pin.decoyTitle') : t('onboarding.pinConfirmTitle')}
            </AppText>
            <AppText variant="body" color="textMuted" center>
              {t('pin.decoySubtitle')}
            </AppText>
            {decoySetup ? (
              <PinPad
                value={decoySetup.pin}
                onChange={(next) => setDecoySetup({ ...decoySetup, pin: next, error: null })}
                onComplete={onDecoyComplete}
              />
            ) : null}
            {decoySetup?.error ? (
              <AppText variant="smallStrong" color="danger" center testID="decoy-setup-error">
                {decoySetup.error}
              </AppText>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.cancel')}
              testID="decoy-setup-cancel"
              onPress={() => setDecoySetup(null)}
              style={({ pressed }) => [styles.cancel, { minHeight: minTap, opacity: pressed ? 0.7 : 1 }]}>
              <AppText variant="button" color="primary">
                {t('common.cancel')}
              </AppText>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={pinSetup !== null} transparent animationType="fade" onRequestClose={() => setPinSetup(null)}>
        <View style={styles.backdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <AppText variant="heading" center>
              {pinSetup?.first === null ? t('onboarding.pinCreateTitle') : t('onboarding.pinConfirmTitle')}
            </AppText>
            <AppText variant="body" color="textMuted" center>
              {pinSetup?.first === null ? t('onboarding.pinCreateSubtitle') : t('onboarding.pinConfirmSubtitle')}
            </AppText>
            {pinSetup ? (
              <PinPad
                value={pinSetup.pin}
                onChange={(next) => setPinSetup({ ...pinSetup, pin: next, error: null })}
                onComplete={onPinComplete}
              />
            ) : null}
            {pinSetup?.error ? (
              <AppText variant="smallStrong" color="danger" center testID="pin-setup-error">
                {pinSetup.error}
              </AppText>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.cancel')}
              testID="pin-setup-cancel"
              onPress={() => setPinSetup(null)}
              style={({ pressed }) => [styles.cancel, { minHeight: minTap, opacity: pressed ? 0.7 : 1 }]}>
              <AppText variant="button" color="primary">
                {t('common.cancel')}
              </AppText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.lg },
  section: { marginTop: spacing.md, marginBottom: spacing.sm },
  group: { marginBottom: spacing.lg, paddingVertical: spacing.md },
  separator: { height: 1, marginVertical: spacing.xs },
  rightInline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  soonBadge: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.pill },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 17, 24, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.xl,
    gap: spacing.md,
  },
  options: { gap: spacing.md, marginTop: spacing.xs },
  modalButton: { marginTop: spacing.xs },
  cancel: { alignItems: 'center', justifyContent: 'center' },
});
