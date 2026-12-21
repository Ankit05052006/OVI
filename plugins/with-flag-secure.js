const { withMainActivity } = require('expo/config-plugins');

// Blocks screenshots and screen recording of the app on Android (FLAG_SECURE).
// The app is locked to a single activity, so this covers the PIN lock and all
// health screens. Revisit if users need to take screenshots of the doctor report.
module.exports = function withFlagSecure(config) {
  return withMainActivity(config, (mod) => {
    if (mod.modResults.language !== 'kt') {
      throw new Error('with-flag-secure: MainActivity must be Kotlin');
    }
    let contents = mod.modResults.contents;
    if (!contents.includes('import android.view.WindowManager')) {
      contents = contents.replace(
        /^(package [^\n]+\n)/m,
        '$1import android.view.WindowManager\n',
      );
    }
    if (!contents.includes('FLAG_SECURE')) {
      contents = contents.replace(
        /(super\.onCreate\([^)]*\))/,
        '$1\n    window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)',
      );
    }
    mod.modResults.contents = contents;
    return mod;
  });
};
