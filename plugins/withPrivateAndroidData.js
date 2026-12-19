const fs = require('node:fs/promises');
const path = require('node:path');
const { withAndroidManifest, withDangerousMod, withGradleProperties } = require('@expo/config-plugins');

// Cover standard and device-protected storage, including third-party preferences.
const domains = ['root', 'file', 'database', 'sharedpref', 'external',
  'device_root', 'device_file', 'device_database', 'device_sharedpref'];
const exclusions = domains.map(domain => '<exclude domain="' + domain + '" path="." />').join('\n');
module.exports = function withPrivateAndroidData(config) {
  config = withAndroidManifest(config, mod => {
    const app = mod.modResults.manifest.application[0].$;
    app['android:allowBackup'] = 'false';
    app['android:fullBackupContent'] = '@xml/recovery_backup';
    app['android:dataExtractionRules'] = '@xml/recovery_extraction';
    return mod;
  });
  // Reserve space for encrypted photos and in-place upgrades.
  config = withGradleProperties(config, mod => {
    const key = 'AsyncStorage_db_size_in_MB';
    mod.modResults = mod.modResults.filter(entry => entry.key !== key);
    mod.modResults.push({ type: 'property', key, value: '32' });
    return mod;
  });
  return withDangerousMod(config, ['android', async mod => {
    const dir = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res/xml');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'recovery_backup.xml'),
      '<full-backup-content>\n' + exclusions + '\n</full-backup-content>\n');
    await fs.writeFile(path.join(dir, 'recovery_extraction.xml'),
      '<data-extraction-rules>\n<cloud-backup>\n' + exclusions + '\n</cloud-backup>\n' +
      '<device-transfer>\n' + exclusions + '\n</device-transfer>\n</data-extraction-rules>\n');
    return mod;
  }]);
};
