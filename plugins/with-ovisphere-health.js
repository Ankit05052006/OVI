// Config plugin for the local OvisphereHealth bridge.
// Android: read-only Health Connect permissions, health app query, rationale filters
// and minSdk 26. iOS: HealthKit entitlement and read-only usage text (no write text).
const {
  withAndroidManifest,
  withEntitlementsPlist,
  withGradleProperties,
  withInfoPlist,
} = require('expo/config-plugins');

const HEALTH_PERMISSIONS = [
  'android.permission.health.READ_STEPS',
  'android.permission.health.READ_SLEEP',
  'android.permission.health.READ_HEART_RATE',
  'android.permission.health.READ_EXERCISE',
];

const HEALTH_CONNECT_PACKAGE = 'com.google.android.apps.healthdata';
const RATIONALE_ACTION = 'androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE';
const PRIVACY_ACTION = 'android.intent.action.VIEW_PERMISSION_USAGE';

function hasAction(filter, actionName) {
  return (filter.action ?? []).some((action) => action.$?.['android:name'] === actionName);
}

function withAndroidHealth(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;

    manifest['uses-permission'] = manifest['uses-permission'] ?? [];
    const permissionNames = new Set(
      manifest['uses-permission'].map((item) => item.$?.['android:name']),
    );
    for (const name of HEALTH_PERMISSIONS) {
      if (!permissionNames.has(name)) {
        manifest['uses-permission'].push({ $: { 'android:name': name } });
      }
    }

    manifest.queries = manifest.queries ?? [];
    const hasHealthQuery = manifest.queries.some((query) =>
      (query.package ?? []).some((item) => item.$?.['android:name'] === HEALTH_CONNECT_PACKAGE),
    );
    if (!hasHealthQuery) {
      manifest.queries.push({ package: [{ $: { 'android:name': HEALTH_CONNECT_PACKAGE } }] });
    }

    const application = manifest.application?.[0];
    const mainActivity =
      application?.activity?.find((activity) => activity.$?.['android:name'] === '.MainActivity') ??
      application?.activity?.[0];
    if (mainActivity) {
      mainActivity['intent-filter'] = mainActivity['intent-filter'] ?? [];
      if (!mainActivity['intent-filter'].some((filter) => hasAction(filter, RATIONALE_ACTION))) {
        mainActivity['intent-filter'].push({
          action: [{ $: { 'android:name': RATIONALE_ACTION } }],
        });
      }
      if (!mainActivity['intent-filter'].some((filter) => hasAction(filter, PRIVACY_ACTION))) {
        mainActivity['intent-filter'].push({
          action: [{ $: { 'android:name': PRIVACY_ACTION } }],
          category: [{ $: { 'android:name': 'android.intent.category.HEALTH_PERMISSIONS' } }],
        });
      }
    }
    return cfg;
  });
}

function withMinSdk26(config) {
  return withGradleProperties(config, (cfg) => {
    const key = 'android.minSdkVersion';
    const existing = cfg.modResults.find((item) => item.type === 'property' && item.key === key);
    if (existing) existing.value = '26';
    else cfg.modResults.push({ type: 'property', key, value: '26' });
    return cfg;
  });
}

function withAppleHealth(config) {
  let next = withInfoPlist(config, (cfg) => {
    if (!cfg.modResults.NSHealthShareUsageDescription) {
      cfg.modResults.NSHealthShareUsageDescription =
        'Ovisphere reads your steps, sleep, heart rate and exercise to show them on your phone. The data stays on your device.';
    }
    // Read-only bridge: never ask for write access.
    delete cfg.modResults.NSHealthUpdateUsageDescription;
    return cfg;
  });
  next = withEntitlementsPlist(next, (cfg) => {
    cfg.modResults['com.apple.developer.healthkit'] = true;
    return cfg;
  });
  return next;
}

function withOvisphereHealth(config) {
  return withAppleHealth(withMinSdk26(withAndroidHealth(config)));
}

module.exports = withOvisphereHealth;
