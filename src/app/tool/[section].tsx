import { useLocalSearchParams } from 'expo-router';

import { withFeatureGate } from '@/components/feature-gate';
import { useEffect, useMemo, useState } from 'react';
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
  CRISIS_NOTE,
  CRISIS_RESOURCES,
  EVIDENCE_LABELS,
  PRODUCTS,
  REMEDIES,
  ROUTINES,
  SCHEMES,
  type L3,
} from '@/features/tools/content';
import {
  addSavingsMonth,
  advancePayout,
  bazaarForMonth,
  budgetBasket,
  buildPassport,
  fhirPassportBundle,
  createSavingsGroup,
  guidesForMonth,
  moodAverage,
  moodLabel,
  nextPayoutMember,
  passportLines,
  recommendProduct,
  sanitizeSavings,
  savingsProgress,
  savingsTotal,
  type SavingsGroup,
} from '@/features/tools/logic';
import { DISCLAIMER_VERIFY } from '@/features/tools/content';
import { secureGetJson, secureSetJson } from '@/lib/secure-store';
import { useCycleData } from '@/state/cycle-data';
import { useTheme } from '@/theme/use-theme';
import { spacing } from '@/theme/tokens';

const NUTRIENT_KEYS: Record<string, TranslationKey> = {
  iron: 'tools.nIron',
  protein: 'tools.nProtein',
  calcium: 'tools.nCalcium',
};

