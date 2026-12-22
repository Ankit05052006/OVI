// Explore hub catalog. Every module of Ovisphere is a large card here.
// Cards are ordered by the life stages picked by the user.
import { isFeatureEnabled, type FeatureFlag } from '@/config/flags';
import type { LifeStage } from '@/lib/settings';

export type ExploreModuleId =
  | 'kitchen'
  | 'garden'
  | 'games'
  | 'care'
  | 'health-import'
  | 'learn'
  | 'trackers'
  | 'planner'
  | 'tools'
  | 'reminders'
  | 'office'
  | 'community'
  | 'report'
  | 'warning-signs'
  | 'share-signal'
  | 'sync'
  | 'backup'
  | 'profiles';

export type ExploreModule = {
  id: ExploreModuleId;
  href: string;
  titleKey: string;
  bodyKey: string;
  flag: FeatureFlag;
  /** Empty means the module is for everyone. */
  lifeStages: ReadonlyArray<LifeStage>;
};

const EVERYONE: ReadonlyArray<LifeStage> = [];

export const EXPLORE_MODULES: ReadonlyArray<ExploreModule> = [
  { id: 'kitchen', href: '/kitchen', titleKey: 'kitchen.open', bodyKey: 'kitchen.openBody', flag: 'recipeKitchen', lifeStages: EVERYONE },
  { id: 'garden', href: '/garden', titleKey: 'garden.title', bodyKey: 'garden.subtitle', flag: 'wellnessGarden', lifeStages: EVERYONE },
  { id: 'games', href: '/games', titleKey: 'games.open', bodyKey: 'games.openBody', flag: 'games', lifeStages: EVERYONE },
  { id: 'care', href: '/care', titleKey: 'care.open', bodyKey: 'care.openBody', flag: 'careHub', lifeStages: EVERYONE },
  { id: 'health-import', href: '/health-import', titleKey: 'healthImport.open', bodyKey: 'healthImport.openBody', flag: 'healthImport', lifeStages: EVERYONE },
  { id: 'learn', href: '/learn', titleKey: 'more.learn', bodyKey: 'learn.intro', flag: 'learnCards', lifeStages: EVERYONE },
  { id: 'reminders', href: '/reminders', titleKey: 'more.reminders', bodyKey: 'reminders.intro', flag: 'reminders', lifeStages: EVERYONE },
  { id: 'warning-signs', href: '/warning-signs', titleKey: 'more.warningSigns', bodyKey: 'explore.warningSignsBody', flag: 'warningSigns', lifeStages: EVERYONE },
  { id: 'share-signal', href: '/share-signal', titleKey: 'more.shareSignal', bodyKey: 'explore.shareSignalBody', flag: 'shareSignal', lifeStages: EVERYONE },
  { id: 'report', href: '/report', titleKey: 'more.doctorReport', bodyKey: 'explore.reportBody', flag: 'doctorReport', lifeStages: ['woman', 'homemaker', 'mother', 'midlife', 'senior', 'village'] },
  { id: 'trackers', href: '/trackers', titleKey: 'trackers.open', bodyKey: 'trackers.openBody', flag: 'lifeTrackers', lifeStages: ['woman', 'homemaker', 'mother', 'midlife', 'senior', 'village'] },
  { id: 'planner', href: '/planner', titleKey: 'planner.open', bodyKey: 'planner.openBody', flag: 'weeklyRhythms', lifeStages: ['woman', 'homemaker', 'mother', 'midlife', 'senior', 'village'] },
  { id: 'tools', href: '/tools', titleKey: 'tools.open', bodyKey: 'tools.openBody', flag: 'moreTools', lifeStages: ['girl', 'homemaker', 'mother', 'midlife', 'senior', 'village'] },
  { id: 'office', href: '/office', titleKey: 'office.open', bodyKey: 'office.openBody', flag: 'office', lifeStages: ['woman', 'homemaker'] },
  { id: 'community', href: '/community', titleKey: 'community.open', bodyKey: 'community.openBody', flag: 'community', lifeStages: ['woman', 'homemaker', 'mother', 'midlife', 'senior', 'village'] },
  { id: 'sync', href: '/sync', titleKey: 'more.sync', bodyKey: 'explore.syncBody', flag: 'cloudSync', lifeStages: EVERYONE },
  { id: 'backup', href: '/backup', titleKey: 'more.backup', bodyKey: 'explore.backupBody', flag: 'encryptedBackup', lifeStages: EVERYONE },
  { id: 'profiles', href: '/profiles', titleKey: 'profiles.open', bodyKey: 'profiles.openBody', flag: 'sharedProfiles', lifeStages: EVERYONE },
];

