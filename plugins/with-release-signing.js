const { withAppBuildGradle } = require('expo/config-plugins');

const SIGNING_BLOCK = `
def releaseSigningProperties = new Properties()
def releaseSigningFile = new File(projectRoot, "signing/keystore.properties")
if (releaseSigningFile.exists()) {
    releaseSigningFile.withInputStream { releaseSigningProperties.load(it) }
}
def releaseStoreFile = System.getenv("OVISPHERE_UPLOAD_STORE_FILE") ?: releaseSigningProperties.getProperty("storeFile")
def releaseStorePassword = System.getenv("OVISPHERE_UPLOAD_STORE_PASSWORD") ?: releaseSigningProperties.getProperty("storePassword")
def releaseKeyAlias = System.getenv("OVISPHERE_UPLOAD_KEY_ALIAS") ?: releaseSigningProperties.getProperty("keyAlias")
def releaseKeyPassword = System.getenv("OVISPHERE_UPLOAD_KEY_PASSWORD") ?: releaseSigningProperties.getProperty("keyPassword")
if (releaseStoreFile && !new File(releaseStoreFile).isAbsolute()) {
    releaseStoreFile = new File(projectRoot, releaseStoreFile).getAbsolutePath()
}
`;

const DEBUG_SIGNING = `    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }`;

const RELEASE_SIGNING = `    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
        release {
            if (releaseStoreFile) {
                storeFile file(releaseStoreFile)
                storePassword releaseStorePassword
                keyAlias releaseKeyAlias
                keyPassword releaseKeyPassword
            }
        }
    }`;

const DEBUG_RELEASE_BUILD_TYPE = `        release {
            // Caution! In production, you need to generate your own keystore file.
            // see https://reactnative.dev/docs/signed-apk-android.
            signingConfig signingConfigs.debug`;

const SIGNED_RELEASE_BUILD_TYPE = `        release {
            signingConfig signingConfigs.release`;

const PROJECT_ROOT_LINE =
  'def projectRoot = rootDir.getAbsoluteFile().getParentFile().getAbsolutePath()';

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== 'groovy') {
      throw new Error('with-release-signing: android/app/build.gradle must be Groovy');
    }
    let contents = mod.modResults.contents;
    if (contents.includes('signingConfigs.release')) {
      return mod;
    }
    if (!contents.includes(PROJECT_ROOT_LINE)) {
      throw new Error('with-release-signing: projectRoot line not found in build.gradle');
    }
    if (!contents.includes(DEBUG_SIGNING)) {
      throw new Error('with-release-signing: signingConfigs block not found in build.gradle');
    }
    if (!contents.includes(DEBUG_RELEASE_BUILD_TYPE)) {
      throw new Error('with-release-signing: release buildType with debug signing not found in build.gradle');
    }
    contents = contents.replace(PROJECT_ROOT_LINE, PROJECT_ROOT_LINE + '\n' + SIGNING_BLOCK);
    contents = contents.replace(DEBUG_SIGNING, RELEASE_SIGNING);
    contents = contents.replace(DEBUG_RELEASE_BUILD_TYPE, SIGNED_RELEASE_BUILD_TYPE);
    mod.modResults.contents = contents;
    return mod;
  });
};
