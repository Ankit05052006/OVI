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
  weeklyRhythms: false,
  journeys: false,
  widgets: false,
  games: true,
  dailyQuiz: true,
  lifeTrackers: false,
  disguiseMode: false,
  sharedProfiles: false,
  lowLiteracy: false,
  office: false,
  community: false,
  remedyChecker: false,
  bazaarCalendar: false,
  budgetHelper: false,
  schemeFinder: false,
  sakhiSavings: false,
  healthPassport: false,
  productGuide: false,
  mentalWellbeing: false,
  festivalHelper: false,
  giftMonth: false,
  audioLessons: false,
  microRoutines: false,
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
