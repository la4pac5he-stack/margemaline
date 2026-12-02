# Backend MargeMaline — préparation Supabase

Cette configuration prépare les comptes et la synchronisation cloud. **Elle ne crée pas de compte Supabase et n'active pas encore la connexion dans l'application.**

## Pourquoi Supabase
Supabase fournit l'authentification et une base PostgreSQL. Les règles Row Level Security (RLS) permettent de limiter chaque ligne au compte connecté. Documentation officielle :
- Auth : https://supabase.com/docs/guides/auth
- Sécurisation des données et RLS : https://supabase.com/docs/guides/database/secure-data
- Politiques RLS : https://supabase.com/docs/guides/database/postgres/row-level-security

## Étape préparée dans ce dépôt
La migration `supabase/migrations/202612020001_user_workspaces.sql` crée une table privée `user_workspaces` :
- une ligne par utilisateur authentifié ;
- les articles, études, comparaisons fournisseurs et profil vendeur dans un document JSON versionné ;
- accès SELECT/INSERT/UPDATE/DELETE accordé uniquement au rôle authentifié ;
- politiques RLS qui imposent `user_id = auth.uid()` ;
- aucune permission de lecture ou écriture pour les visiteurs anonymes ;
- suppression automatique de l'espace si le compte Auth est supprimé.

La structure reprend les collections locales existantes sans les effacer ni les migrer automatiquement. Les anciennes sauvegardes JSON restent une solution de secours.

## Activation nécessaire (pas encore réalisée)
1. Créer un projet Supabase et choisir une région proche des utilisateurs (par exemple Europe).
2. Exécuter la migration SQL dans le SQL Editor ou la déployer avec Supabase CLI.
3. Configurer l'URL du projet et sa clé publishable dans la configuration publique de l'application.
4. Garder toute clé secrète/service-role exclusivement côté serveur ; jamais dans `index.html`, GitHub Pages ou le navigateur.
5. Configurer les URL de redirection Auth pour `https://la4pac5he-stack.github.io/margemaline/` et choisir la confirmation d'adresse e-mail.
6. Connecter l'interface d'inscription/connexion, puis ajouter une synchronisation avec gestion des conflits et une procédure de récupération locale avant tout import cloud.

## Sécurité et limites
- Ne pas activer un écran de connexion obligatoire avant que l'inscription, la récupération de compte et la synchronisation soient testées de bout en bout.
- Ne jamais écraser silencieusement les données locales par une copie cloud plus ancienne.
- Avant la première synchronisation, proposer une sauvegarde et comparer les dates/version des données.
- La clé publishable est destinée au client et doit être utilisée avec RLS ; une clé secret/service-role contourne RLS et reste côté serveur uniquement.
- Aucune clé ni aucun identifiant de projet n'est enregistré dans ce dépôt.

## Reconnaissance photo par IA
La fonction photo doit passer par une fonction serveur authentifiée : le navigateur envoie l'image, le serveur vérifie le compte et applique des limites d'usage, puis appelle le fournisseur IA avec une clé stockée dans les secrets du serveur. Aucun appel IA payant ni aucune clé ne sont activés par cette migration.
