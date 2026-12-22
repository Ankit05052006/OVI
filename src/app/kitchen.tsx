import { router } from 'expo-router';

import { withFeatureGate } from '@/components/feature-gate';
import { ChefHat } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { ChoiceChip } from '@/components/choice-chip';
import { DraftNotice } from '@/components/draft-notice';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { isCommunityDraft } from '@/i18n/meta';
import { filterRecipes, localize, matchByPantry, type RecipeFilters } from '@/features/kitchen/filters';
import {
  ALL_RECIPES,
  PANTRY_OPTIONS,
  ingredientName,
} from '@/features/kitchen/data';
import type { Recipe } from '@/features/content/recipe-schema';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const DIETS: { value: RecipeFilters['diet']; labelKey: TranslationKey }[] = [
  { value: 'all', labelKey: 'kitchen.all' },
  { value: 'veg', labelKey: 'kitchen.diet.veg' },
  { value: 'egg', labelKey: 'kitchen.diet.egg' },
  { value: 'fish', labelKey: 'kitchen.diet.fish' },
  { value: 'vegan', labelKey: 'kitchen.diet.vegan' },
  { value: 'jain', labelKey: 'kitchen.diet.jain' },
];

const TIMES: { value: number | 'any'; labelKey: TranslationKey }[] = [
  { value: 'any', labelKey: 'kitchen.all' },
  { value: 20, labelKey: 'kitchen.time.20' },
  { value: 30, labelKey: 'kitchen.time.30' },
  { value: 45, labelKey: 'kitchen.time.45' },
];

const SEASONS: { value: string; labelKey: TranslationKey }[] = [
  { value: 'all', labelKey: 'kitchen.all' },
  { value: 'summer', labelKey: 'kitchen.season.summer' },
  { value: 'monsoon', labelKey: 'kitchen.season.monsoon' },
  { value: 'winter', labelKey: 'kitchen.season.winter' },
];

const BUDGETS: { value: 1 | 2 | 3 | undefined; labelKey: TranslationKey }[] = [
  { value: undefined, labelKey: 'kitchen.all' },
  { value: 1, labelKey: 'kitchen.budget.1' },
  { value: 2, labelKey: 'kitchen.budget.2' },
  { value: 3, labelKey: 'kitchen.budget.3' },
];

