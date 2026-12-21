import { useEffect, useState } from 'react';

import { withFeatureGate } from '@/components/feature-gate';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { ChoiceChip } from '@/components/choice-chip';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import {
  ASHA_CARDS,
  CIRCLES,
  DIRECTORY,
  GUIDELINES,
  PAD_BANK_TIPS,
  addVisit,
  adjustPadStock,
  canUseCommunity,
  fetchCirclePosts,
  filterDirectory,
  reportCommunityPost,
  sanitizeVisits,
  screenPostText,
  submitCommunityPost,
  visitsDue,
  type AshaVisit,
  type CommunityPost,
  type DirectoryKind,
} from '@/features/community/community';
import { toISODate } from '@/lib/dates';
import { getReportToken } from '@/lib/report-token';
import { secureGetJson, secureSetJson } from '@/lib/secure-store';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Tab = 'circles' | 'directory' | 'padbank' | 'asha';

function CommunityScreen() {
  const t = useT();
  const { colors, language, easyMode } = useTheme();
  const { settings } = useSettings();
  const todayISO = toISODate(new Date());
  const allowed = canUseCommunity(settings.lifeStage);
  const [tab, setTab] = useState<Tab>('circles');

  // Circles
  const [circleId, setCircleId] = useState<string>(CIRCLES[0].id);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [feedNote, setFeedNote] = useState<string | null>(null);
  const [postText, setPostText] = useState('');
  const [postStatus, setPostStatus] = useState<string | null>(null);

  // Directory
  const [kind, setKind] = useState<DirectoryKind | 'all'>('all');
  const [womenOnly, setWomenOnly] = useState(false);
  const [ruralSafe, setRuralSafe] = useState(false);

  // Pad bank + ASHA (local)
  const [padStock, setPadStock] = useState(0);
  const [visits, setVisits] = useState<AshaVisit[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [visitNote, setVisitNote] = useState('');
  const [followUp, setFollowUp] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([
      secureGetJson<unknown>('ovisphere.padbank.v1'),
      secureGetJson<unknown>('ovisphere.asha.visits.v1'),
    ])
      .then(([stock, storedVisits]) => {
        if (!alive) return;
        if (typeof stock === 'number' && Number.isFinite(stock)) setPadStock(adjustPadStock(0, stock));
        setVisits(sanitizeVisits(storedVisits));
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) secureSetJson('ovisphere.padbank.v1', padStock).catch(() => {});
  }, [padStock, hydrated]);

  useEffect(() => {
    if (hydrated) secureSetJson('ovisphere.asha.visits.v1', visits).catch(() => {});
  }, [visits, hydrated]);

  useEffect(() => {
    if (!allowed || tab !== 'circles') return;
    let alive = true;
    void fetchCirclePosts(circleId).then((result) => {
      if (!alive) return;
      if (typeof result === 'string') {
        setPosts([]);
        setFeedNote(result === 'no-server' ? t('community.noServer') : t('community.offline'));
      } else {
        setPosts(result);
      }
    });
    return () => {
      alive = false;
    };
  }, [circleId, allowed, tab, t]);

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, fontSize: easyMode ? 20 : 17 },
  ];

  const filtered = filterDirectory(DIRECTORY, { kind, womenOnly, ruralSafe });
  const due = visitsDue(visits, todayISO);

  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('community.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('community.subtitle')}
      </AppText>
      {!allowed ? (
        <Card tone="soft" style={styles.card}>
          <AppText variant="body" testID="community-minor-block">
            {t('community.minorsBlocked')}
          </AppText>
        </Card>
      ) : (
        <>
          <View style={styles.chips}>
            {(['circles', 'directory', 'padbank', 'asha'] as Tab[]).map((item) => (
              <ChoiceChip
                key={item}
                testID={`community-tab-${item}`}
                label={t(`community.tab.${item}` as TranslationKey)}
                selected={tab === item}
                onPress={() => {
                  setFeedNote(null);
                  setTab(item);
                }}
              />
            ))}
          </View>

          {tab === 'circles' ? (
            <View testID="community-circles">
              <Card style={styles.card}>
                <AppText variant="heading">{t('community.guidelines')}</AppText>
                {GUIDELINES.map((rule, i) => (
                  <AppText key={i} variant="small" color="textMuted">
                    • {rule[language]}
                  </AppText>
                ))}
              </Card>
              <View style={styles.chips}>
                {CIRCLES.map((circle) => (
                  <ChoiceChip
                    key={circle.id}
                    testID={`circle-${circle.id}`}
                    label={circle.name[language]}
                    selected={circleId === circle.id}
                    onPress={() => {
                      setFeedNote(null);
                      setCircleId(circle.id);
                    }}
                  />
                ))}
              </View>
              <Card style={styles.card}>
                <AppText variant="small" color="textMuted">
                  {CIRCLES.find((c) => c.id === circleId)?.purpose[language]}
                </AppText>
                {feedNote ? (
                  <AppText variant="small" color="textMuted" testID="circle-feed-note">
                    {feedNote}
                  </AppText>
                ) : null}
                {posts.length === 0 && !feedNote ? (
                  <AppText variant="small" color="textMuted" testID="circle-empty">
                    {t('community.empty')}
                  </AppText>
                ) : null}
                {posts.map((post) => (
                  <View key={post.id} style={[styles.post, { borderColor: colors.border }]}>
                    <AppText variant="body">{post.text}</AppText>
                    <AppButton
                      testID={`report-${post.id}`}
                      label={t('community.report')}
                      variant="ghost"
                      onPress={() => {
                        void getReportToken(settings.syncCode).then((token) =>
                          reportCommunityPost(post.id, token),
                        );
                      }}
                    />
                  </View>
                ))}
              </Card>
              <Card style={styles.card}>
                <AppText variant="smallStrong">{t('community.share')}</AppText>
                <TextInput
                  testID="circle-post-input"
                  value={postText}
                  onChangeText={(text) => {
                    setPostText(text);
                    setPostStatus(null);
                  }}
                  multiline
                  placeholder={t('community.placeholder')}
                  placeholderTextColor={colors.textMuted}
                  style={[inputStyle, styles.multiline]}
                />
                <AppButton
                  testID="circle-post-send"
                  label={t('community.send')}
                  onPress={() => {
                    if (!screenPostText(postText).allowed) {
                      setPostStatus(t('community.blocked'));
                      return;
                    }
                    void submitCommunityPost(circleId, postText).then((result) => {
                      setPostStatus(
                        result === 'pending'
                          ? t('community.pending')
                          : result === 'no-server'
                            ? t('community.noServer')
                            : result === 'minor'
                              ? t('community.minorsBlocked')
                              : result === 'blocked'
                                ? t('community.blocked')
                                : t('community.offline'),
                      );
                      if (result === 'pending') setPostText('');
                    });
                  }}
                />
                {postStatus ? (
                  <AppText variant="smallStrong" color="primary" testID="circle-post-status">
                    {postStatus}
                  </AppText>
                ) : null}
              </Card>
            </View>
          ) : null}

          {tab === 'directory' ? (
            <View testID="community-directory">
              <Card style={styles.card}>
                <AppText variant="small" color="textMuted">
                  {t('community.directoryNote')}
                </AppText>
                <View style={styles.chips}>
                  {(['all', 'clinic', 'asha', 'helpline', 'ngo'] as const).map((value) => (
                    <ChoiceChip
                      key={value}
                      testID={`directory-kind-${value}`}
                      label={t(`community.kind.${value}` as TranslationKey)}
                      selected={kind === value}
                      onPress={() => setKind(value)}
                    />
                  ))}
                </View>
                <View style={styles.chips}>
                  <ChoiceChip
                    testID="directory-women-only"
                    label={t('community.womenOnly')}
                    selected={womenOnly}
                    onPress={() => setWomenOnly((v) => !v)}
                  />
                  <ChoiceChip
                    testID="directory-rural-safe"
                    label={t('community.ruralSafe')}
                    selected={ruralSafe}
                    onPress={() => setRuralSafe((v) => !v)}
                  />
                </View>
              </Card>
              {filtered.map((entry) => (
                <Card key={entry.id} style={styles.card} testID={`directory-${entry.id}`}>
                  <AppText variant="bodyStrong">{entry.name[language]}</AppText>
                  <AppText variant="small" color="primary">
                    {t(`community.kind.${entry.kind}` as TranslationKey)}
                  </AppText>
                  <AppText variant="small">{entry.note[language]}</AppText>
                  <AppText variant="small" color="textMuted">
                    {entry.contact[language]}
                  </AppText>
                </Card>
              ))}
            </View>
          ) : null}

          {tab === 'padbank' ? (
            <View testID="community-padbank">
              <Card style={styles.card}>
                <AppText variant="heading">{t('community.padbankTitle')}</AppText>
                {PAD_BANK_TIPS.map((tip, i) => (
                  <AppText key={i} variant="body">
                    • {tip[language]}
                  </AppText>
                ))}
              </Card>
              <Card style={styles.card}>
                <AppText variant="heading">{t('community.stockTitle')}</AppText>
                <AppText variant="title" color="primary" testID="pad-stock">
                  {padStock}
                </AppText>
                <View style={styles.chips}>
                  <AppButton testID="pad-minus" label="-5" variant="secondary" onPress={() => setPadStock((s) => adjustPadStock(s, -5))} />
                  <AppButton testID="pad-plus" label="+5" onPress={() => setPadStock((s) => adjustPadStock(s, 5))} />
                </View>
                <AppText variant="small" color="textMuted">
                  {t('tools.dataNote')}
                </AppText>
              </Card>
            </View>
          ) : null}

          {tab === 'asha' ? (
            <View testID="community-asha">
              {ASHA_CARDS.map((card) => (
                <Card key={card.id} style={styles.card}>
                  <AppText variant="heading">{card.title[language]}</AppText>
                  <AppText variant="body">{card.body[language]}</AppText>
                </Card>
              ))}
              <Card style={styles.card}>
                <AppText variant="heading">{t('community.visits')}</AppText>
                {due.length > 0 ? (
                  <AppText variant="smallStrong" color="primary" testID="visits-due">
                    {t('community.visitsDue', { count: due.length })}
                  </AppText>
                ) : null}
                <TextInput
                  testID="visit-note"
                  value={visitNote}
                  onChangeText={setVisitNote}
                  placeholder={t('community.visitNote')}
                  placeholderTextColor={colors.textMuted}
                  style={inputStyle}
                />
                <TextInput
                  testID="visit-follow-up"
                  value={followUp}
                  onChangeText={setFollowUp}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textMuted}
                  style={inputStyle}
                />
                <AppButton
                  testID="visit-add"
                  label={t('community.addVisit')}
                  disabled={visitNote.trim().length === 0}
                  onPress={() => {
                    const date = /^\d{4}-\d{2}-\d{2}$/.test(followUp.trim()) ? followUp.trim() : null;
                    setVisits((prev) =>
                      addVisit(prev, { dateISO: todayISO, note: visitNote, followUpISO: date }, `visit-${Date.now()}`),
                    );
                    setVisitNote('');
                    setFollowUp('');
                  }}
                />
                {visits
                  .slice()
                  .reverse()
                  .slice(0, 10)
                  .map((visit) => (
                    <AppText key={visit.id} variant="small" color="textMuted">
                      {visit.dateISO} — {visit.note}
                      {visit.followUpISO ? ` (${visit.followUpISO})` : ''}
                    </AppText>
                  ))}
                <AppText variant="small" color="textMuted">
                  {t('tools.dataNote')}
                </AppText>
              </Card>
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

export default withFeatureGate('community', CommunityScreen);

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  card: { gap: spacing.sm, marginBottom: spacing.md },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
  },
  multiline: { minHeight: 84, textAlignVertical: 'top' },
  post: { borderLeftWidth: 3, paddingLeft: spacing.md, paddingVertical: spacing.xs, gap: spacing.xs },
});
