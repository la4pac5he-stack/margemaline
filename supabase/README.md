# MargeMaline — backend Supabase

Le projet Supabase MargeMaline est créé et actif en région `eu-west-3` (Paris). L'application utilise son URL et une clé publishable côté navigateur ; aucune clé `secret` ou `service_role` ne doit être publiée.

## Pourquoi Supabase
Supabase fournit l'authentification et une base PostgreSQL. Les règles Row Level Security (RLS) permettent de limiter chaque ligne au compte connecté. Documentation officielle :
- Auth : https://supabase.com/docs/guides/auth
- Sécurisation des données et RLS : https://supabase.com/docs/guides/database/secure-data
- Politiques RLS : https://supabase.com/docs/guides/database/postgres/row-level-security

## État du backend et migrations
Le backend est actif. Les migrations recensées sur le projet sont :
- `create_user_workspaces` : espace JSON privé par utilisateur, lié à `auth.users`, avec RLS et contrôle du propriétaire ;
- `create_server_managed_user_subscriptions` : état d'abonnement géré côté serveur ;
- `workspace_backup_history` : historique des anciennes versions de l'espace cloud.
- `harden_workspace_snapshot_search_path` : durcissement du déclencheur d'historique avec un search_path vide.

La table `user_workspace_backups` conserve automatiquement une copie avant chaque modification ou suppression de l'espace cloud. Le déclencheur ignore les mises à jour qui ne changent pas le document et conserve au maximum 20 versions par compte. L'historique est lisible uniquement par le compte propriétaire ; les écritures sont effectuées par le déclencheur privé, pas directement par le navigateur.
La fonction SECURITY DEFINER du déclencheur utilise désormais un search_path vide et qualifie explicitement les objets SQL, conformément aux recommandations de sécurité Supabase.

Les écrans d'inscription, de connexion, de réinitialisation de mot de passe, d'envoi cloud, de récupération cloud et d'historique sont présents dans l'application. La synchronisation reste volontaire : aucun remplacement silencieux n'est effectué. La migration d'historique a été appliquée sur le projet et son fichier SQL est conservé dans ce dépôt pour la reproductibilité.

## Vérifications restantes
1. Vérifier dans Supabase Auth les URL de redirection et le mode de confirmation d'adresse e-mail pour `https://la4pac5he-stack.github.io/margemaline/`.
2. Tester inscription, confirmation d'e-mail, connexion et réinitialisation avec un compte de test.
3. Effectuer un premier envoi cloud, vérifier l'historique créé lors du remplacement suivant, puis tester une récupération sur un second appareil.
4. Vérifier les Edge Functions IA et leurs secrets séparément avant d'annoncer l'analyse IA comme disponible.

## Sécurité et limites
- Les données cloud sont isolées par `user_id = auth.uid()` avec RLS.
- Ne jamais écraser silencieusement les données locales par une copie cloud plus ancienne ou plus complète.
- Le navigateur n'utilise qu'une clé publishable ; une clé secret/service-role contourne RLS et reste côté serveur uniquement.
- L'envoi cloud est bloqué si les données locales sont illisibles ou contiennent moins d'éléments que la copie cloud dans une collection suivie.
- Avant une récupération cloud, une sauvegarde JSON locale est téléchargée ; si le stockage local est illisible, une copie brute des clés est téléchargée à la place. La restauration vérifie les écritures et tente un retour arrière en cas d'échec.
- Les sauvegardes locales JSON restent disponibles même sans connexion.

## Reconnaissance photo par IA
La fonction photo doit passer par une fonction serveur authentifiée : le navigateur envoie l'image, le serveur vérifie le compte et applique des limites d'usage, puis appelle le fournisseur IA avec une clé stockée dans les secrets du serveur. Aucun appel IA payant ni aucune clé ne sont activés par cette migration.

## Recherche web des fournisseurs (Tavily)
La fonction Edge `product-research` utilise désormais Tavily Search, et non Google Custom Search (API fermée aux nouveaux clients).

Pour activer les recherches réelles :
1. Créer un compte Tavily et récupérer une clé API depuis le tableau de bord : https://app.tavily.com/home
2. Dans Supabase Dashboard > Edge Functions > Secrets, ajouter `TAVILY_API_KEY` avec cette clé.
3. Ne jamais placer cette clé dans GitHub, dans `index.html` ou dans le navigateur.
4. Tester une recherche avec un compte Premium de test et vérifier les résultats dans les cinq zones : France, Chine, États-Unis, Allemagne et Espagne.

Tavily propose une enveloppe gratuite de 1 000 crédits par mois sans carte bancaire. Les limites et tarifs peuvent évoluer ; vérifier le tableau de bord avant d'ouvrir l'accès aux utilisateurs. Tant que le secret n'est pas ajouté, la fonction répond explicitement `SEARCH_NOT_CONFIGURED` et ne prétend pas effectuer de recherche.
