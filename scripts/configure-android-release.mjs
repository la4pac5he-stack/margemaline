import { readFile, writeFile, access } from 'node:fs/promises';
import { constants } from 'node:fs';

const gradlePath = new URL('../android/app/build.gradle', import.meta.url);
const variablesPath = new URL('../android/variables.gradle', import.meta.url);

const required = ['ANDROID_KEYSTORE_PATH', 'ANDROID_KEYSTORE_PASSWORD', 'ANDROID_KEY_ALIAS', 'ANDROID_KEY_PASSWORD'];
for (const name of required) {
  if (!process.env[name]) throw new Error(`Variable requise absente : ${name}`);
}
await access(process.env.ANDROID_KEYSTORE_PATH, constants.R_OK);

const versionCode = Number(process.env.ANDROID_VERSION_CODE || '1');
if (!Number.isSafeInteger(versionCode) || versionCode < 1) {
  throw new Error('ANDROID_VERSION_CODE doit être un entier positif.');
}
const versionName = process.env.ANDROID_VERSION_NAME || '1.0.0';
if (!/^\\d+\\.\\d+\\.\\d+$/.test(versionName)) {
  throw new Error('ANDROID_VERSION_NAME doit suivre le format X.Y.Z.');
}

const variables = await readFile(variablesPath, 'utf8');
const targetMatch = variables.match(/targetSdkVersion\\s*=\\s*(\\d+)/);
if (!targetMatch || Number(targetMatch[1]) < 36) {
  throw new Error('Google Play exige actuellement targetSdkVersion >= 36. Vérifie Capacitor et android/variables.gradle.');
}

let gradle = await readFile(gradlePath, 'utf8');
if (!/versionCode\\s+\\d+/.test(gradle)) throw new Error('versionCode introuvable dans android/app/build.gradle.');
if (!/versionName\\s+["'][^"']+["']/.test(gradle)) throw new Error('versionName introuvable dans android/app/build.gradle.');
gradle = gradle.replace(/versionCode\\s+\\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\\s+["'][^"']+["']/, `versionName "${versionName}"`);

if (!gradle.includes('signingConfigs.release')) {
  gradle += `

// Signing is injected only in CI. The keystore and passwords are never committed.
android {
    signingConfigs {
        release {
            storeFile file(System.getenv('ANDROID_KEYSTORE_PATH'))
            storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
            keyAlias System.getenv('ANDROID_KEY_ALIAS')
            keyPassword System.getenv('ANDROID_KEY_PASSWORD')
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
`;
}
await writeFile(gradlePath, gradle, 'utf8');
console.log(`Configuration release prête : version ${versionName} (${versionCode}), cible Android ${targetMatch[1]}.`);