function FilterRow<T extends string | number | undefined>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: { value: T; labelKey: TranslationKey }[];
  value: T;
  onChange: (next: T) => void;
}) {
  const t = useT();
  return (
    <View style={styles.filterGroup}>
      <AppText variant="smallStrong">{title}</AppText>
      <View style={styles.chipsRow}>
        {options.map((opt) => (
          <ChoiceChip
            key={String(opt.value)}
            testID={`kitchen-filter-${String(opt.value)}`}
            label={t(opt.labelKey)}
            selected={value === opt.value}
            onPress={() => onChange(opt.value)}
          />
        ))}
      </View>
    </View>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  const t = useT();
  const { language, colors } = useTheme();
  return (
    <Pressable
      testID={`recipe-card-${recipe.id}`}
      accessibilityRole="button"
      accessibilityLabel={localize(recipe.title, language)}
      onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
      <Card style={styles.recipeCard}>
        <View style={styles.recipeTop}>
          <AppText variant="heading" style={styles.flex}>
            {localize(recipe.title, language)}
          </AppText>
          <ChefHat size={20} color={colors.accent} />
        </View>
        <AppText variant="small" color="textMuted">
          {recipe.cuisine} · {recipe.region}
        </AppText>
        <View style={styles.metaRow}>
          <AppText variant="small" color="textMuted">
            {t('kitchen.minutes', { count: recipe.time_minutes })}
          </AppText>
          <AppText variant="small" color="textMuted">
            {t('kitchen.serves', { count: recipe.serves })}
          </AppText>
          <AppText variant="small" color="textMuted">
            {t(`kitchen.budget.${recipe.budget_level}` as TranslationKey)}
          </AppText>
        </View>
        <View style={styles.tagRow}>
          {recipe.diet_tags.map((tag) => (
            <View key={tag} style={[styles.tag, { backgroundColor: colors.accentSoft }]}>
              <AppText variant="small" color="onAccentSoft">
                {t(`kitchen.diet.${tag}` as TranslationKey)}
              </AppText>
            </View>
          ))}
          {recipe.nutrition_tags.map((tag) => (
            <View key={tag.tag} style={[styles.tag, { backgroundColor: colors.primarySoft }]}>
              <AppText variant="small" color="onPrimarySoft">
                {t(`kitchen.tag.${tag.tag}` as TranslationKey)}
              </AppText>
            </View>
          ))}
        </View>
        {isCommunityDraft(recipe) ? (
          <AppText variant="small" color="textMuted">
            {t('kitchen.draft')}
          </AppText>
        ) : null}
      </Card>
    </Pressable>
  );
}

function KitchenScreen() {
  const t = useT();
  const { colors, language, easyMode } = useTheme();
  const [tab, setTab] = useState<'recipes' | 'pantry'>('recipes');
  const [query, setQuery] = useState('');
  const [diet, setDiet] = useState<RecipeFilters['diet']>('all');
  const [maxTime, setMaxTime] = useState<number | 'any'>('any');
  const [maxBudget, setMaxBudget] = useState<1 | 2 | 3 | undefined>(undefined);
  const [season, setSeason] = useState<string>('all');
  const [picked, setPicked] = useState<string[]>([]);
  const [showMatches, setShowMatches] = useState(false);

  const filtered = useMemo(
    () => filterRecipes(ALL_RECIPES, { query, diet, maxTime, maxBudget, season }),
    [query, diet, maxTime, maxBudget, season],
  );

  const matches = useMemo(
    () => (showMatches ? matchByPantry(ALL_RECIPES, picked).slice(0, 12) : []),
    [showMatches, picked],
  );

  const togglePicked = (key: string) => {
    setShowMatches(false);
    setPicked((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('kitchen.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('kitchen.subtitle')}
      </AppText>

      <View style={styles.tabs}>
        <ChoiceChip
          testID="kitchen-tab-recipes"
          label={t('kitchen.tabRecipes')}
          selected={tab === 'recipes'}
          onPress={() => setTab('recipes')}
        />
        <ChoiceChip
          testID="kitchen-tab-pantry"
          label={t('kitchen.tabPantry')}
          selected={tab === 'pantry'}
          onPress={() => setTab('pantry')}
        />
      </View>

      <Card tone="soft" style={styles.notice}>
        <AppText variant="small" color="textMuted">
          {t('kitchen.disclaimer')}
        </AppText>
      </Card>
      <DraftNotice />

      {tab === 'recipes' ? (
        <>
          <TextInput
            testID="kitchen-search"
            value={query}
            onChangeText={setQuery}
            placeholder={t('kitchen.searchPlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={[
              styles.search,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
                fontFamily: easyMode ? undefined : undefined,
                fontSize: easyMode ? 21 : 18,
              },
            ]}
          />
          <Card style={styles.filters}>
            <FilterRow title={t('kitchen.filterDiet')} options={DIETS} value={diet} onChange={setDiet} />
            <FilterRow title={t('kitchen.filterTime')} options={TIMES} value={maxTime} onChange={setMaxTime} />
            <FilterRow
              title={t('kitchen.filterBudget')}
              options={BUDGETS}
              value={maxBudget}
              onChange={setMaxBudget}
            />
            <FilterRow title={t('kitchen.filterSeason')} options={SEASONS} value={season} onChange={setSeason} />
          </Card>
          <AppText variant="smallStrong" color="textMuted" testID="kitchen-results" style={styles.results}>
            {t('kitchen.results', { count: filtered.length })}
          </AppText>
          {filtered.length === 0 ? (
            <Card>
              <AppText variant="body" color="textMuted">
                {t('kitchen.empty')}
              </AppText>
            </Card>
          ) : (
            filtered.slice(0, 30).map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
          )}
        </>
      ) : (
        <>
          <AppText variant="heading">{t('kitchen.pantryTitle')}</AppText>
          <AppText variant="body" color="textMuted">
            {t('kitchen.pantrySubtitle')}
          </AppText>
          <View style={styles.chipsRow}>
            {PANTRY_OPTIONS.map((key) => (
              <ChoiceChip
                key={key}
                testID={`pantry-${key}`}
                label={ingredientName(key, language)}
                selected={picked.includes(key)}
                onPress={() => togglePicked(key)}
              />
            ))}
          </View>
          <AppText variant="small" color="textMuted" testID="pantry-picked">
            {picked.length === 0
              ? t('kitchen.pantryNeedsMore')
              : picked.map((key) => ingredientName(key, language)).join(', ')}
          </AppText>
          <Pressable
            testID="pantry-find"
            accessibilityRole="button"
            accessibilityLabel={t('kitchen.pantryFind')}
            disabled={picked.length === 0}
            onPress={() => setShowMatches(true)}
            style={[
              styles.findButton,
              { backgroundColor: colors.primary, opacity: picked.length === 0 ? 0.45 : 1, minHeight: 48 },
            ]}>
            <AppText variant="button" color="onPrimary">
              {t('kitchen.pantryFind')}
            </AppText>
          </Pressable>
          {showMatches ? (
            <>
              <AppText variant="heading" style={styles.results}>
                {t('kitchen.pantryResults')}
              </AppText>
              {matches.length === 0 ? (
                <Card>
                  <AppText variant="body" color="textMuted">
                    {t('kitchen.pantryEmpty')}
                  </AppText>
                </Card>
              ) : (
                matches.map((match) => (
                  <View key={match.recipe.id} style={styles.matchBlock}>
                    <RecipeCard recipe={match.recipe} />
                    {match.missing.length > 0 ? (
                      <AppText variant="small" color="textMuted" testID={`pantry-missing-${match.recipe.id}`}>
                        {t('kitchen.missing', {
                          items: match.missing.map((key) => ingredientName(key, language)).join(', '),
                        })}
                      </AppText>
                    ) : (
                      <AppText variant="smallStrong" color="primary">
                        ✓
                      </AppText>
                    )}
                  </View>
                ))
              )}
            </>
          ) : null}
        </>
      )}
    </Screen>
  );
}

export default withFeatureGate('recipeKitchen', KitchenScreen);

const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.lg },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  notice: { marginBottom: spacing.md },
  search: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
    marginBottom: spacing.md,
  },
  filters: { gap: spacing.sm, marginBottom: spacing.md },
  filterGroup: { gap: spacing.xs },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  results: { marginVertical: spacing.sm },
  recipeCard: { padding: spacing.lg, gap: spacing.xs },
  recipeTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
  tag: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill },
  matchBlock: { marginBottom: spacing.sm },
  findButton: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
});
