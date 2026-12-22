// Feature flags for every Ovisphere module.
//
// Production defaults enable ONLY the stable, tested core. Unfinished,
// untested, unreviewed or voice-dependent modules stay off. A development or
// test build can enable everything with EXPO_PUBLIC_PREVIEW_FEATURES=1.
// Never set that variable for a store or web release build.

export type FeatureFlag =
  | 'lifeStage'
  | 'sharedProfiles'
  | 'lowLiteracy'
  | 'pinLock'
  | 'disguiseMode'
  | 'encryptedBackup'
  | 'cloudSync'
  | 'reminders'
  | 'doctorReport'
  | 'learnCards'
  | 'warningSigns'
  | 'shareSignal'
  | 'oviGuide'
  | 'recipeKitchen'
  | 'wellnessGarden'
  | 'dailyLoop'
  | 'weeklyRhythms'
  | 'journeys'
  | 'widgets'
  | 'games'
  | 'dailyQuiz'
  | 'lifeTrackers'
  | 'office'
  | 'community'
  | 'moreTools'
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
  // Stable, tested core.
  lifeStage: true,
  sharedProfiles: true,
  lowLiteracy: true,
  pinLock: true,
  encryptedBackup: true,
  cloudSync: true,
  reminders: true,
  doctorReport: true,
  learnCards: true,
  warningSigns: true,
  shareSignal: true,
  oviGuide: true,
  // Games are offline and non-clinical, so they ship on. Health text inside
  // them still shows the draft label until a reviewer checks it.
  games: true,

  // Off in production: unreviewed content, unfinished modules, voice on device.
  disguiseMode: false,
  recipeKitchen: false,
  wellnessGarden: false,
  dailyLoop: false,
  weeklyRhythms: false,
  journeys: false,
  widgets: false,
  dailyQuiz: false,
  lifeTrackers: false,
  office: false,
  community: false,
  moreTools: false,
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

function previewFeaturesEnabled(): boolean {
  return (
    typeof process !== 'undefined' &&
    process.env !== undefined &&
    process.env.EXPO_PUBLIC_PREVIEW_FEATURES === '1'
  );
}

export function isFeatureEnabled(flag: FeatureFlag, overrides?: FeatureOverrides): boolean {
  if (overrides && typeof overrides[flag] === 'boolean') return overrides[flag] as boolean;
  if (previewFeaturesEnabled()) return true;
  return FEATURE_FLAGS[flag] === true;
}

export function enabledFlags(overrides?: FeatureOverrides): FeatureFlag[] {
  return (Object.keys(FEATURE_FLAGS) as FeatureFlag[]).filter((flag) =>
    isFeatureEnabled(flag, overrides),
  );
}