function downloadHtml(filename: string, html: string) {
  if (typeof document === 'undefined') return;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function ToolSectionScreen() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const t = useT();
  const { colors, language, easyMode } = useTheme();
  const { cycles, entries } = useCycleData();

  // Bazaar
  const month = new Date().getMonth() + 1;
  const season = bazaarForMonth(month);
  const guides = guidesForMonth(month);
  const [budget, setBudget] = useState('150');
  const basket = useMemo(() => budgetBasket(Math.max(0, Number(budget) || 0)), [budget]);

  // Schemes gift note
  const [giftCopied, setGiftCopied] = useState(false);

  // Savings
  const [group, setGroup] = useState<SavingsGroup | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [memberInput, setMemberInput] = useState('Anita, Sunita, Rupa');
  const [monthlyInput, setMonthlyInput] = useState('100');
  const [goalInput, setGoalInput] = useState('5000');

  // Products
  const [flow, setFlow] = useState<'light' | 'medium' | 'heavy'>('medium');
  const [insertion, setInsertion] = useState<'yes' | 'no'>('no');
  const [productBudget, setProductBudget] = useState<'low' | 'medium'>('low');
  const recommended = recommendProduct({ flow, insertion, budget: productBudget });
  const recommendedProduct = PRODUCTS.find((p) => p.id === recommended);

  useEffect(() => {
    if (section !== 'savings') return;
    let alive = true;
    secureGetJson<unknown>('ovisphere.savings.v1')
      .then((value) => {
        if (alive) setGroup(sanitizeSavings(value));
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, [section]);

  useEffect(() => {
    if (section === 'savings' && hydrated) secureSetJson('ovisphere.savings.v1', group).catch(() => {});
  }, [group, hydrated, section]);

  const passport = useMemo(() => buildPassport(cycles, entries, new Date().toISOString().slice(0, 10)), [cycles, entries]);
  const passportLabels = {
    date: t('tools.pDate'),
    starts: t('tools.pStarts'),
    last: t('tools.pLast'),
    symptoms: t('tools.pSymptoms'),
    mood: t('tools.pMood'),
    never: t('tools.never'),
  };
  const mood = useMemo(() => moodLabel(moodAverage(entries, 14)), [entries]);
  const moodText = t(`tools.mood.${mood}` as TranslationKey);

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, fontSize: easyMode ? 20 : 17 },
  ];

  return (
    <Screen>
      <BackRow fallbackHref="/more" />
      <AppText variant="title">{t(`tools.${section ?? ''}` as TranslationKey)}</AppText>
      <AppText variant="small" color="textMuted" style={styles.disclaimer}>
        {t('tools.disclaimer')}
      </AppText>

      {section === 'remedies' ? (
        <Card style={styles.card} testID="remedies-list">
          {REMEDIES.map((remedy) => (
            <Card key={remedy.id} tone="soft" style={styles.item}>
              <AppText variant="bodyStrong">{remedy.name[language]}</AppText>
              <AppText variant="small" color="primary">
                {t('tools.evidence')}: {EVIDENCE_LABELS[remedy.evidence][language]}
              </AppText>
              <AppText variant="body">{remedy.use[language]}</AppText>
              <AppText variant="small" color="textMuted">
                {t('tools.caution')}: {remedy.caution[language]}
              </AppText>
            </Card>
          ))}
        </Card>
      ) : null}

      {section === 'bazaar' ? (
        <View testID="bazaar-view">
          <Card style={styles.card}>
            <AppText variant="heading">{t('tools.thisMonth')}</AppText>
            <AppText variant="bodyStrong">
              {season.name[language]} — {season.items[language]}
            </AppText>
            <AppText variant="small" color="textMuted">
              {season.tip[language]}
            </AppText>
          </Card>
          <Card style={styles.card}>
            <AppText variant="heading">{t('tools.basketTitle')}</AppText>
            <AppText variant="smallStrong">{t('tools.budget')}</AppText>
            <TextInput
              testID="budget-input"
              value={budget}
              onChangeText={setBudget}
              keyboardType="number-pad"
              style={inputStyle}
            />
            <AppText variant="body" testID="budget-total">
              {basket.items.map((item) => `${item.name[language]} ₹${item.price}`).join(' · ')} = ₹{basket.total}
            </AppText>
            <AppText variant="small" color="primary" testID="budget-covered">
              {t('tools.basketCovered', {
                items: basket.covered.map((n) => t(NUTRIENT_KEYS[n])).join(', ') || '—',
              })}
            </AppText>
            {basket.missing.length > 0 ? (
              <AppText variant="small" color="textMuted">
                {t('tools.basketMissing', {
                  items: basket.missing.map((n) => t(NUTRIENT_KEYS[n])).join(', '),
                })}
              </AppText>
            ) : null}
          </Card>
          {guides.map((guide) => (
            <Card key={guide.id} style={styles.card}>
              <AppText variant="heading">{t('tools.festivalTips')}</AppText>
              <AppText variant="bodyStrong">{guide.name[language]}</AppText>
              {guide.tips.map((tip, i) => (
                <AppText key={i} variant="body">
                  • {tip[language]}
                </AppText>
              ))}
            </Card>
          ))}
        </View>
      ) : null}

      {section === 'schemes' ? (
        <View testID="schemes-view">
          <Card tone="soft" style={styles.card}>
            <AppText variant="small" color="textMuted">
              {DISCLAIMER_VERIFY[language]}
            </AppText>
          </Card>
          {SCHEMES.map((scheme) => (
            <Card key={scheme.id} style={styles.card} testID={`scheme-${scheme.id}`}>
              <AppText variant="heading">{scheme.name[language]}</AppText>
              <AppText variant="small" color="primary">
                {scheme.forWhom[language]}
              </AppText>
              <AppText variant="body">{scheme.benefit[language]}</AppText>
              <AppText variant="small" color="textMuted">
                {scheme.documents[language]}
              </AppText>
            </Card>
          ))}
          <Card style={styles.card}>
            <AppText variant="heading">{t('tools.giftTitle')}</AppText>
            <AppText variant="small" color="textMuted">
              {t('tools.giftBody')}
            </AppText>
            <AppButton
              testID="gift-copy"
              label={t('tools.giftCopy')}
              variant="secondary"
              onPress={() => {
                const message = t('tools.giftMessage');
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(message).then(
                    () => setGiftCopied(true),
                    () => setGiftCopied(false),
                  );
                }
              }}
            />
            {giftCopied ? (
              <AppText variant="smallStrong" color="primary" testID="gift-copied">
                {t('tools.giftCopied')}
              </AppText>
            ) : null}
          </Card>
        </View>
      ) : null}

      {section === 'savings' ? (
        <View testID="savings-view">
          {group ? (
            <Card style={styles.card}>
              <AppText variant="heading">{group.name}</AppText>
              <AppText variant="body">
                {t('tools.saved')}: ₹{savingsTotal(group)} ({Math.round(savingsProgress(group) * 100)}%)
              </AppText>
              <AppText variant="small" color="textMuted">
                {t('tools.nextPayout')}: {nextPayoutMember(group) ?? '—'}
              </AppText>
              <View style={styles.chips}>
                {group.members.map((member) => (
                  <ChoiceChip
                    key={member}
                    label={member}
                    selected={(group.months.at(-1)?.paidBy ?? []).includes(member)}
                    onPress={() =>
                      setGroup((prev) => {
                        if (!prev) return prev;
                        const lastPaid = prev.months.at(-1)?.paidBy ?? [];
                        const nextPaid = lastPaid.includes(member)
                          ? lastPaid.filter((m) => m !== member)
                          : [...lastPaid, member];
                        const base = { ...prev, months: prev.months.slice(0, -1) };
                        return addSavingsMonth(base, nextPaid);
                      })
                    }
                  />
                ))}
              </View>
              <AppButton
                testID="savings-add-month"
                label={t('tools.addMonth')}
                onPress={() => setGroup((prev) => (prev ? addSavingsMonth(prev, prev.members) : prev))}
              />
              <AppButton
                testID="savings-payout"
                label={t('tools.advancePayout')}
                variant="secondary"
                onPress={() => setGroup((prev) => (prev ? advancePayout(prev) : prev))}
              />
              <AppButton
                label={t('tools.saveGroup')}
                variant="ghost"
                onPress={() => setGroup(null)}
              />
            </Card>
          ) : (
            <Card style={styles.card}>
              <AppText variant="smallStrong">{t('tools.members')}</AppText>
              <TextInput testID="savings-members" value={memberInput} onChangeText={setMemberInput} style={inputStyle} />
              <AppText variant="smallStrong">{t('tools.monthly')}</AppText>
              <TextInput testID="savings-monthly" value={monthlyInput} onChangeText={setMonthlyInput} keyboardType="number-pad" style={inputStyle} />
              <AppText variant="smallStrong">{t('tools.goal')}</AppText>
              <TextInput testID="savings-goal" value={goalInput} onChangeText={setGoalInput} keyboardType="number-pad" style={inputStyle} />
              <AppButton
                testID="savings-create"
                label={t('tools.saveGroup')}
                onPress={() =>
                  setGroup(
                    createSavingsGroup(
                      t('tools.savingsDefault'),
                      Number(monthlyInput) || 0,
                      memberInput.split(','),
                      Number(goalInput) || 0,
                    ),
                  )
                }
              />
            </Card>
          )}
          <AppText variant="small" color="textMuted">
            {t('tools.dataNote')}
          </AppText>
        </View>
      ) : null}

      {section === 'passport' ? (
        <View testID="passport-view">
          <Card style={styles.card}>
            <AppText variant="heading">{t('tools.passportBuild')}</AppText>
            {passport.periodStarts === 0 && passport.symptomsLogged === 0 ? (
              <AppText variant="small" color="textMuted">
                {t('tools.passportEmpty')}
              </AppText>
            ) : null}
            {passportLines(passport, passportLabels).map((line) => (
              <AppText key={line} variant="body">
                {line}
              </AppText>
            ))}
            <AppText variant="small" color="textMuted">
              {t('tools.passportNote')}
            </AppText>
            <AppButton
              testID="passport-export"
              label={t('tools.exportPassport')}
              variant="secondary"
              onPress={() =>
                downloadHtml(
                  'ovisphere-passport.html',
                  `<!doctype html><html><body><h1>${t('tools.passportBuild')}</h1>${passportLines(passport, passportLabels)
                    .map((line) => `<p>${line}</p>`)
                    .join('')}<p>${t('tools.passportNote')}</p></body></html>`,
                )
              }
            />
            <AppButton
              testID="passport-export-fhir"
              label={t('tools.exportFhir')}
              variant="secondary"
              onPress={() =>
                downloadHtml(
                  'ovisphere-passport.fhir.json',
                  JSON.stringify(fhirPassportBundle(passport), null, 2),
                )
              }
            />
          </Card>
          <Card style={styles.card}>
            <AppText variant="heading">{t('tools.moodTrend')}</AppText>
            <AppText variant="body" testID="wellbeing-mood">
              {mood === 'none' ? t('tools.moodNone') : moodText}
            </AppText>
          </Card>
          <Card style={styles.card} testID="crisis-card">
            <AppText variant="heading">{t('tools.crisis')}</AppText>
            {CRISIS_RESOURCES.map((resource) => (
              <View key={resource.number} style={styles.crisisRow}>
                <AppText variant="bodyStrong">
                  {resource.name[language]} — {resource.number}
                </AppText>
                <AppText variant="small" color="textMuted">
                  {resource.note[language]}
                </AppText>
              </View>
            ))}
            <AppText variant="small" color="textMuted">
              {CRISIS_NOTE[language]}
            </AppText>
          </Card>
        </View>
      ) : null}

      {section === 'products' ? (
        <View testID="products-view">
          <Card style={styles.card}>
            <AppText variant="heading">{t('tools.recommended')}</AppText>
            <AppText variant="smallStrong">{t('tools.flow')}</AppText>
            <View style={styles.chips}>
              {(['light', 'medium', 'heavy'] as const).map((value) => (
                <ChoiceChip
                  key={value}
                  testID={`product-flow-${value}`}
                  label={t(`tools.${value}` as TranslationKey)}
                  selected={flow === value}
                  onPress={() => setFlow(value)}
                />
              ))}
            </View>
            <AppText variant="smallStrong">{t('tools.insertion')}</AppText>
            <View style={styles.chips}>
              {(['no', 'yes'] as const).map((value) => (
                <ChoiceChip
                  key={value}
                  testID={`product-insertion-${value}`}
                  label={t(value === 'yes' ? 'tools.yes' : 'tools.no')}
                  selected={insertion === value}
                  onPress={() => setInsertion(value)}
                />
              ))}
            </View>
            <AppText variant="smallStrong">{t('tools.budget')}</AppText>
            <View style={styles.chips}>
              {(['low', 'medium'] as const).map((value) => (
                <ChoiceChip
                  key={value}
                  testID={`product-budget-${value}`}
                  label={t(value === 'low' ? 'tools.budgetLow' : 'tools.budgetMed')}
                  selected={productBudget === value}
                  onPress={() => setProductBudget(value)}
                />
              ))}
            </View>
            <AppText variant="bodyStrong" color="primary" testID="product-recommended">
              {recommendedProduct?.name[language]}
            </AppText>
          </Card>
          {PRODUCTS.map((product) => (
            <Card key={product.id} style={styles.card}>
              <AppText variant="heading">{product.name[language]}</AppText>
              <AppText variant="small" color="primary">
                {product.cost[language]}
              </AppText>
              <AppText variant="body">{product.comfort[language]}</AppText>
              <AppText variant="small" color="textMuted">
                {product.safety[language]}
              </AppText>
            </Card>
          ))}
        </View>
      ) : null}

      {section === 'routines' ? (
        <View testID="routines-view">
          {ROUTINES.map((routine) => (
            <Card key={routine.id} style={styles.card}>
              <AppText variant="heading">{routine.name[language]}</AppText>
              <AppText variant="small" color="primary">
                {t('tools.minutes', { count: routine.minutes })}
              </AppText>
              <AppText variant="body">{routine.steps[language]}</AppText>
              <AppText variant="small" color="textMuted">
                {t('tools.caution')}: {routine.caution[language]}
              </AppText>
            </Card>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

export default withFeatureGate('moreTools', ToolSectionScreen);

const styles = StyleSheet.create({
  disclaimer: { marginTop: spacing.xs, marginBottom: spacing.md },
  card: { gap: spacing.sm, marginBottom: spacing.md },
  item: { padding: spacing.md, gap: spacing.xs },
  input: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, minHeight: 48 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  crisisRow: { gap: 2, marginBottom: spacing.xs },
});
