import { router } from 'expo-router';

import { withFeatureGate } from '@/components/feature-gate';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { ChoiceChip } from '@/components/choice-chip';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import {
  JOURNEYS,
  completeJourneyDay,
  createDefaultProgress,
  journeyTask,
  nextJourneyDay,
  sanitizeProgress,
  type JourneyId,
  type JourneyProgress,
} from '@/features/journeys/journeys';
import { ALL_RECIPES, findRecipe, ingredientName } from '@/features/kitchen/data';
import { localize } from '@/features/kitchen/filters';
import { buildShoppingList, buildWeeklyPlan, quietPlateSwap } from '@/features/planner/planner';
import {
  addVaultRecipe,
  createDefaultVault,
  removeVaultRecipe,
  sanitizeVault,
  vaultToCookbookHtml,
  type VaultState,
} from '@/features/vault/vault';
import { buildWidgetData } from '@/features/widgets/widget-data';
import { formatDateRange, toISODate } from '@/lib/dates';
import { predictNextPeriod } from '@/lib/prediction';
import { secureGetJson, secureSetJson } from '@/lib/secure-store';
import { useCycleData } from '@/state/cycle-data';
import { useGarden } from '@/state/garden';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Tab = 'week' | 'vault' | 'journeys' | 'widgets';

function downloadText(filename: string, text: string, mime: string) {
  if (typeof document === 'undefined') return false;
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return true;
}

