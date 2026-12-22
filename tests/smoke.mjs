import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
const site = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const androidCamera = readFileSync(new URL('../scripts/configure-android-camera.mjs', import.meta.url), 'utf8');
assert.match(site, /MargeMaline — Ta marge, tes ventes/, 'Le site vitrine doit afficher la marque officielle');
assert.match(site, /href="\.\.\/"/, 'Le site vitrine doit renvoyer vers l’application');
assert.match(site, /9,99 €/, 'Le site vitrine doit afficher le tarif mensuel prévu');
assert.match(site, /89 €/, 'Le site vitrine doit afficher le tarif annuel prévu');

assert.match(androidCamera, /android\.permission\.CAMERA/, 'La permission caméra doit être ajoutée au manifeste Android');
assert.match(androidCamera, /android\.hardware\.camera/, 'La caméra doit rester une fonctionnalité facultative pour les appareils sans caméra');
assert.match(html, /async function startZxingProductScanner\(/, 'Le lecteur ZXing de secours doit être disponible');
assert.match(html, /catch\(error\)\{detector=null;\}/, 'Un BarcodeDetector incompatible doit déclencher le lecteur de secours');
assert.match(html, /detectorErrors>=2/, 'Les erreurs répétées du détecteur natif doivent déclencher le lecteur de secours');
assert.match(html, /lastScanAt=0[\s\S]*?now-lastScanAt<180/, 'Le scan natif doit limiter la fréquence de détection pour réduire la charge caméra et batterie');
assert.match(html, /stopButton\.disabled=true/, 'Le bouton arrêter doit rester désactivé tant que la caméra n’a pas démarré');
assert.match(html, /<title>MargeMaline — Ta marge, tes ventes<\/title>/, 'Le titre public doit utiliser le nom MargeMaline');
assert.equal(manifest.short_name, 'MargeMaline', 'Le nom court de la PWA doit être MargeMaline');
assert.match(html, /apple-mobile-web-app-title" content="MargeMaline/, 'Le nom installé doit être MargeMaline');
const supabaseClient = html.match(/const cloud=createClient\('([^']+)','([^']+)'/);
assert.ok(supabaseClient, 'Le client Supabase doit être configuré');
assert.equal(supabaseClient[1], 'https://ikehndxyhrutkygomucb.supabase.co', 'Le client doit pointer vers le projet Supabase attendu');
assert.match(supabaseClient[2], /^sb_publishable_[A-Za-z0-9_-]+$/, 'Le client doit utiliser une clé publishable active');
assert.ok(html.includes('context.clone().json()'), 'Le détail sûr des erreurs du copilote doit être affiché');
assert.match(html, /\.signInWithPassword\(/, 'La connexion doit toujours passer par la vérification du mot de passe Supabase');
assert.doesNotMatch(html, /createClient\([^)]*(?:service_role|sb_secret_)/, 'Aucune clé secrète Supabase ne doit être publiée dans le client');


const scripts = html.split('<script>').slice(1).map(block => block.split('</script>')[0]);
assert.ok(scripts.length > 0, 'Le script principal doit exister');
for (const [index, script] of scripts.entries()) {
  new vm.Script(script, {filename: `index-inline-${index}.js`});
}

for (const id of [
  'sname', 'saveStudy', 'studyList', 'backupExport', 'backupImportButton',
  'saveSupplierOffers', 'savedSupplierOffers', 'supplierComparison',
  'searchFrance', 'searchChina', 'searchEbay', 'searchEbaySold'
]) {
  assert.match(html, new RegExp(`id=["']${id}["']`), `Élément manquant : ${id}`);
}

for (const key of ['mm_products', 'mm_studies', 'mm_supplier_offers']) {
  assert.ok(html.includes(key), `Stockage manquant : ${key}`);
}
assert.match(html, /supplierOffers:read\('mm_supplier_offers',\[\],Array\.isArray,'offres fournisseurs'\)/, 'Les comparaisons fournisseurs doivent être exportées');
assert.match(html, /buyingSafety:read\('mm_buying_safety',\[\],Array\.isArray,'vérifications avant achat'\)/, 'Les vérifications avant achat doivent être exportées dans la sauvegarde locale');
assert.match(html, /data\.buyingSafety\|\|\[\]/, 'Les vérifications avant achat doivent être restaurées depuis un fichier');
assert.match(html, /buyingSafety:parseLocalValue\('mm_buying_safety',\[\],Array\.isArray,'vérifications avant achat'\)/, 'Les vérifications avant achat doivent être synchronisées vers le cloud');
assert.match(html, /const validCloudBackup=data=>/, 'La restauration cloud doit valider intégralement le format avant toute modification');
assert.match(html, /id="cloudHistoryRefresh"/, 'L’historique des sauvegardes cloud doit être accessible depuis le compte');
assert.match(html, /id="cloudCredentials"/, 'Les champs de connexion doivent être regroupés pour être masqués après connexion');
assert.match(html, /cloudCredentials'\)\.classList\.toggle\('hidden',signed\)/, 'Les identifiants ne doivent plus rester visibles après connexion');
assert.match(html, /cloudPassword'\)\.value=''/, 'Le mot de passe doit être effacé après une connexion réussie');
assert.match(html, /user_workspace_backups/, 'L’application doit lire les anciennes versions cloud');
assert.match(html, /Restaurer cette version dans le cloud/, 'Une ancienne version doit pouvoir être restaurée');
assert.match(html, /La version actuelle sera elle-même conservée dans l’historique/, 'La restauration doit elle-même préserver la version cloud actuelle');

assert.match(html, /const cloudHasData=cloudTotal>0\|\|hasProfile\(existing\?\.data\)\|\|hasSafety\(existing\?\.data\)/, 'Les produits, études, offres, profil et contrôles cloud doivent tous être protégés contre un appareil vide');
assert.match(html, /if\(existing&&cloudHasData&&!localHasData\)/, 'Une sauvegarde locale vide ne doit jamais écraser un cloud non vide');
assert.match(html, /if\(readError\)\{status\('Envoi bloqué/, 'Un échec de lecture du cloud doit bloquer tout écrasement');
assert.match(html, /const lowerCategories=\['products','studies','supplierOffers','buyingSafety'\]/, 'Une baisse du nombre d’éléments doit déclencher un avertissement avant synchronisation');
assert.match(html, /try\{exportBackup\(\);\}catch\(e\)\{status\('Sauvegarde locale impossible : envoi annulé/, 'Une copie locale doit être déclenchée avant un écrasement cloud');
assert.match(html, /Restauration bloquée : la sauvegarde cloud est incomplète ou invalide/, 'Une sauvegarde cloud invalide ne doit jamais être restaurée');
assert.match(html, /mm_buying_safety:JSON\.stringify\(data\.buyingSafety\|\|\[\]\)/, 'Les vérifications avant achat doivent être restaurées depuis le cloud');
assert.match(html, /supplierOffers=readList\('mm_supplier_offers'\)/, 'Les comparaisons fournisseurs doivent être restaurées');
assert.equal((html.match(/const rate=Math\.max\(0,1-\(fee\+charges\)\/100\);/g)||[]).length, 4, 'Les frais cumulés ne doivent jamais produire un taux de reversement négatif');
assert.match(html, /les frais de plateforme et charges absorbent 100 % ou plus/i, 'Un avertissement doit signaler les frais excessifs');
assert.match(html, /value="market-good"/, 'Un filtre pour les signaux marché encourageants doit exister');
assert.match(html, /value="market-check"/, 'Un filtre pour les signaux marché à approfondir doit exister');
assert.match(html, /value="market-low"/, 'Un filtre pour les preuves marché insuffisantes doit exister');
assert.match(html, /aucune vente comparable réellement conclue/i, 'Une absence de ventes comparables doit déclencher une alerte');
assert.match(html, /frais d'importation et de douane/i, 'Les frais d’importation et risques cachés doivent être rappelés');
assert.match(html, /beaucoup d’annonces concurrentes et peu de ventes conclues/i, 'Une concurrence forte sans ventes doit déclencher une alerte');
assert.match(html, /Frais réellement payés pour cette vente/i, 'Une vente doit permettre de saisir les frais réellement payés');
assert.match(html, /fees:saleFees/, 'Les frais de chaque vente doivent être conservés dans son historique');
assert.match(html, /Frais réellement payés.*Bénéfice net estimé/s, 'L’export des ventes doit inclure les frais et le bénéfice net estimé');
assert.match(html, /Annuler la dernière vente de .*Le stock et les totaux seront rétablis/i, 'Une confirmation doit protéger contre une annulation de vente accidentelle');
assert.match(html, /const searchTerm=\(\$\('productSearch'\)\?\.value\|\|''\)/, 'La recherche d’articles doit être conservée lors du changement de filtre');
assert.match(html, /if\(productSearch\)productSearch\.oninput=renderProducts/, 'La liste doit se rafraîchir immédiatement pendant la recherche');
assert.match(html, /id="recentSales"/, 'Le tableau de bord doit afficher les dernières ventes');
assert.match(html, /id="lowStockGo"/, 'Le tableau de bord doit proposer un raccourci vers le stock à surveiller');
assert.match(html, /id="stockValue"/, 'Le tableau de bord doit afficher la valeur d’achat du stock restant');
assert.match(html, /Math\.max\(0,Number\(item\.cost\)\|\|0\)\*Math\.max\(0,Number\(item\.qty\)\|\|0\)/, 'La valeur du stock doit utiliser le coût d’achat et la quantité restante');
assert.match(html, /productSortMode='stock';\s*productFilterMode='all';/, 'Le raccourci stock doit afficher en premier les articles les plus bas');
assert.match(html, /\.slice\(0,5\)/, 'L’historique rapide doit rester limité aux cinq dernières ventes');
assert.match(html, /Frais '\+euro\(sale\.fees\|\|0\)/, 'Les frais réels doivent apparaître dans les dernières ventes');
assert.match(sw, /margemaline-v113/, 'Le cache doit être versionné après la couche IA');
assert.match(sw, /CACHE_PREFIX/);
assert.match(sw, /margemaline-v113/, 'Le cache doit être versionné après l’ajout de l’historique cloud');
assert.ok(sw.includes("'./i18n.js'"), 'Le script de traduction doit être préchargé hors connexion');
assert.ok(html.includes('<script src="i18n.js" defer></script>'), 'Le script multilingue doit être chargé dans l’application');
assert.match(sw, /key\.startsWith\(CACHE_PREFIX\)/, 'Le nettoyage ne doit viser que les caches MargeMaline');
assert.match(sw, /request\.mode === 'navigate'/);
assert.match(sw, /caches\.match\('\.\/index\.html'\)/, 'Un fallback hors ligne doit exister');
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.lang, 'fr');
assert.ok(manifest.icons?.length, 'Une icône PWA doit être déclarée');


const supplierOfferFunction = html.slice(html.indexOf('function getCurrentSupplierOffers(){'), html.indexOf('function renderSavedSupplierOffers(){'));
assert.match(supplierOfferFunction, /const dutyRate=/, 'Le calcul sauvegardé doit définir le taux de douane dans sa portée');
assert.match(supplierOfferFunction, /const vatRate=/, 'Le calcul sauvegardé doit définir le taux de TVA dans sa portée');
const supplierInputs = {
  ssell:'200', sfee:'10', scharges:'0', simportDuty:'10', simportVat:'20',
  soutbound:'2', sextra:'3', offerName1:'Fournisseur test', offerPrice1:'100',
  offerShip1:'10', offerExtra1:'5', offerName2:'', offerPrice2:'', offerShip2:'',
  offerExtra2:'', offerName3:'', offerPrice3:'', offerShip3:'', offerExtra3:''
};
const savedOffer = new vm.Script(supplierOfferFunction + String.fromCharCode(10) + 'getCurrentSupplierOffers()').runInNewContext({
  $: id => ({value:supplierInputs[id] ?? ''})
})[0];
assert.equal(savedOffer.duty, 11, 'Les droits de douane doivent être calculés sur achat + livraison');
assert.ok(Math.abs(savedOffer.vat-24.2)<1e-9, 'La TVA non récupérable doit être calculée après les droits de douane');
assert.equal(savedOffer.total, 150.2, 'Le coût rendu enregistré doit inclure achat, livraison, douane, TVA et autres frais');
assert.ok(Math.abs(savedOffer.profit-24.8)<1e-9, 'Le bénéfice enregistré doit déduire tous les coûts rendus et frais de vente');

const comparisonFunction = html.slice(html.indexOf('function compareSupplierOffers(){'), html.indexOf('function studyCalc(){'));
assert.ok(comparisonFunction.includes('const duty=importBase*dutyRate;'), 'La comparaison visible doit intégrer les droits de douane');
assert.ok(comparisonFunction.includes('const vat=(importBase+duty)*vatRate;'), 'La comparaison visible doit intégrer la TVA après douane');
assert.ok(comparisonFunction.includes('total:landed+other'), 'Le classement fournisseurs doit utiliser le coût rendu');
assert.match(comparisonFunction, /simportDuty.*simportVat/, 'Les taux d’importation doivent rafraîchir la comparaison');


const priceSummaryUi = html.slice(html.indexOf("if(Array.isArray(item.ranges)"), html.indexOf("const note=document.createElement('small')"));
assert.match(priceSummaryUi, /extrêmes non comparés/, 'Les prix de variantes non confirmées ne doivent pas être classés comme minimum et maximum');
assert.ok(html.includes("aucun classement moins cher/plus cher n'est affiché tant que le même produit exact n'est pas confirmé"), 'L’interface doit expliquer pourquoi les extrêmes ne sont pas comparés');

console.log('Contrôles MargeMaline : OK');

assert.match(html, /id="maxBuyCost20"/, 'L’étude doit afficher le coût d’achat et livraison maximal pour viser 20 % de marge');
assert.match(html, /sell\*\(rate-0\.20\)-outbound-extra/, 'Le coût maximum doit tenir compte des frais et de la marge cible');

assert.match(html, /sales30\/30/, 'Le suivi de rotation doit calculer les ventes moyennes sur 30 jours');
assert.match(html, /Ventes 30 j : /, 'Chaque article doit afficher son rythme de vente récent');
assert.match(html, /Stock pour ~/, 'Le suivi doit estimer la couverture du stock en jours');

assert.match(html, /id="lotQty"/, 'Le simulateur doit permettre de saisir la taille du lot');
assert.match(html, /id="lotInvestment"/, 'Le simulateur doit afficher la mise initiale');
assert.match(html, /id="lotBreakEvenUnits"/, 'Le simulateur doit calculer les unités à vendre pour récupérer la mise');
assert.match(html, /id="lotFullResult"/, 'Le simulateur doit afficher le résultat si tout le lot est vendu');
assert.match(html, /\[25,50,75,100\]/, 'Le simulateur doit comparer plusieurs niveaux de vente');
assert.match(html, /function lotScenario\(\)/, 'Le calcul du simulateur de lot doit exister');

assert.match(html, /id="productUrl"/, 'Une analyse express doit accepter un lien produit');
assert.match(html, /function analyzeProductLink\(\)/, 'L’analyse du lien doit reconnaître et préparer le produit');
assert.match(html, /function recognizePlatform\(url\)/, 'La plateforme du lien doit être reconnue');
assert.match(html, /id="profilePlatform"/, 'Le profil vendeur doit mémoriser la plateforme');
assert.match(html, /mm_seller_profile/, 'Le profil vendeur doit être conservé localement');
assert.match(html, /function refreshPersonalStats\(\)/, 'Les statistiques personnelles doivent être calculées depuis les ventes réelles');
assert.match(html, /Tes statistiques réelles/, 'Les statistiques issues des ventes doivent être visibles');

assert.match(html, /sellerProfile:read\(SELLER_PROFILE_KEY,null/, 'Le profil vendeur doit être inclus dans les sauvegardes');
assert.match(html, /data\.sellerProfile/, 'La restauration doit rétablir le profil vendeur');
assert.match(html, /previous=Object\.fromEntries\(WORKSPACE_STORAGE_KEYS/, 'La restauration doit sauvegarder toutes les clés existantes avant modification');

assert.match(html, /id="smartScannerCard"/, 'Le scanner intelligent doit être présent dans l’étude');
assert.match(html, /function startProductScanner\(\)/, 'La caméra doit pouvoir démarrer');
assert.match(html, /function stopProductScanner\(\)/, 'La caméra doit pouvoir s’arrêter');
assert.match(html, /function lookupProductBarcode\(\)/, 'La recherche multi-bases doit exister');
assert.match(html, /world\.openproductsfacts\.org/, 'La recherche doit interroger Open Products Facts');
assert.match(html, /world\.openbeautyfacts\.org/, 'La recherche doit interroger Open Beauty Facts');
assert.match(html, /world\.openpetfoodfacts\.org/, 'La recherche doit interroger Open Pet Food Facts');
assert.match(html, /AbortSignal\.timeout\(9000\)/, 'Les recherches externes doivent avoir un délai maximal');

assert.match(html, /class="tabs modern-tabs"/, 'La navigation mobile doit avoir la nouvelle présentation');
assert.match(html, /class="home-scan-cta"/, 'Le scanner doit être mis en avant sur l’accueil');
assert.match(html, /id="scanner" class="panel hidden scanner-screen"/, 'Un écran scanner dédié doit exister');
assert.match(html, /id="profile" class="panel hidden"/, 'Un espace profil dédié doit exister');
assert.match(html, /id="smartScannerCard"/, 'Le scanner existant doit être déplacé dans son écran dédié');

assert.match(html, /class="brand-header"/, 'Le nouvel en-tête de marque doit être présent');
assert.doesNotMatch(html, /margem<span[^>]*>maline<\/span>/i, 'L’ancien logo textuel doit disparaître');
assert.match(html, /PILOTAGE PROFESSIONNEL DE LA REVENTE/, 'Le positionnement professionnel doit être visible dans l’en-tête');
assert.match(html, /class="brand-symbol"/, 'Le nouveau symbole graphique doit exister');
assert.match(html, /class="header-profile"/, 'L’accès profil doit rester visible');

assert.match(html, /id="productNameSearch"/, 'La recherche par nom doit être disponible dans le scanner');
assert.match(html, /function searchProductByName\(\)/, 'La recherche multi-catalogues par nom doit exister');
assert.match(html, /function selectScannerMatch\(index\)/, 'Le choix explicite d’une fiche produit doit exister');
assert.match(html, /data-scanner-match=/, 'Les résultats du scanner doivent être sélectionnables');
assert.match(html, /replace\(\/\\D\/g,''\)/, 'La normalisation des codes-barres doit retirer les caractères non numériques');
assert.match(html, /if\(!\/\^\\d\{8,14\}\$\/\.test\(code\)\)/, 'La validation des codes-barres doit accepter 8 à 14 chiffres');

assert.match(html, /replace\(\/\\s\+\/g,' '\)/, 'La déduplication des résultats doit normaliser les espaces');
assert.match(html, /addEventListener\('keydown',event=>\{if\(event\.key==='Enter'\)searchProductByName\(\);?\}\)/, 'La recherche par nom doit être accessible avec Entrée');
assert.match(html, /function renderScannerMatches\(matches\)/, 'Les résultats multi-bases doivent être présentés sous forme de fiches');
assert.match(html, /function selectScannerMatch\(index\)/, 'La fiche choisie doit alimenter l’étude sans sélection automatique');

assert.match(html, /function applySellerProfileToStudy\(\)/, 'Les paramètres vendeur doivent être appliqués automatiquement');
assert.match(html, /if\(tab==='study'\)applySellerProfileToStudy\(\)/, 'Les frais du profil doivent être repris à chaque ouverture de l’étude');
assert.match(html, /<span>Commission \/ frais \(%\)<\/span><input id="profileFee"/, 'La commission doit être configurée dans le profil vendeur');
assert.match(html, /Les informations catalogue sont importées/, 'Les informations catalogue doivent être distinguées des prix à confirmer');

const cloudMigration = readFileSync(new URL('../supabase/migrations/202612020001_user_workspaces.sql', import.meta.url), 'utf8');
const cloudBackupMigration = readFileSync(new URL('../supabase/migrations/20261202204546_workspace_backup_history.sql', import.meta.url), 'utf8');
const cloudHardeningMigration = readFileSync(new URL('../supabase/migrations/20261202212655_harden_workspace_snapshot_search_path.sql', import.meta.url), 'utf8');
const backendGuide = readFileSync(new URL('../supabase/README.md', import.meta.url), 'utf8');
for (const required of [
  'create table if not exists public.user_workspaces',
  'references auth.users (id) on delete cascade',
  'enable row level security',
  'revoke all on table public.user_workspaces from anon, authenticated',
  'grant select, insert, update, delete on table public.user_workspaces to authenticated',
  "jsonb_typeof(data -> 'products') = 'array'",
  "jsonb_typeof(data -> 'studies') = 'array'",
  "jsonb_typeof(data -> 'supplierOffers') = 'array'"
]) {
  assert.ok(cloudMigration.toLowerCase().includes(required.toLowerCase()), `Élément de sécurité cloud manquant : ${required}`);
}
assert.equal((cloudMigration.match(/create policy /gi) || []).length, 4, 'Les quatre opérations doivent avoir une politique dédiée');
assert.ok((cloudMigration.match(/auth\.uid\(\)/g) || []).length >= 4, 'Chaque politique doit vérifier le propriétaire connecté');
assert.ok(backendGuide.includes('Ne jamais écraser silencieusement les données locales'), 'Le guide doit imposer une synchronisation sans perte');
assert.ok(backendGuide.includes('clé secret/service-role contourne RLS et reste côté serveur uniquement'), 'Le guide doit interdire toute clé privilégiée côté navigateur');

assert.ok(site.includes('<script src="../i18n.js" defer></script>'), 'Le site vitrine doit charger le sélecteur multilingue');

assert.match(html, /<section id="account" class="panel hidden dedicated-screen">/, 'La connexion doit disposer de son propre écran');
assert.match(html, /<section id="research" class="panel hidden dedicated-screen">/, 'La recherche IA approfondie doit disposer de son propre écran');
assert.match(html, /data-go="account"/, 'Le profil doit proposer un accès à l’écran Compte');
assert.equal((html.match(/id="cloudAccountCard"/g)||[]).length, 1, 'Le panneau Compte doit exister une seule fois');
assert.equal((html.match(/id="aiResearchCard"/g)||[]).length, 1, 'Le panneau Recherche IA doit exister une seule fois');

assert.match(html, /data-search-mode="name"/, 'La recherche par nom doit être un mode dédié');
assert.match(html, /data-search-mode="barcode"/, 'Le scan code-barres doit être un mode dédié');
assert.match(html, /id="nameSearchMode"/, 'Le panneau de recherche par nom doit exister');
assert.match(html, /id="barcodeSearchMode"/, 'Le panneau code-barres doit exister');
assert.match(html, /id="scannerMatches"/, 'Les résultats du scanner doivent rester disponibles');
assert.match(html, /Continuer vers|Continuer <span>→<\/span>/, 'Le parcours doit proposer de passer à l’étude de rentabilité');
assert.match(html, /Vérifions si ce produit est rentable/, 'L’étude doit être présentée comme la deuxième étape');
assert.match(html, /Ton analyse intelligente/, 'L’analyse IA doit être présentée comme la troisième étape');

assert.match(html, /id="aiResultSummary"/, 'Le rapport doit afficher un résumé financier');
assert.match(html, /id="aiResultProfit"/, 'Le bénéfice doit être visible dans le résumé IA');
assert.match(html, /id="aiResultMargin"/, 'La marge doit être visible dans le résumé IA');
assert.match(html, /id="aiResearchSourceLinks"/, 'Les sources web doivent être affichées séparément');
assert.match(html, /purchasePrice:Number\(el\('scost'\)\?\.value\)\|\|null/, 'Le prix d’achat de l’étude doit être transmis au service IA');

assert.match(html, /id="priceGuardrail"/, 'Le calculateur de prix plafond doit exister');
assert.match(html, /id="targetNetProfit"/, 'Le vendeur doit pouvoir saisir son bénéfice net souhaité');
assert.match(html, /id="guardrailResult"/, 'La décision d’achat doit être affichée');
assert.match(html, /Prix maximum d’achat/, 'Le prix plafond doit être présenté');
assert.match(html, /PASSE TON TOUR/, 'Le parcours doit pouvoir recommander de ne pas acheter');

assert.match(html, /data-sales-channel="leboncoin"/, 'Le profil doit proposer Le Bon Coin comme canal de vente');
assert.match(html, /data-sales-channel="website"/, 'Le profil doit proposer le site internet du vendeur');
assert.match(html, /data-sales-channel="vinted"/, 'Vinted doit être sélectionnable, pas imposé à tous les vendeurs');
assert.match(html, /profile\.channels/, 'Les canaux de distribution doivent être sauvegardés dans le profil');
assert.match(html, /const query='\('\+platformSites\.join\(' OR '\)/, 'Les recherches de revente doivent dépendre uniquement des canaux sélectionnés');
assert.match(html, /id="buyingSafety"/, 'La liste de vérification avant paiement doit exister');
assert.match(html, /data-safety-check="seller"/, 'Le contrôle identité vendeur doit exister');
assert.match(html, /data-safety-check="landed"/, 'Le contrôle du coût total rendu doit exister');
assert.match(html, /data-safety-check="payment"/, 'Le contrôle du paiement protégé doit exister');
assert.match(html, /mm_buying_safety/, 'Les vérifications doivent être conservées localement');
assert.match(html, /ne certifie pas l'identité du fournisseur/, 'Le produit ne doit pas prétendre certifier les fournisseurs');

assert.match(html, /function selectedSalesChannels\(\)/, 'Les réseaux actifs doivent être centralisés');
assert.match(html, /Choisis au moins un réseau de vente/, 'La recherche doit refuser un profil sans canal plutôt que chercher partout');
assert.match(html, /ensureChannelSelected\('ebay'\)/, 'Les recherches eBay doivent respecter les canaux choisis');
assert.match(html, /primaryChannel:sellerProfile\?\.platform/, 'Le canal principal doit être transmis à l’analyse IA');
assert.match(html, /id="profileWebsite"/, 'Le site personnel doit pouvoir être renseigné pour filtrer les recherches');
assert.match(html, /\['profileWebsite','website'\]/, 'L’adresse du site personnel doit être sauvegardée et restaurée');
assert.match(html, /Profil enregistré : /, 'La confirmation doit récapituler les réseaux actifs');
assert.match(sw, /margemaline-v113/, 'Le cache doit être versionné pour le profil multi-canaux');

assert.ok(html.slice(html.indexOf('<section id="profile"'), html.indexOf('<section id="plans"')).includes('Configurer mon profil vendeur'), 'Les réglages vendeur doivent être dans l’onglet Profil');
assert.doesNotMatch(html.slice(html.indexOf('<section id="study"'), html.indexOf('<section id="profile"')), /Réglages vendeur|Mes réseaux de distribution|profileFee/, 'L’étude ne doit plus contenir les réglages du profil vendeur');
assert.doesNotMatch(html, /<[^>]+id="autoProfileSummary"/, 'Le résumé encombrant des frais ne doit plus apparaître dans l’étude');
assert.ok(html.includes('<label class="field" style="display:none"><span>Frais du profil</span><input id="sfee"'), 'Les frais du profil doivent rester présents mais masqués dans l’étude');
assert.match(sw, /margemaline-v113/, 'Le cache doit être versionné après le déplacement du profil vendeur');

assert.match(html, /const navigationTab=tab==='account'\?'profile':tab==='research'\?'scanner':tab/, 'Les écrans secondaires doivent conserver leur onglet parent actif');
assert.match(html, /id="channelFeeSettings"/, 'Le profil doit afficher les commissions propres à chaque canal');
assert.match(html, /data-channel-fee/, 'Chaque canal sélectionné doit disposer de son taux de commission');
assert.match(html, /host\.querySelectorAll\('\[data-channel-fee\]'\)\.forEach\(input=>\{fees\[input\.dataset\.channelFee\]=input\.value;\}\)/, 'Changer les réseaux ne doit pas effacer les commissions non encore enregistrées');
assert.match(html, /profile\.channelFees/, 'Les commissions par canal doivent être conservées dans le profil');
assert.match(html, /id="channelProfitComparison"/, 'L’étude doit comparer le bénéfice selon chaque canal actif');
assert.match(html, /channelFee\+charges/, 'La comparaison doit appliquer les frais propres au canal et les charges communes');

assert.match(html, /function readWorkspaceDataStrict\(\)/, 'Les sauvegardes locales doivent refuser les données illisibles au lieu de les convertir en listes vides');
assert.match(html, /function exportRawBackup\(\)/, 'Une copie brute doit pouvoir être téléchargée si le stockage local est illisible');
assert.match(html, /if\(localReadError\)exportRawBackup\(\);else exportBackup\(\)/, 'La récupération cloud doit rester possible après sauvegarde brute des données locales corrompues');
assert.match(html, /function applyWorkspaceStorage\(data\)/, 'La restauration locale doit passer par un mécanisme commun');
assert.match(html, /Vérification après écriture impossible/, 'Chaque clé restaurée doit être relue après écriture');
assert.match(html, /retour arrière incomplet/, 'Un échec de rollback doit être signalé explicitement sans prétendre que les données sont intactes');
assert.match(html, /window\.applyWorkspaceStorage=applyWorkspaceStorage/, 'La restauration cloud doit utiliser le mécanisme local vérifié');
assert.match(html, /Donnée locale illisible : '\+label\+'\. Envoi cloud bloqué/, 'Une donnée locale corrompue doit bloquer l’envoi cloud');
assert.match(html, /const lowerCategories=\['products','studies','supplierOffers','buyingSafety'\]/, 'La synchronisation doit comparer aussi les contrôles avant achat');
assert.match(html, /profil vendeur manquant/, 'La synchronisation doit protéger le profil vendeur présent uniquement dans le cloud');
assert.match(html, /Récupère d’abord le cloud sur cet appareil/, 'Une copie locale incomplète ne doit pas écraser le cloud');

assert.match(cloudBackupMigration, /create table if not exists public\.user_workspace_backups/, 'La table d’historique cloud doit être versionnée dans Git');
assert.match(cloudBackupMigration, /enable row level security/i, 'L’historique cloud doit activer RLS');
assert.match(cloudBackupMigration, /auth\.uid\(\)/, 'L’historique cloud doit être isolé par propriétaire');
assert.match(cloudBackupMigration, /before update or delete/i, 'Une copie doit être créée avant remplacement ou suppression');
assert.match(cloudBackupMigration, /offset 20/i, 'L’historique cloud doit être limité aux 20 dernières versions');
assert.match(cloudBackupMigration, /security definer/i, 'Le déclencheur d’historique doit pouvoir écrire sans droit client direct');

assert.match(cloudHardeningMigration, /set search_path = ''/i, 'Le déclencheur SECURITY DEFINER doit utiliser un search_path vide');
assert.match(cloudHardeningMigration, /auth\.uid\(\)/, 'Le contrôle du propriétaire doit rester explicite après durcissement');
assert.match(cloudHardeningMigration, /public\.user_workspace_backups/, 'Les tables utilisées par le déclencheur doivent être qualifiées');


// Portail d'authentification obligatoire avant accès au tableau de bord.
assert.match(html, /id="authGate"/, 'Un écran de connexion doit être affiché avant l’application');
assert.match(html, /id="gateLogin"/, 'Le portail doit permettre la connexion');
assert.match(html, /id="gateSignup"/, 'Le portail doit permettre la création de compte');
assert.match(html, /id="gateReset"/, 'Le portail doit permettre la réinitialisation du mot de passe');
assert.match(html, /const canEnter=signed&&verified/, 'L’accès au tableau de bord doit exiger une session et une adresse e-mail confirmée');
assert.match(html, /el\('authGate'\)\.classList\.toggle\('hidden',canEnter\)/, 'Le portail doit rester visible sans compte confirmé');
assert.match(html, /if\(!email\|\|password\.length<8\)/, 'La création depuis le portail doit imposer 8 caractères minimum');
assert.match(html, /msg\.textContent='Compte créé avec ton profil\. Consulte ta boîte e-mail et confirme ton adresse/, 'La création de compte doit demander la confirmation e-mail avant accès');
assert.match(sw, /margemaline-v113/, 'Le cache PWA doit être renouvelé pour le portail de connexion');


// La session doit survivre à la fermeture de l'application et ne se fermer que sur action explicite.
assert.match(html, /persistSession:true/, 'La session Supabase doit être persistée localement');
assert.match(html, /autoRefreshToken:true/, 'Le renouvellement de session doit être activé');
assert.match(html, /cloud\.auth\.signOut\(\{scope:'local'\}\)/, 'La déconnexion locale ne doit être utilisée qu’après la suppression définitive du compte');
assert.match(html, /el\('cloudLogout'\)\.addEventListener\('click'/, 'La déconnexion doit rester disponible via le bouton explicite');
assert.match(sw, /margemaline-v113/, 'Le cache PWA doit être renouvelé après le correctif de session');


// Page d'inscription dédiée, avec confirmation du mot de passe.
assert.match(html, /id="authSignupPage"/, 'Une page dédiée de création de compte doit exister');
assert.match(html, /id="gateCreateAccount"/, 'La page inscription doit avoir un bouton de validation');
assert.match(html, /id="signupPasswordConfirm"/, 'La page inscription doit confirmer le mot de passe');
assert.match(html, /password!==confirm/, 'Les mots de passe doivent correspondre avant inscription');
assert.match(html, /id="gateBackToLogin"/, 'La page inscription doit permettre de revenir à la connexion');
assert.match(sw, /margemaline-v113/, 'Le cache PWA doit être renouvelé après la page inscription');


// Profil vendeur et objectifs recueillis dès l'inscription.
assert.match(html, /id="signupDisplayName"/, 'L’inscription demande un nom ou nom commercial');
assert.match(html, /id="signupExperience"/, 'L’inscription recueille l’expérience vendeur');
assert.match(html, /id="signupStatus"/, 'L’inscription recueille le statut vendeur');
assert.match(html, /data-signup-channel=/, 'L’inscription permet de choisir les canaux de vente');
assert.match(html, /id="signupMainGoal"/, 'L’inscription recueille l’objectif principal');
assert.match(html, /id="signupProfitGoal"/, 'L’inscription recueille le bénéfice mensuel visé');
assert.match(html, /id="signupBudget"/, 'L’inscription recueille le budget de départ');
assert.match(html, /onboarding_profile:onboarding/, 'Le profil initial est enregistré dans les métadonnées du compte');
assert.match(html, /mm_onboarding_profile/, 'Le profil initial est conservé localement');
assert.match(sw, /margemaline-v113/, 'Le cache PWA doit être renouvelé après le formulaire enrichi');

assert.match(html, /data-scanner-manual/, 'Un produit absent du catalogue doit pouvoir être étudié manuellement');
assert.match(html, /scanner-no-match/, 'Le message sans résultat doit être visible et explicite');
assert.match(html, /Continuer avec ce produit/, 'Le parcours manuel doit permettre de continuer sans fiche catalogue');

assert.match(html, /product-discovery/, 'La recherche par nom doit interroger le moteur web');
assert.match(html, /Recherche Web en cours/, 'La recherche web doit afficher un état de chargement explicite');
assert.match(html, /scanner-result-link/, 'Les résultats web doivent afficher leurs sources');

assert.match(html, /seller-copilot/, 'Le copilote IA doit être connecté à son service sécurisé');
assert.match(html, /aiCopilotPanel/, 'Le copilote IA doit être accessible depuis tous les écrans');
assert.match(html, /data-ai-prompt/, 'Le copilote doit proposer des raccourcis utiles');

assert.match(html, /id="rememberSession"/, 'Le formulaire de connexion doit proposer Rester connecté');
assert.match(html, /mm_remember_session/, 'Le choix de session doit être mémorisé sur cet appareil');
assert.match(html, /sessionStorage:localStorage/, 'Le choix Rester connecté doit contrôler la persistance locale ou temporaire');

assert.match(html, /createClient\('https:\/\/ikehndxyhrutkygomucb\.supabase\.co','sb_publishable_/, 'La connexion utilise une clé publishable active du projet Supabase');
assert.doesNotMatch(html, /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9/, 'La clé JWT historique rejetée ne doit plus être publiée');

assert.match(html, /id="deleteAccountButton"/, 'La suppression du compte doit être accessible dans l’espace sécurisé');
assert.ok(html.includes("cloud.functions.invoke('delete-account'"), 'La suppression doit être exécutée côté serveur');
assert.ok(html.includes('signInWithPassword({email:user.email,password})'), 'La suppression doit demander une nouvelle vérification du mot de passe');
