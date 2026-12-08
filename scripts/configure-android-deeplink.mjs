import { readFile, writeFile } from 'node:fs/promises';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
let manifest = await readFile(manifestPath, 'utf8');
const filter = `\n            <intent-filter>\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="com.margemaline.app" android:host="auth" android:path="/callback" />\n            </intent-filter>`;
if (!manifest.includes('android:scheme="com.margemaline.app"')) {
  const activityClose = manifest.indexOf('</activity>');
  if (activityClose < 0) throw new Error('Balise </activity> introuvable dans AndroidManifest.xml');
  manifest = manifest.slice(0, activityClose) + filter + '\\n        ' + manifest.slice(activityClose);
  await writeFile(manifestPath, manifest);
}
if (!manifest.includes('android:scheme="com.margemaline.app"') || !manifest.includes('android:host="auth"')) throw new Error('Intent filter MargeMaline absent');
console.log('Deep link Android auth/callback configuré.');