/** Preferred card order for each life stage (module ids, best first). */
export const STAGE_PRIORITY: Readonly<Record<LifeStage, ReadonlyArray<ExploreModuleId>>> = {
  girl: ['games', 'learn', 'garden', 'kitchen', 'warning-signs', 'share-signal', 'reminders', 'tools', 'sync', 'backup', 'profiles'],
  woman: ['kitchen', 'games', 'garden', 'trackers', 'planner', 'office', 'learn', 'report', 'community', 'reminders', 'warning-signs', 'share-signal', 'sync', 'backup', 'profiles'],
  homemaker: ['kitchen', 'planner', 'tools', 'garden', 'games', 'community', 'trackers', 'office', 'learn', 'report', 'reminders', 'warning-signs', 'share-signal', 'sync', 'backup', 'profiles'],
  mother: ['kitchen', 'trackers', 'garden', 'learn', 'community', 'games', 'planner', 'tools', 'report', 'reminders', 'warning-signs', 'share-signal', 'sync', 'backup', 'profiles'],
  midlife: ['kitchen', 'trackers', 'garden', 'games', 'tools', 'learn', 'report', 'reminders', 'community', 'planner', 'warning-signs', 'share-signal', 'sync', 'backup', 'profiles'],
  senior: ['garden', 'kitchen', 'games', 'reminders', 'report', 'tools', 'learn', 'community', 'warning-signs', 'share-signal', 'planner', 'sync', 'backup', 'profiles'],
  village: ['kitchen', 'garden', 'learn', 'reminders', 'tools', 'community', 'games', 'report', 'warning-signs', 'share-signal', 'trackers', 'planner', 'sync', 'backup', 'profiles'],
};

/** Modules that are enabled by flags in the current build. */
export function availableExploreModules(overrides?: Partial<Record<FeatureFlag, boolean>>): ExploreModule[] {
  return EXPLORE_MODULES.filter((module) => isFeatureEnabled(module.flag, overrides));
}

/**
 * Order cards for the picked life stages. Cards preferred for a picked stage
 * come first in that stage's order, then cards for everyone, then the rest.
 */
export function orderExploreModules(
  modules: ReadonlyArray<ExploreModule>,
  stages: ReadonlyArray<LifeStage>,
): ExploreModule[] {
  if (stages.length === 0) return [...modules];
  const priority = stages.flatMap((stage) => STAGE_PRIORITY[stage]);
  const score = (module: ExploreModule): number => {
    const index = priority.indexOf(module.id);
    if (index >= 0) return 1000 - index;
    if (module.lifeStages.length === 0) return 500;
    if (module.lifeStages.some((stage) => stages.includes(stage))) return 400;
    return 100;
  };
  return modules
    .map((module, index) => ({ module, index, score: score(module) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.module);
}

/** Cards that a stage should not see first are still on the hub, after "For you". */
export function forYouModules(
  ordered: ReadonlyArray<ExploreModule>,
  stages: ReadonlyArray<LifeStage>,
): { forYou: ExploreModule[]; more: ExploreModule[] } {
  if (stages.length === 0) return { forYou: [...ordered], more: [] };
  const forYou: ExploreModule[] = [];
  const more: ExploreModule[] = [];
  for (const module of ordered) {
    const fits = module.lifeStages.length === 0 || module.lifeStages.some((stage) => stages.includes(stage));
    if (fits) forYou.push(module);
    else more.push(module);
  }
  return { forYou, more };
}
