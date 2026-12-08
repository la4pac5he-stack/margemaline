import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const research = readFileSync(new URL('../supabase/functions/product-research/index.ts', import.meta.url), 'utf8');
const discovery = readFileSync(new URL('../supabase/functions/product-discovery/index.ts', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

assert.match(research, /auth\.getUser\(token\)/, 'La recherche approfondie doit vérifier le JWT utilisateur');
assert.match(research, /user_subscriptions/, 'La recherche approfondie doit contrôler l’abonnement côté serveur');
assert.match(research, /PREMIUM_REQUIRED/, 'Un compte sans abonnement actif doit recevoir un refus explicite');
assert.match(research, /TAVILY_API_KEY/, 'La recherche web doit utiliser une clé serveur');
assert.match(research, /OPENAI_API_KEY/, 'L’analyse IA doit utiliser une clé serveur');
assert.match(research, /aiStatus\s*=\s*"completed"/, 'La fonction doit signaler une analyse IA réussie');
assert.match(research, /=\s*"not_configured"/, 'La fonction doit distinguer une clé IA absente');
assert.match(research, /aiStatus\s*=\s*"unavailable"/, 'La fonction doit distinguer une panne IA');
assert.match(research, /France.*Chine.*États-Unis.*Allemagne.*Espagne/s, 'La recherche approfondie doit couvrir les cinq pays');
assert.match(research, /AbortSignal\.timeout/, 'Les appels externes doivent avoir un délai maximal');
assert.match(research, /supplierShortlist/, 'La réponse IA doit structurer les pistes fournisseurs');
assert.ok(research.includes(String.raw`replace(/[\r\n\t]/g`), 'Les caractères de contrôle doivent être normalisés correctement');
assert.ok(research.includes(String.raw`].join("\n")`), 'Le rapport IA doit utiliser de vrais retours à la ligne');
assert.match(research, /N'invente jamais de prix/, 'Le modèle doit être explicitement empêché d’inventer des prix');

assert.match(discovery, /France.*Chine.*États-Unis.*Allemagne.*Espagne/s, 'La découverte doit couvrir les cinq pays');
assert.match(discovery, /type: "marketplace"/, 'La recherche doit distinguer les marketplaces');
assert.match(discovery, /type: "supplier"/, 'La recherche doit distinguer les fournisseurs');
assert.match(discovery, /priceSummary/, 'La découverte doit retourner un résumé des prix repérés');
assert.match(discovery, /OPENAI_API_KEY/, 'La découverte doit proposer une analyse IA lorsque configurée');
assert.match(html, /aiStatus==='completed'/, 'L’interface doit afficher le statut de l’analyse IA');
assert.match(html, /extrêmes non comparés/, 'L’interface ne doit pas classer des variantes non confirmées');
assert.match(html, /cloud\.functions\.invoke\('product-discovery'/, 'Le scanner doit appeler le service de découverte');
assert.match(html, /cloud\.functions\.invoke\('product-research'/, 'L’étude approfondie doit appeler le service Premium');
assert.match(html, /Recherche sur le Web : produits, références, boutiques et fournisseurs/, 'Le scanner ne doit pas présenter une recherche Web comme une analyse IA garantie');
assert.match(html, /brand:'',/, 'Le nom de la marketplace ne doit pas être ajouté comme marque du produit');

console.log('Contrat recherche/IA : OK — sécurité, 5 pays, statuts IA et cohérence interface vérifiés.');
