// Feature flags for every Ovisphere module.
//
// Development builds and demo builds (EXPO_PUBLIC_PREVIEW_FEATURES=1 or
// EXPO_PUBLIC_DEMO=1) turn every flag ON, so every module is reachable.
//
// Release builds use the defaults below. A flag is OFF in release only when
// the module needs something that is not ready or not available:
// - needs the live sync server or a human moderator: cloudSync is on, community
//   and office stay off until a moderator is assigned and the backend review is done;
// - needs a device speech engine or hardware: audioLessons stays off until voice
//   is tested on a phone;
// - needs the device health module in a development build: healthImport stays off
//   in release until the Health Connect and HealthKit bridge is built and tested on
//   a phone. Manual entry in that screen does not need hardware;
// - content that still needs doctor/reviewer sign-off: trackers, tools, planner,
//   journeys, widgets, disguiseMode, remedyChecker, bazaarCalendar, budgetHelper,
//   schemeFinder, sakhiSavings, healthPassport, productGuide, mentalWellbeing,
//   festivalHelper, giftMonth, microRoutines.
// The M1 core (Explore, life stages, Wellness Garden, Ovi, daily loop), the
// Recipe Kitchen, Games and Care & Calm are on in release. Their health text
// shows the "draft, not medically reviewed" label until a reviewer signs it off.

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
  | 'careHub'
  | 'healthImport'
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
  // M1 core and flagship modules. Health text inside them shows the draft label.
  recipeKitchen: true,
  wellnessGarden: true,
  dailyLoop: true,
  games: true,
  careHub: true,

  // Off in release (see the note at the top of this file).
  disguiseMode: false,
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
  healthImport: false,
};

export type FeatureOverrides = Partial<Record<FeatureFlag, boolean>>;

/** Development and demo builds enable every module. */
export function isDevOrDemoBuild(): boolean {
  if (typeof __DEV__ !== 'undefined' && __DEV__) return true;
  if (typeof process === 'undefined' || process.env === undefined) return false;
  return (
    process.env.EXPO_PUBLIC_PREVIEW_FEATURES === '1' || process.env.EXPO_PUBLIC_DEMO === '1'
  );
}

export function isFeatureEnabled(flag: FeatureFlag, overrides?: FeatureOverrides): boolean {
  if (overrides && typeof overrides[flag] === 'boolean') return overrides[flag] as boolean;
  if (isDevOrDemoBuild()) return true;
  return FEATURE_FLAGS[flag] === true;
}

export function enabledFlags(overrides?: FeatureOverrides): FeatureFlag[] {
  return (Object.keys(FEATURE_FLAGS) as FeatureFlag[]).filter((flag) =>
    isFeatureEnabled(flag, overrides),
  );
}
