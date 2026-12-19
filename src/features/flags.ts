// Feature flags for every Ovisphere module. Unfinished modules stay hidden.

export type FeatureFlag =
  | 'lifeStage'
  | 'recipeKitchen'
  | 'wellnessGarden'
  | 'oviGuide'
  | 'dailyLoop'
  | 'weeklyRhythms'
  | 'journeys'
  | 'widgets'
  | 'games'
  | 'dailyQuiz'
  | 'lifeTrackers'
  | 'disguiseMode'
  | 'sharedProfiles'
  | 'lowLiteracy'
  | 'office'
  | 'community'
  | 'remedyChecker'
  | 'bazaarCalendar'
  | 'budgetHelper'
  | 'schemeFinder'
  | 'sakhiSavings'
  | 'healthPassport'
  | 'productGuide'
  | 'mentalWellbeing'
  | 'festivalHelper'
  | 'giftMonth'
  | 'audioLessons'
  | 'microRoutines';

export const FEATURE_FLAGS: Readonly<Record<FeatureFlag, boolean>> = {
  lifeStage: true,
  recipeKitchen: true,
  wellnessGarden: true,
  oviGuide: true,
  dailyLoop: true,
  weeklyRhythms: true,
  journeys: true,
  widgets: true,
  games: true,
  dailyQuiz: true,
  lifeTrackers: true,
  disguiseMode: true,
  sharedProfiles: false,
  lowLiteracy: true,
  office: false,
  community: false,
  remedyChecker: true,
  bazaarCalendar: true,
  budgetHelper: true,
  schemeFinder: true,
  sakhiSavings: true,
  healthPassport: true,
  productGuide: true,
  mentalWellbeing: true,
  festivalHelper: true,
  giftMonth: true,
  audioLessons: true,
  microRoutines: true,
};

export type FeatureOverrides = Partial<Record<FeatureFlag, boolean>>;

export function isFeatureEnabled(flag: FeatureFlag, overrides?: FeatureOverrides): boolean {
  if (overrides && typeof overrides[flag] === 'boolean') return overrides[flag] as boolean;
  return FEATURE_FLAGS[flag] === true;
}

export function enabledFlags(overrides?: FeatureOverrides): FeatureFlag[] {
  return (Object.keys(FEATURE_FLAGS) as FeatureFlag[]).filter((flag) =>
    isFeatureEnabled(flag, overrides),
  );
}
