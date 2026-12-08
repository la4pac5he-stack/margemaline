import { readFile, writeFile } from 'node:fs/promises';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
let manifest = await readFile(manifestPath, 'utf8');

if (!manifest.includes('xmlns:android=')) {
  throw new Error('Namespace Android absent dans AndroidManifest.xml');
}
if (!manifest.includes('android.permission.CAMERA')) {
  const permission = '    <uses-permission android:name="android.permission.CAMERA" />\\n';
  const appTag = manifest.indexOf('    <application');
  if (appTag < 0) throw new Error('Balise <application> introuvable dans AndroidManifest.xml');
  manifest = manifest.slice(0, appTag) + permission + manifest.slice(appTag);
}
if (!manifest.includes('android.hardware.camera')) {
  const feature = '    <uses-feature android:name="android.hardware.camera" android:required="false" />\\n';
  const appTag = manifest.indexOf('    <application');
  manifest = manifest.slice(0, appTag) + feature + manifest.slice(appTag);
}
await writeFile(manifestPath, manifest, 'utf8');

const verified = await readFile(manifestPath, 'utf8');
if (!verified.includes('android.permission.CAMERA') || !verified.includes('android.hardware.camera')) {
  throw new Error('Déclaration caméra Android absente après configuration');
}
console.log('Autorisation caméra Android déclarée et vérifiée.');
