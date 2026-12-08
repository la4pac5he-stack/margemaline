import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = await mkdtemp(path.join(tmpdir(), 'margemaline-release-'));
try {
  const scripts = path.join(root, 'scripts');
  const app = path.join(root, 'android', 'app');
  await mkdir(scripts, { recursive: true });
  await mkdir(app, { recursive: true });
  const sourceScript = new URL('../scripts/configure-android-release.mjs', import.meta.url);
  await copyFile(fileURLToPath(sourceScript), path.join(scripts, 'configure-android-release.mjs'));
  const variables = path.join(root, 'android', 'variables.gradle');
  const gradle = path.join(app, 'build.gradle');
  const keystore = path.join(app, 'test.keystore');
  await writeFile(variables, 'ext { targetSdkVersion = 36 }');
  await writeFile(gradle, 'android { defaultConfig { versionCode 1; versionName "1.0" } }');
  await writeFile(keystore, 'fixture-only-not-a-real-keystore');

  const env = {
    ...process.env,
    ANDROID_KEYSTORE_PATH: keystore,
    ANDROID_KEYSTORE_PASSWORD: 'fixture-password',
    ANDROID_KEY_ALIAS: 'fixture-alias',
    ANDROID_KEY_PASSWORD: 'fixture-password',
    ANDROID_VERSION_CODE: '7',
    ANDROID_VERSION_NAME: '1.2.3'
  };
  const success = spawnSync(process.execPath, [path.join(scripts, 'configure-android-release.mjs')], { env, encoding: 'utf8' });
  assert.equal(success.status, 0, success.stderr || success.stdout);
  let configured = await readFile(gradle, 'utf8');
  assert.match(configured, /versionCode 7/);
  assert.match(configured, /versionName "1\.2\.3"/);
  assert.match(configured, /signingConfigs/);
  assert.match(configured, /ANDROID_KEYSTORE_PASSWORD/);
  assert.match(configured, /signingConfig signingConfigs\.release/);

  await writeFile(variables, 'ext { targetSdkVersion = 35 }');
  const lowSdk = spawnSync(process.execPath, [path.join(scripts, 'configure-android-release.mjs')], { env, encoding: 'utf8' });
  assert.notEqual(lowSdk.status, 0);
  assert.match(lowSdk.stderr, /targetSdkVersion >= 36/);

  await writeFile(variables, 'ext { targetSdkVersion = 36 }');
  const invalidVersion = spawnSync(process.execPath, [path.join(scripts, 'configure-android-release.mjs')], {
    env: { ...env, ANDROID_VERSION_CODE: '0' }, encoding: 'utf8'
  });
  assert.notEqual(invalidVersion.status, 0);
  assert.match(invalidVersion.stderr, /entier positif/);

  const deepLinkScript = await readFile(new URL('../scripts/configure-android-deeplink.mjs', import.meta.url), 'utf8');
  assert.ok(deepLinkScript.includes('android:scheme="com.margemaline.app"'));
  assert.ok(deepLinkScript.includes('android:host="auth"'));
  assert.ok(deepLinkScript.includes('android:path="/callback"'));
  console.log('Contrat release Android : signature, versionnement, API cible et deep link validés.');
} finally {
  await rm(root, { recursive: true, force: true });
}