function PlannerScreen() {
  const t = useT();
  const { colors, language, easyMode } = useTheme();
  const { settings } = useSettings();
  const { cycles } = useCycleData();
  const { garden } = useGarden();
  const [tab, setTab] = useState<Tab>('week');
  const todayISO = toISODate(new Date());
  const [vault, setVault] = useState<VaultState>(createDefaultVault);
  const [progress, setProgress] = useState<JourneyProgress>(createDefaultProgress);
  const [hydrated, setHydrated] = useState(false);
  const [activeJourney, setActiveJourney] = useState<JourneyId | null>(null);
  const [vTitle, setVTitle] = useState('');
  const [vBy, setVBy] = useState('');
  const [vIngredients, setVIngredients] = useState('');
  const [vSteps, setVSteps] = useState('');
  const [vaultStatus, setVaultStatus] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([secureGetJson<unknown>('ovisphere.vault.v1'), secureGetJson<unknown>('ovisphere.journeys.v1')])
      .then(([v, p]) => {
        if (!alive) return;
        setVault(sanitizeVault(v));
        setProgress(sanitizeProgress(p));
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) secureSetJson('ovisphere.vault.v1', vault).catch(() => {});
  }, [vault, hydrated]);

  useEffect(() => {
    if (hydrated) secureSetJson('ovisphere.journeys.v1', progress).catch(() => {});
  }, [progress, hydrated]);

  const plan = useMemo(
    () => buildWeeklyPlan(ALL_RECIPES, todayISO, settings.lifeStage, 7),
    [todayISO, settings.lifeStage],
  );
  const shopping = useMemo(() => buildShoppingList(plan, ALL_RECIPES), [plan]);
  const prediction = useMemo(() => predictNextPeriod(cycles, todayISO), [cycles, todayISO]);
  const swap = quietPlateSwap(prediction.status === 'ready' ? 'menstrual' : 'any');
  const widgets = useMemo(
    () =>
      buildWidgetData({
        dateISO: todayISO,
        lifeStages: settings.lifeStage,
        recipes: ALL_RECIPES,
        nextPeriodLabel:
          prediction.status === 'ready'
            ? formatDateRange(prediction.nextStartLow, prediction.nextStartHigh, language)
            : null,
        gardenPoints: garden.points,
        unlockedPlants: garden.unlocked.length,
        language,
      }),
    [todayISO, settings.lifeStage, prediction, garden, language],
  );

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, fontSize: easyMode ? 21 : 18 },
  ];

  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('planner.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('planner.subtitle')}
      </AppText>
      <View style={styles.chips}>
        {(['week', 'vault', 'journeys', 'widgets'] as Tab[]).map((item) => (
          <ChoiceChip
            key={item}
            testID={`planner-tab-${item}`}
            label={t(`planner.tab${item[0].toUpperCase()}${item.slice(1)}` as TranslationKey)}
            selected={tab === item}
            onPress={() => setTab(item)}
          />
        ))}
      </View>

      {tab === 'week' ? (
        <>
          <Card style={styles.card} testID="planner-week">
            <AppText variant="heading">{t('planner.weekTitle')}</AppText>
            {plan.map((day) => {
              const recipe = day.recipeId ? findRecipe(day.recipeId) : undefined;
              if (!recipe) return null;
              return (
                <Pressable
                  key={day.dateISO}
                  testID={`planner-day-${day.dateISO}`}
                  onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })}
                  style={[styles.dayRow, { borderColor: colors.border }]}>
                  <AppText variant="small" color="textMuted">
                    {day.dateISO}
                  </AppText>
                  <AppText variant="bodyStrong">{localize(recipe.title, language)}</AppText>
                </Pressable>
              );
            })}
            {swap ? (
              <AppText variant="small" color="primary" testID="planner-swap">
                {t('planner.plateSwap', { item: ingredientName(swap, language) })}
              </AppText>
            ) : null}
          </Card>
          <Card style={styles.card} testID="planner-shopping">
            <AppText variant="heading">{t('planner.shoppingTitle')}</AppText>
            {shopping.length === 0 ? (
              <AppText variant="small" color="textMuted">
                {t('planner.shoppingEmpty')}
              </AppText>
            ) : (
              shopping.map((item) => (
                <AppText key={`${item.name_key}-${item.unit}`} variant="body" testID={`planner-item-${item.name_key}`}>
                  {ingredientName(item.name_key, language)} — {item.qty} {item.unit}
                </AppText>
              ))
            )}
          </Card>
        </>
      ) : null}

      {tab === 'vault' ? (
        <Card style={styles.card} testID="planner-vault">
          <AppText variant="heading">{t('planner.vault.title')}</AppText>
          <AppText variant="small" color="textMuted">
            {t('planner.vault.note')}
          </AppText>
          <AppText variant="smallStrong">{t('planner.vault.name')}</AppText>
          <TextInput testID="vault-title" value={vTitle} onChangeText={setVTitle} style={inputStyle} />
          <AppText variant="smallStrong">{t('planner.vault.by')}</AppText>
          <TextInput testID="vault-by" value={vBy} onChangeText={setVBy} style={inputStyle} />
          <AppText variant="smallStrong">{t('planner.vault.ingredients')}</AppText>
          <TextInput
            testID="vault-ingredients"
            value={vIngredients}
            onChangeText={setVIngredients}
            multiline
            style={[inputStyle, styles.multiline]}
          />
          <AppText variant="smallStrong">{t('planner.vault.steps')}</AppText>
          <TextInput
            testID="vault-steps"
            value={vSteps}
            onChangeText={setVSteps}
            multiline
            style={[inputStyle, styles.multiline]}
          />
          <AppButton
            testID="vault-save"
            label={t('planner.vault.save')}
            disabled={vTitle.trim().length === 0}
            onPress={() => {
              setVault((prev) =>
                addVaultRecipe(
                  prev,
                  { title: vTitle, byWhom: vBy, ingredients: vIngredients, steps: vSteps },
                  `vault-${Date.now()}`,
                ),
              );
              setVTitle('');
              setVBy('');
              setVIngredients('');
              setVSteps('');
            }}
          />
          {vault.recipes.length === 0 ? (
            <AppText variant="small" color="textMuted">
              {t('planner.vault.empty')}
            </AppText>
          ) : (
            vault.recipes.map((recipe) => (
              <Card key={recipe.id} tone="soft" style={styles.innerCard}>
                <AppText variant="bodyStrong">{recipe.title}</AppText>
                {recipe.byWhom ? (
                  <AppText variant="small" color="textMuted">
                    {recipe.byWhom}
                  </AppText>
                ) : null}
                <AppText variant="small">{recipe.ingredients}</AppText>
                <AppText variant="small" color="textMuted">
                  {recipe.steps}
                </AppText>
                <AppButton
                  testID={`vault-delete-${recipe.id}`}
                  label={t('planner.vault.delete')}
                  variant="ghost"
                  onPress={() => setVault((prev) => removeVaultRecipe(prev, recipe.id))}
                />
              </Card>
            ))
          )}
          <AppButton
            testID="vault-export"
            label={t('planner.vault.export')}
            variant="secondary"
            onPress={() => {
              const ok = downloadText(
                'ovisphere-family-cookbook.html',
                vaultToCookbookHtml(vault, t('planner.vault.heading')),
                'text/html',
              );
              setVaultStatus(ok ? t('planner.vault.exported') : t('planner.vault.exportNote'));
            }}
          />
          {vaultStatus ? (
            <AppText variant="smallStrong" color="primary" testID="vault-status">
              {vaultStatus}
            </AppText>
          ) : null}
        </Card>
      ) : null}

      {tab === 'journeys' ? (
        <Card style={styles.card} testID="planner-journeys">
          <AppText variant="heading">{t('planner.journeys.title')}</AppText>
          {activeJourney ? (
            (() => {
              const journey = JOURNEYS.find((j) => j.id === activeJourney);
              if (!journey) return null;
              const nextDay = nextJourneyDay(progress, journey.id, journey.days);
              const task = nextDay ? journeyTask(nextDay) : null;
              return (
                <Card tone="soft" style={styles.innerCard}>
                  <AppText variant="bodyStrong">{t(journey.titleKey as TranslationKey)}</AppText>
                  <AppText variant="small" color="textMuted">
                    {t('planner.journeys.progress', {
                      done: progress.active[journey.id]?.completedDays.length ?? 0,
                      total: journey.days,
                    })}
                  </AppText>
                  {task ? (
                    <>
                      <AppText variant="smallStrong">{t('planner.journeys.today')}</AppText>
                      <AppText variant="body">
                        {task.day}. {t(task.titleKey as TranslationKey)}
                      </AppText>
                      <AppButton
                        testID="journey-done"
                        label={t('planner.journeys.done')}
                        onPress={() => setProgress((prev) => completeJourneyDay(prev, journey.id, task.day))}
                      />
                    </>
                  ) : (
                    <AppText variant="bodyStrong" color="primary" testID="journey-finished">
                      {t('planner.journeys.finished')}
                    </AppText>
                  )}
                  <AppButton
                    label={t('common.back')}
                    variant="ghost"
                    onPress={() => setActiveJourney(null)}
                  />
                </Card>
              );
            })()
          ) : (
            JOURNEYS.map((journey) => (
              <Card key={journey.id} tone="soft" style={styles.innerCard}>
                <AppText variant="bodyStrong">{t(journey.titleKey as TranslationKey)}</AppText>
                <AppText variant="small" color="textMuted">
                  {t(journey.bodyKey as TranslationKey)}
                </AppText>
                <AppText variant="small" color="textMuted">
                  {t('planner.journeys.progress', {
                    done: progress.active[journey.id]?.completedDays.length ?? 0,
                    total: journey.days,
                  })}
                </AppText>
                <AppButton
                  testID={`journey-${journey.id}`}
                  label={
                    (progress.active[journey.id]?.completedDays.length ?? 0) > 0
                      ? t('planner.journeys.continue')
                      : t('planner.journeys.start')
                  }
                  onPress={() => setActiveJourney(journey.id)}
                />
              </Card>
            ))
          )}
        </Card>
      ) : null}

      {tab === 'widgets' ? (
        <Card style={styles.card} testID="planner-widgets">
          <AppText variant="heading">{t('planner.widgets.title')}</AppText>
          <AppText variant="small" color="textMuted">
            {t('planner.widgets.note')}
          </AppText>
          {widgets.map((widget) => (
            <Card key={widget.id} tone="primary" style={styles.innerCard}>
              <AppText variant="smallStrong" color="primary">
                {t(widget.titleKey as TranslationKey)}
              </AppText>
              <AppText variant="heading" testID={`widget-${widget.id}`}>
                {widget.value}
              </AppText>
            </Card>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

export default withFeatureGate('weeklyRhythms', PlannerScreen);

const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  card: { gap: spacing.sm, marginBottom: spacing.lg },
  innerCard: { padding: spacing.md, gap: spacing.xs },
  dayRow: { borderBottomWidth: 1, paddingVertical: spacing.xs, gap: 2 },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
  },
  multiline: { minHeight: 84, textAlignVertical: 'top' },
});
