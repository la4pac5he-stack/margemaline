import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const edge = readFileSync(new URL('../supabase/functions/seller-copilot/index.ts', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../supabase/migrations/20261208175728_seller_copilot_daily_quota.sql', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

assert.match(edge, /auth\.getUser\(auth\.slice\(7\)\)/, 'Le copilote doit valider la session utilisateur');
assert.match(edge, /SUPABASE_SERVICE_ROLE_KEY/, 'Le contrôle du quota doit utiliser le service role côté serveur');
assert.match(edge, /user_subscriptions/, 'Le statut Premium doit être vérifié depuis la base');
assert.match(edge, /\["active","trialing"\]/, 'Seuls les abonnements actifs ou en essai sont Premium');
assert.match(edge, /const dailyLimit=isPremium\?100:5/, 'Le quota doit être de 5 messages gratuits ou 100 Premium par jour');
assert.match(edge, /consume_seller_copilot_quota/, 'Le quota doit être réservé atomiquement côté serveur');
assert.match(edge, /DAILY_QUOTA_REACHED/, 'Le dépassement du quota doit renvoyer un code explicite');
assert.match(edge, /const needsSearch=isPremium&&/, 'La recherche Web doit être réservée aux comptes Premium');
assert.match(edge, /remaining:quota\.remaining/, 'La réponse doit exposer le quota restant');
assert.match(migration, /enable row level security/i, 'La table de consommation doit avoir RLS activé');
assert.match(migration, /revoke all on table public\.seller_copilot_usage from public, anon, authenticated/i, 'Les clients ne doivent pas lire ni modifier le quota');
assert.match(migration, /security definer[\s\S]*set search_path = ''/i, 'La fonction de quota doit verrouiller son search_path');
assert.match(migration, /grant execute on function public\.consume_seller_copilot_quota\(uuid, integer\) to service_role/i, 'Seul le service role peut consommer le quota');
assert.match(html, /data\.usage\.remaining/, 'Le chat doit afficher les messages restants');
assert.match(sw, /margemaline-v113/, 'Le cache PWA doit être actualisé après l’interface de quota');

console.log('Contrat copilote IA : OK — identité, abonnement, quotas atomiques, accès, recherche Premium et affichage vérifiés.');
