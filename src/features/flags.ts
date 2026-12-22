// Compatibility re-export. The feature flag registry lives in src/config/flags.ts.
export {
  FEATURE_FLAGS,
  enabledFlags,
  isDevOrDemoBuild,
  isFeatureEnabled,
  type FeatureFlag,
  type FeatureOverrides,
} from '@/config/flags';
