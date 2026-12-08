import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const site = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const privacy = readFileSync(new URL('../site/privacy.html', import.meta.url), 'utf8');
const deletion = readFileSync(new URL('../site/delete-account.html', import.meta.url), 'utf8');

const personas = [
  ['01 · Nouvelle vendeuse', /id="cloudSignup"/, 'Création de compte visible'],
  ['02 · Vendeur déjà inscrit', /id="cloudLogin"/, 'Connexion visible'],
  ['03 · Mot de passe oublié', /id="cloudReset"/, 'Réinitialisation accessible'],
  ['04 · Profil débutant', /id="profile"/, 'Espace profil dédié'],
  ['05 · Profil vendeur', /mm_seller_profile/, 'Profil vendeur conservé localement'],
  ['06 · Scan sans caméra', /function startProductScanner\(/, 'Démarrage scanner présent'],
  ['07 · Arrêt du scan', /function stopProductScanner\(/, 'Arrêt du scanner présent'],
  ['08 · Lecture code-barres', /function lookupProductBarcode\(/, 'Recherche par code-barres présente'],
  ['09 · Recherche catalogue', /world\.openproductsfacts\.org/, 'Source catalogue produits présente'],
  ['10 · Calcul de marge', /id="saveStudy"/, 'Enregistrement étude de rentabilité'],
  ['11 · Frais vendeur', /platformFeePercent|platformFee/, 'Paramètres de frais vendeur présents'],
  ['12 · Comparaison fournisseurs', /function compareSupplierOffers\(/, 'Comparateur fournisseurs présent'],
  ['13 · Marchés internationaux', /searchChina|searchFrance|searchEbay/, 'Recherche multi-marchés présente'],
  ['14 · Assistant IA', /seller-copilot|aiCopilotMessages/, 'Interface assistant IA présente'],
  ['15 · Gestion de stock', /id="lowStockGo"/, 'Alerte stock bas présente'],
  ['16 · Enregistrement d’une vente', /Frais réellement payés pour cette vente/, 'Saisie des frais réels de vente'],
  ['17 · Export de sauvegarde', /id="backupExport"/, 'Export local accessible'],
  ['18 · Import de sauvegarde', /id="backupImportButton"/, 'Import local accessible'],
  ['19 · Synchronisation cloud', /id="cloudUpload"/, 'Envoi cloud accessible'],
  ['20 · Restauration cloud', /id="cloudDownload"/, 'Récupération cloud accessible'],
];

let passed = 0;
for (const [persona, pattern, expectation] of personas) {
  assert.match(html, pattern, persona + ' : ' + expectation);
  passed++;
}
assert.match(site, /privacy\.html/, 'Le site vitrine doit pointer vers la politique de confidentialité');
assert.match(site, /delete-account\.html/, 'Le site vitrine doit pointer vers la suppression de compte');
assert.match(privacy, /la4pac5he@gmail\.com/, 'La politique doit afficher le contact public confirmé');
assert.match(deletion, /mailto:la4pac5he@gmail\.com/, 'La page de suppression doit offrir le contact public confirmé');
assert.match(html, /site\/delete-account\.html/, 'L’application doit pointer vers la page web de suppression');
assert.match(html, /site\/privacy\.html/, 'L’application doit pointer vers la politique de confidentialité');

console.log('QA simulée MargeMaline : ' + passed + '/20 scénarios structurels validés.');
console.log('Limite : ces contrôles automatisés ne remplacent pas des tests interactifs sur appareils réels ni des testeurs Google Play.');
