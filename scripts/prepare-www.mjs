import { cp, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const out = new URL('../www/', import.meta.url);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

for (const file of ['index.html', 'manifest.webmanifest', 'sw.js', 'icon.svg', 'i18n.js']) {
  const source = new URL('../' + file, import.meta.url);
  if (!existsSync(source)) throw new Error('Fichier applicatif manquant : ' + file);
  await cp(source, new URL('../www/' + file, import.meta.url));
}

const svg = new URL('../icon.svg', import.meta.url);
await sharp(fileURLToPath(svg)).resize(192, 192).png().toFile(fileURLToPath(new URL('../www/icon-192.png', import.meta.url)));
await sharp(fileURLToPath(svg)).resize(512, 512).png().toFile(fileURLToPath(new URL('../www/icon-512.png', import.meta.url)));
console.log('Bundle web Android préparé avec les ressources locales.');
