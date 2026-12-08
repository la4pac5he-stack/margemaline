# MargeMaline — état du projet

Dernière mise à jour : 8 décembre 2026 — quotas Copilote IA sécurisés et APK debug #24 généré
Version du code : **V113** (cache PWA)
Branche : `main`
Application : https://la4pac5he-stack.github.io/margemaline/
Dépôt : https://github.com/la4pac5he-stack/margemaline

## État vérifié du projet
- Le dépôt contient une application PWA avec calcul de marge, études produits, articles, stocks, ventes, comparaisons fournisseurs et profil vendeur.
- Le code de l'application configure Supabase Auth et la synchronisation cloud avec une clé publishable. Le projet Supabase `ikehndxyhrutkygomucb` est actif en région `eu-west-3`.
- Les écrans de création de compte, connexion, réinitialisation de mot de passe, sauvegarde cloud, récupération cloud et historique des sauvegardes sont présents.
- Les Edge Functions `product-research`, `create-checkout-session` et `stripe-webhook` sont actives dans Supabase. Leur présence ne prouve pas à elle seule que tous les parcours IA et paiement sont testés de bout en bout.
- Les sauvegardes locales et cloud sont protégées contre les remplacements silencieux ; l'historique cloud conserve au plus 20 versions par compte.
- Les workflows GitHub Actions smoke checks et qualité ont réussi sur le commit `1c79c9813a15cc6752fc560847f0b23aab61f64b`.
- L'audit Supabase ne remonte plus d'alerte sur le search_path du déclencheur d'historique. Un avertissement reste ouvert : la protection HaveIBeenPwned contre les mots de passe compromis est indisponible sur le forfait actuel (Pro requis). Ne pas tenter de l'activer sans changement de forfait.
- Contrôle visuel Auth du 3 décembre : le tableau de bord a confirmé « Successfully updated settings » ; l'inscription e-mail est activée et le commutateur « Confirm email » apparaît activé sur la capture fournie. Le minimum de mot de passe a été réglé à 8 caractères selon la manipulation demandée. La confirmation réelle d'un nouvel utilisateur par e-mail reste à tester.
- Le test réel sur téléphone Android, le parcours complet d'inscription/synchronisation sur deux appareils et les paiements Stripe en mode test restent à effectuer.

## Priorités de validation
1. Effectuer un test réel de création de compte : recevoir le courriel de confirmation, ouvrir le lien et vérifier que la session fonctionne sur l'application publiée.
2. Tester connexion et réinitialisation du mot de passe avec un compte de test.
3. Tester un envoi cloud, une nouvelle version d'historique et une récupération sur un second appareil.
4. Tester l'APK sur un vrai téléphone Android : connexion, caméra/scan, navigation, clavier, mode hors ligne et liens de retour.
5. Corriger et tester les retours e-mail de confirmation et de réinitialisation de mot de passe dans le wrapper Android.
6. Mettre en place une suppression de compte réellement exécutée côté serveur, depuis l'application et depuis une page web publique.
7. Tester les fonctions IA avec un compte Premium authentifié et vérifier la disponibilité réelle des secrets Tavily/OpenAI côté serveur.
8. Tester le paiement Stripe en mode test avant toute activation commerciale.
9. Préparer une version Android release signée et un AAB, puis effectuer le test interne Google Play.
10. Maintenir les sauvegardes locales et la compatibilité des anciens fichiers JSON.
11. Conserver un minimum de 8 caractères ; la protection HaveIBeenPwned reste une limitation du forfait et n'est pas activable actuellement.

## Règles impératives
- Toujours relire les fichiers et leurs SHA avant modification.
- Préserver toutes les données locales et la compatibilité des anciennes sauvegardes.
- Ne jamais exposer de clé Supabase secrète/service-role dans le navigateur ou GitHub.
- Ne jamais écraser silencieusement une copie locale ou cloud plus complète.
- Après chaque modification de `index.html`, incrémenter le cache PWA dans `sw.js`.
- Distinguer les tests statiques/CI des tests réels sur Android et des tests de bout en bout.
- Ne jamais présenter les estimations de marge ou de bénéfice comme des garanties de revenus.

## Fonctionnalités présentes
- Tableau de bord avec chiffre d'affaires, bénéfice estimé, ventes du mois, meilleur produit et alertes de stock.
- Calculateur de marge et étude de rentabilité : achat, livraison, commissions, charges, emballage, prix concurrent, bénéfice, marge, ROI, seuil de rentabilité et prix cible.
- Vérification manuelle du marché : ventes comparables conclues, annonces concurrentes actives et vendeur/article vérifié.
- Raccourcis de recherche externe : marchés français, fournisseurs chinois (AliExpress, 1688, Alibaba), annonces eBay et ventes terminées eBay. Les recherches ne récupèrent pas automatiquement les prix.
- Comparateur manuel de 3 fournisseurs : prix article, livraison, autres frais, coût total rendu et bénéfice estimé.
- Enregistrement et suppression des comparaisons de fournisseurs.
- Études produits sauvegardées : recherche, tri, filtres, reprise, duplication, suppression et export CSV.
- Gestion des articles, stocks, ventes, annulation de la dernière vente, réapprovisionnement, modification et suppression.
- Export CSV des articles et études.
- Sauvegarde/restauration JSON.
- Interface mobile/PWA installable.

## Stockage local — important
Données stockées dans le navigateur de l'utilisateur, pas dans un cloud :
- `mm_products` : articles, stock et historique des ventes.
- `mm_studies` : études de produits.
- `mm_supplier_offers` : comparaisons de fournisseurs sauvegardées.

La sauvegarde JSON exporte désormais les trois collections. La restauration accepte aussi les anciennes sauvegardes qui ne contiennent pas encore `supplierOffers`.

**Ne jamais effacer les données du navigateur ni remplacer ces clés sans migration.** Le développeur ne peut pas lire les données personnelles enregistrées dans le navigateur de l'utilisateur depuis GitHub.

## Règles de travail pour la suite
1. Toujours récupérer la version actuelle des fichiers GitHub avant de les modifier.
2. Préserver toutes les données et la compatibilité des anciennes sauvegardes.
3. Faire des améliorations petites, simples et utiles ; l'utilisateur préfère une application facile à utiliser.
4. Après chaque changement de `index.html`, incrémenter la version du cache dans `sw.js` (actuellement V108).
5. Publier sur `main`, puis relire les fichiers depuis GitHub pour vérifier le commit et les points modifiés.
6. Ne pas prétendre avoir testé l'application sur un vrai téléphone ou dans un navigateur si ce test n'a pas été effectué.
7. Ne pas présenter les calculs comme des garanties de ventes ou de bénéfices. Les prix de marché ne sont pas encore récupérés automatiquement.
8. Garder les textes et boutons en français, avec une expérience mobile claire.

## Dernière amélioration
V36 : les comparaisons de fournisseurs sont enregistrées localement, listées avec produit/date/prix, supprimables et incluses dans les sauvegardes JSON.


## Fiabilisation ajoutée après V36
- Service worker V37 : le nettoyage de cache ne supprime plus que les caches dont le nom commence par `margemaline-`, afin de ne pas toucher les caches d'autres applications sur la même origine.
- Service worker V37 : navigation réseau en priorité avec repli hors ligne vers la page mise en cache ; ressources locales servies depuis le cache quand disponibles.
- Ajout de `tests/smoke.mjs` : contrôle de syntaxe du JavaScript intégré, présence des commandes principales, sauvegarde/restauration des trois collections, et paramètres PWA.
- Ajout de `.github/workflows/quality.yml` : exécute les contrôles automatiquement à chaque push ou pull request sur `main`.
- Ces contrôles statiques ne remplacent pas un test réel sur Android ni un test complet des interactions.

## À faire pour viser une version prête à l'usage
- Vérifier le résultat du workflow GitHub Actions et corriger toute erreur.
- Tester l'installation PWA, le mode hors connexion, les mises à jour de cache et la restauration de sauvegarde sur Android.
- Vérifier les flux complets : créer/éditer/vendre/annuler/réapprovisionner un article ; créer/reprendre/dupliquer/supprimer une étude ; enregistrer/supprimer une comparaison fournisseur ; exporter/importer une sauvegarde.
- Tester les calculs avec cas limites (frais à 100 %, prix nuls, valeurs décimales, anciennes sauvegardes).
- Étudier une synchronisation cloud sécurisée uniquement si un vrai compte et une infrastructure serveur sont ajoutés ; ne pas prétendre que les données locales sont synchronisées.



## V38 — garde-fous sur les frais
- Le calcul de marge et la comparaison de fournisseurs empêchent désormais un taux de reversement négatif lorsque commission + charges dépassent 100 %.
- L'étude affiche un avertissement explicite lorsque ces frais absorbent 100 % ou plus du prix de vente.
- Le test automatique vérifie les trois calculs concernés et la présence de l'avertissement.
- Service worker V38 pour actualiser les fichiers installés.


## V39 — filtres de validation du marché
- Ajout de trois filtres dans les études enregistrées : signaux encourageants, à approfondir et pas assez de preuves.
- Les filtres réutilisent les observations déjà saisies (ventes comparables, annonces actives, vérification du vendeur/article) et ne modifient aucune étude existante.
- Tests statiques renforcés pour vérifier la présence des trois filtres.
- Service worker V39 pour actualiser les installations PWA.


## V40 — alertes de risque avant achat
- Si aucune vente comparable conclue n'est renseignée, l'étude conseille de ne pas commander en volume et de commencer au maximum par un test de 1 ou 2 unités.
- Si plus de 20 annonces similaires sont actives mais moins de 5 ventes conclues observées, l'application signale le risque de revente difficile.
- Si le vendeur/article n'est pas encore vérifié, l'application rappelle les vérifications prioritaires.
- Ajout d'un rappel sur les frais d'importation/douane éventuels, retours, défauts, sécurité et invendus.
- Aucun champ ni aucune donnée existante n'est supprimé ou migré.
- Tests statiques renforcés ; cache PWA V40.


## V41 — bénéfice des ventes plus précis
- Lors de l'enregistrement d'une vente, saisie facultative des frais réellement payés (commission, livraison à charge, emballage, etc.), avec 0 € proposé par défaut.
- Le bénéfice estimé de la vente déduit désormais ces frais en plus du coût d'achat.
- L'historique conserve les frais par vente ; l'annulation de la dernière vente continue de rétablir les totaux à partir de son bénéfice enregistré.
- L'export CSV des ventes contient désormais les frais réels et le bénéfice net estimé.
- Les anciennes ventes sans champ de frais restent compatibles et sont considérées à 0 € de frais supplémentaires.
- Service worker V41 pour actualiser les installations PWA.


## V42 — protection contre les annulations accidentelles
- Une confirmation est maintenant demandée avant d'annuler la dernière vente d'un article.
- Le message précise que le stock et les totaux seront rétablis.
- Aucun changement au calcul ou à l'historique des ventes ; aucune donnée existante n'est modifiée.
- Test statique ajouté pour vérifier la présence de cette confirmation.
- Service worker V42 pour actualiser les installations PWA.


## V43 — recherche articles plus fiable
- La recherche par nom est désormais appliquée directement à la liste filtrée et triée.
- Le texte recherché reste actif quand l'utilisateur change le tri ou le filtre de stock.
- La liste se met à jour immédiatement pendant la saisie.
- Aucun champ ni aucune donnée existante n'est modifié.
- Test statique ajouté pour vérifier la recherche combinée aux filtres.
- Service worker V43 pour actualiser les installations PWA.


## V44 — dernières ventes sur le tableau de bord
- Ajout d'un aperçu des cinq ventes les plus récentes sur l'accueil.
- Chaque ligne indique l'article, la date, le prix encaissé, les frais réels et le bénéfice estimé.
- L'aperçu utilise l'historique déjà enregistré ; aucune donnée existante n'est modifiée.
- Les ventes anciennes sans frais supplémentaires restent affichées avec 0 € de frais.
- Tests statiques ajoutés pour vérifier la présence et la limite de l'aperçu.
- Service worker V44 pour actualiser les installations PWA.


## V45 — accès rapide au stock à surveiller
- Ajout d'un bouton sur l'accueil pour ouvrir directement la liste des articles à surveiller.
- La liste s'ouvre triée du stock le plus faible au plus élevé, ruptures comprises.
- Le raccourci réinitialise la recherche et le filtre précédent pour ne pas masquer des articles.
- Aucun stock ni historique n'est modifié.
- Tests statiques ajoutés pour vérifier le raccourci et son tri.
- Service worker V45 pour actualiser les installations PWA.


## V46 — valeur du stock restant
- Le tableau de bord affiche désormais la valeur d'achat du stock encore disponible.
- Calcul : coût d'achat unitaire × quantité restante, additionné pour tous les articles.
- Il s'agit d'une estimation du coût immobilisé dans le stock, pas d'une valeur de revente ni d'un bénéfice.
- Aucune donnée existante n'est modifiée.
- Test statique ajouté pour contrôler le calcul.
- Service worker V46.


## Inspirations internationales et V47
- États-Unis : les outils de sourcing comme SellerAmp mettent en avant le profit, le ROI, le seuil de rentabilité, les frais et le coût d'achat maximal.
- Chine : 1688 met l'accent sur la recherche intelligente, la comparaison des fournisseurs et l'analyse des avis.
- Russie : les outils autour de Wildberries et Ozon suivent ventes, prix, stocks et concurrence sur une période.
- Iran : les outils vendeurs Digikala/Seller360 mettent en avant le pilotage des prix, des stocks, des commandes et des performances.
- V47 reprend une idée simple des outils de sourcing américains : afficher le coût maximum achat + livraison fournisseur à ne pas dépasser pour viser 20 % de marge nette.
- Le calcul intègre les frais et charges saisis, la livraison à la revente et les autres frais. Il affiche « Objectif impossible » si la cible n'est pas atteignable.
- Aucun historique ni donnée existante modifié. Test statique ajouté ; cache PWA V47.


## V48 — vitesse de vente et couverture du stock
- Inspiré des tableaux de bord vendeurs de marketplaces : chaque article affiche le nombre de ventes enregistrées sur les 30 derniers jours.
- Si des ventes récentes existent, estime combien de jours le stock actuel pourrait durer au rythme moyen observé.
- Si aucune vente n'a été enregistrée sur cette période, l'application indique qu'il manque de l'historique au lieu d'inventer une prévision.
- Calcul basé uniquement sur les ventes réellement saisies dans MargeMaline ; ce n'est pas une prévision garantie.
- Aucune donnée ni historique modifié. Tests statiques ajoutés ; cache PWA V48.


## V49 — simulateur de lot et récupération de mise
- Ajout d'un simulateur dans l'étude produit : quantité envisagée, argent à avancer pour acheter le lot, nombre d'unités à vendre pour récupérer la mise et résultat si tout le lot est vendu.
- Comparaison du solde de trésorerie après 25 %, 50 %, 75 % et 100 % de ventes, après déduction de la mise initiale et des frais par vente.
- Les invendus restent considérés comme du stock : l'argent engagé n'est pas présenté comme récupéré tant que les ventes ne sont pas réalisées.
- Le simulateur réutilise les coûts et frais déjà saisis, sans modifier ni ajouter de données personnelles ou d'historique.
- Tests statiques ajoutés ; cache PWA V49.


## V50 — analyse express par lien et profil vendeur
- Ajout d'une zone d'analyse express qui accepte un lien produit, reconnaît les plateformes courantes et extrait le nom ou le prix uniquement lorsque ces informations sont présentes dans l'adresse.
- Ajout d'un profil vendeur local : plateforme, frais, charges, livraison à la revente et autres frais. Ces réglages peuvent être réutilisés automatiquement dans les études.
- Affichage des statistiques personnelles calculées à partir des ventes réellement enregistrées : nombre de ventes, prix moyen, bénéfice moyen et marge moyenne.
- Le lien externe n'est pas présenté comme une extraction garantie : les marketplaces bloquent souvent la lecture automatique de leurs pages depuis une application web. Le prix absent de l'adresse doit être confirmé sur la page du vendeur.
- Les données du profil sont stockées dans une nouvelle clé locale ; les anciennes données et sauvegardes restent intactes.
- Tests statiques ajoutés ; cache PWA V50.

- Correctif V51 : le profil vendeur est désormais inclus dans les sauvegardes JSON et restauré avec les autres données. Les anciennes sauvegardes sans profil restent acceptées ; le profil existant est protégé en cas d'échec de restauration.
- Cache PWA V51.


## V52 — premier scanner multi-catalogues
- Ajout d'un accès caméra sur appareil compatible avec BarcodeDetector, en privilégiant la caméra arrière ; arrêt du flux après détection, à la fermeture de l'onglet ou lorsque l'application passe en arrière-plan.
- Ajout d'une saisie manuelle du code comme solution de repli.
- Recherche parallèle dans Open Food Facts, Open Products Facts, Open Beauty Facts et Open Pet Food Facts ; affichage des fiches disponibles et proposition du nom dans l'étude.
- Le profil vendeur est réappliqué aux frais de l'étude ; aucun prix de vente ou prix d'achat n'est inventé à partir d'une fiche catalogue.
- Les catalogues sont collaboratifs et incomplets ; les résultats doivent être confirmés. La reconnaissance visuelle par photo et les comptes cloud nécessitent encore un service sécurisé dédié et ne sont pas annoncés comme actifs dans cette version.
- Aucune donnée existante n'est modifiée ; cache PWA V52.


## V53 — refonte de navigation mobile
- Nouvelle navigation compacte en cinq espaces : accueil, articles, scanner central, études et profil.
- Mise en avant du scanner dès l'accueil et création d'un écran dédié avec présentation plus immersive.
- Déplacement du scanner existant vers son écran dédié ; le lien produit reste disponible dans l'étude.
- Ajout d'un espace profil regroupant les réglages vendeur, sauvegardes et accès aux autres outils.
- Les fonctionnalités calcul, annonces et radar restent accessibles depuis le profil ; les données existantes ne sont pas modifiées.
- Les comptes obligatoires et la synchronisation cloud ne sont pas encore activés : ils nécessitent la configuration d'un backend d'authentification et de stockage sécurisé.
- Cache PWA V53.


## V54 — identité visuelle et travail de marque
- Suppression du bandeau textuel « margemmaline » et du badge « 100 % gratuit ».
- Nouvel en-tête sombre premium avec symbole graphique, accroche courte et accès direct au profil.
- Nouvelle icône PWA cohérente avec l'interface scanner-first.
- Métadonnées de l'application actualisées sans figer un nouveau nom commercial avant vérification de disponibilité et de marque.
- Aucun stockage utilisateur ni fonctionnalité métier modifié ; cache V54.


## Identité de marque — vérification du 2 décembre 2026
- SwipeSnap : écarté, nom déjà utilisé pour des applications de nettoyage de photos.
- SwipeMonnaie : non retenu, trop descriptif et limité au français.
- Swipora / Swiply : écartés, usages existants dans les applications et services.
- Velmio : écarté, marque enregistrée dans le logiciel et les applications mobiles (notamment santé).
- Nexora : écarté par prudence, demande de marque active repérée dans les logiciels SaaS.
- Velyra : écarté par prudence, société active dans le commerce en ligne et application existante.
- Revora : écarté, marque de l'Union européenne enregistrée et demande logicielle américaine.
- Zenvora : écarté, marques enregistrées pour logiciels/IA au Royaume-Uni et dans l'Union européenne.
- Kivora : écarté, application existante et demande de marque en cours.
- Sellora : écarté, marketplace existante et dépôts de marque liés au commerce en ligne.
- Mavero : écarté, plateforme de services et demande de marque repérées.
- Aucun nom définitif choisi. L'interface reste volontairement neutre, sans modifier les identifiants internes de sauvegarde afin de préserver la compatibilité des données existantes.
- La recherche web préliminaire ne remplace pas une recherche d'antériorité exhaustive INPI/EUIPO/TMview ni un avis juridique.


## Évolutions scanner — 2 décembre 2026
- Correction de la normalisation et validation du code-barres (8 à 14 chiffres).
- Ajout d'une recherche produit par nom/marque dans quatre catalogues ouverts : Open Food Facts, Open Products Facts, Open Beauty Facts et Open Pet Food Facts.
- Les résultats sont dédoublonnés et présentés sous forme de fiches sélectionnables ; aucune fiche n'est imposée automatiquement.
- La sélection alimente le nom du produit dans l'étude et applique le profil vendeur enregistré.
- Les recherches sont limitées dans le temps (9 secondes par source) et restent utilisables même si une ou plusieurs bases ne répondent pas.
- La reconnaissance visuelle par IA n'est pas activée : elle nécessite un service IA sécurisé et sa configuration. Le scanner ne prétend pas identifier une photo.
- Cache PWA mis à jour en V55. Tests statiques/CI à confirmer après commit ; test caméra réel Android non effectué.


## V55 — fiabilisation du scanner
- Correction effective des expressions régulières de normalisation : les codes-barres éliminent les caractères non numériques et acceptent correctement 8 à 14 chiffres ; la déduplication normalise les espaces.
- Renforcement des contrôles automatiques pour détecter une régression de ces expressions régulières, vérifier la recherche par Entrée et les fiches de résultats sélectionnables.
- Conservation des recherches par code et par nom dans les quatre catalogues, de la caméra compatible et de l'application du profil vendeur après sélection.
- Cache PWA : margemaline-v55.
- Les contrôles automatisés ne remplacent pas un essai sur téléphone : la caméra et les réponses réelles des catalogues doivent encore être vérifiées sur Android.


## V56 — correction finale du contrôle EAN
- Correction d'un second échappement excessif dans la validation du code-barres : la vérification accepte désormais les chiffres réels (8 à 14), et non la séquence littérale « \d ».
- Ajustement du test automatisé de la touche Entrée pour correspondre au gestionnaire d'événement réel.
- Cache PWA : margemaline-v56.


## V57 — étude produit avec préremplissage du profil
- Les commissions, charges, livraison vendeur et emballage sont automatiquement repris du profil vendeur au chargement et à chaque ouverture d'une étude.
- Le profil vendeur est replié dans l'étude pour éviter de répéter les réglages ; il reste modifiable et sauvegardé localement.
- Les valeurs fictives initiales du coût fournisseur, de la livraison d'achat et du prix de revente ont été retirées : aucun prix inventé ne vient fausser le calcul.
- Lorsqu'une fiche catalogue est choisie, le nom, la marque et les informations catalogue (catégorie/quantité) sont injectés dans l'étude. Si le prix de vente est vide, la moyenne issue des ventes personnelles enregistrées peut être proposée comme repère.
- Les prix fournisseur, prix de marché et commissions réelles par transaction ne sont pas fournis de façon fiable par les catalogues produits ouverts ni par les liens de marketplaces bloqués contre l'extraction. Ils restent à confirmer ; aucun tarif n'est inventé.
- Une IA générative réelle nécessitera un service sécurisé et une clé côté serveur ; aucune clé secrète n'est exposée dans l'application web.
- Cache PWA : margemaline-v57.


## Préparation du backend cloud — 2 décembre 2026
- Choix technique préparé : Supabase Auth + PostgreSQL avec Row Level Security.
- Ajout de `supabase/migrations/202612020001_user_workspaces.sql` : espace JSON versionné par compte, référence à `auth.users`, RLS activée, droits anon révoqués, opérations réservées au rôle authenticated et politiques vérifiant `auth.uid()`.
- Ajout de `supabase/README.md` : étapes de création/configuration du projet, règles de protection des clés et précautions contre l'écrasement des données locales.
- Tests statiques ajoutés pour vérifier les éléments de sécurité de la migration.
- La migration est préparée dans GitHub mais **n'a pas été exécutée** : aucun projet Supabase ni identifiant de projet n'est connecté. L'inscription, la connexion, la synchronisation et l'analyse photo IA ne sont donc pas encore actives.
- Aucune donnée locale de l'application n'a été modifiée. La version applicative reste V57 ; aucun changement de `index.html` ni de cache PWA.
- Sources techniques officielles : https://supabase.com/docs/guides/auth et https://supabase.com/docs/guides/database/postgres/row-level-security


## Préparation des comptes et de la synchronisation — 2 décembre 2026
- Ajout de la migration Supabase `supabase/migrations/202612020001_user_workspaces.sql` : espace JSON versionné par utilisateur, lié à `auth.users`, avec RLS activée et politiques SELECT/INSERT/UPDATE/DELETE limitées au propriétaire via `auth.uid()`.
- Ajout de `supabase/README.md` avec les étapes d'activation, les précautions de sauvegarde et l'interdiction d'exposer une clé service-role dans le navigateur.
- Les tests CI de la branche `main` sont réussis sur le commit `134b6dee29d5462467966027cde880d9c80bece6` ; le déploiement GitHub Pages du même commit est réussi.
- Cette migration est une préparation uniquement : aucun projet Supabase, identifiant public, compte, écran de connexion ou synchronisation active n'est configuré. Les données restent exclusivement locales jusqu'à activation et tests complets du backend.
- La migration SQL n'a pas été exécutée sur une base distante. Les contrôles CI vérifient le contenu statique du SQL et ne constituent pas un audit de sécurité ni un test d'intégration Supabase.


## V79 — cohérence de la navigation secondaire (2 décembre 2026)
- Correction de l'état actif de la navigation : l'écran « Compte et synchronisation » garde désormais « Profil » sélectionné ; l'écran de recherche IA garde « Scanner » sélectionné.
- Les panneaux secondaires restent accessibles sans ajouter d'onglet supplémentaire ni modifier les données locales.
- Cache PWA incrémenté de V78 à V79 pour forcer la mise à jour des installations.
- Test statique ajouté pour empêcher le retour de la désynchronisation entre panneau affiché et onglet actif.
- Le statut historique de ce fichier mentionne encore V57 dans ses premières lignes ; le code applicatif lu sur `main` était en V78 avant cette correction. Les informations de déploiement doivent être confirmées après le workflow.


## V80 — protection des sauvegardes locales et cloud (2 décembre 2026)
- Les sauvegardes locales refusent désormais de transformer silencieusement une donnée JSON illisible ou au mauvais format en liste vide.
- Une restauration locale ou cloud passe par un mécanisme commun : validation, écriture des cinq espaces de données, relecture de chaque clé et tentative de retour arrière en cas d'erreur. Si le retour arrière lui-même échoue, l'application l'indique explicitement et demande de conserver le fichier de secours.
- La récupération cloud actualise les écrans après restauration sans imposer de rechargement manuel.
- L'envoi vers le cloud est bloqué si une collection locale contient moins d'éléments que la copie cloud ou si le profil vendeur cloud est absent localement ; l'utilisateur doit d'abord récupérer la copie cloud.
- La lecture locale invalide bloque également l'envoi cloud : aucune liste vide de substitution ne peut écraser une sauvegarde valide.
- La migration 20261202204546_workspace_backup_history.sql, déjà appliquée sur le projet Supabase actif, est maintenant suivie dans Git. Le déclencheur conserve les 20 dernières versions avant UPDATE/DELETE ; RLS limite la lecture à l'utilisateur propriétaire.
- Vérification directe du projet Supabase : statut ACTIVE_HEALTHY, région eu-west-3, table user_workspace_backups présente et RLS activée. L'historique était vide lors du contrôle (aucun remplacement cloud antérieur à cet instant).
- Cache PWA mis à jour en V80. Les deux workflows GitHub Actions (smoke checks et vérifications qualité) ont réussi sur le commit bfb771c688b29a575808b0261361b0f489fd418b. Le test Android réel et le déploiement Pages restent à confirmer.
- Audit Supabase : aucune alerte critique ; un avertissement reste ouvert car la protection des mots de passe compromis est désactivée dans Auth. À activer dans le tableau de bord Supabase > Authentication > Security and Protection.


## V81 — durcissement du déclencheur d'historique cloud (2 décembre 2026)
- Le déclencheur privé SECURITY DEFINER qui archive les espaces cloud utilise maintenant un search_path vide ; toutes les tables et fonctions utilisées sont qualifiées explicitement.
- Migration appliquée sur Supabase : 20261202212655_harden_workspace_snapshot_search_path. La définition live a été relue et confirme search_path vide.
- Les droits de user_workspace_backups ont été vérifiés : anon ne peut pas lire ; authenticated peut lire uniquement selon RLS propriétaire et ne peut pas insérer, modifier ni supprimer directement. Les écritures restent réservées au déclencheur.
- L'audit Supabase ne signale plus d'alerte sur le search_path. L'avertissement restant concerne la protection des mots de passe compromis désactivée dans Auth.


## V82 — simplification de l'écran Compte (2 décembre 2026)
- Lorsque l'utilisateur est connecté, les champs e-mail et mot de passe sont masqués ; l'adresse du compte reste visible dans l'indicateur de session.
- Le mot de passe est vidé après une connexion ou une inscription réussie afin de ne pas le laisser affiché dans le formulaire.
- Cache PWA mis à jour en V81. Les tests de non-régression couvrent cette règle d'affichage.


## V83 — récupération cloud après corruption locale (2 décembre 2026)
- Si une donnée locale est illisible, l'application peut maintenant télécharger une copie brute des cinq clés de stockage avant une récupération cloud ; elle n'abandonne plus la récupération uniquement parce que la copie locale est corrompue.
- L'envoi vers le cloud reste bloqué si les données locales ne sont pas valides. La copie brute est une archive de secours ; elle n'est pas utilisée comme donnée cloud.
- Cache PWA mis à jour en V82. Les workflows smoke checks et vérifications qualité ont réussi sur le commit b8f936b5e1a8208e9b94b3b2520f4ea1be6bf04b.


## V107 — état réel et campagne QA (8 décembre 2026)
- La branche `main` contient le service worker `margemaline-v107`.
- Les workflows GitHub Actions « MargeMaline smoke checks » et « Vérifications MargeMaline » ont réussi sur le commit `10a902ec3b086e49ab82af943d3f7b08010ed106`.
- Le workflow qualité exécute désormais `tests/smoke.mjs` et `tests/virtual-testers.mjs`.
- Le script `tests/virtual-testers.mjs` vérifie 20 parcours/personas par assertions structurelles (compte, profil, scanner, études, frais, fournisseurs, marchés, IA, stocks, ventes, sauvegardes et synchronisation), ainsi que les liens confidentialité/suppression de compte.
- **Limite importante :** ces 20 scénarios sont des contrôles automatisés de présence/structure, pas 20 personnes réelles, pas des tests interactifs complets et pas une campagne de 15 jours. Aucun testeur Google Play ni appareil Android réel n'est confirmé par ces résultats.
- Les pages de confidentialité et de demande de suppression de compte sont présentes sous `site/` et reliées depuis l'application et le site vitrine.
- Le test de récupération cloud après corruption locale (V83) reste une protection importante : conserver les garde-fous contre l'écrasement et ne jamais vider le stockage navigateur.
- Prochaine priorité : tests interactifs réels sur Android et parcours Auth/cloud sur deux appareils ; ensuite tests Stripe en mode test, puis préparation de la publication Play Store.


## Audit scanner, recherche internationale et IA — 8 décembre 2026
- Comparaison directe des sources GitHub et des fonctions Edge réellement déployées : `product-discovery` et `seller-copilot` étaient identiques ; `product-research` était en dérive (source GitHub de 7 247 caractères contre 15 731 caractères dans la version active v13). La version active contenait déjà le contrôle Premium, la recherche Tavily sur cinq pays et l'analyse OpenAI structurée, mais GitHub ne la conservait pas.
- Synchronisation de `supabase/functions/product-research/index.ts` avec la source active avant correction ; les autres fonctions n'ont pas été modifiées.
- Correctif de normalisation : `safeText` remplace maintenant réellement les retours chariot, sauts de ligne et tabulations. Avant correction, l'expression régulière échappait trop les caractères.
- Correctif de mise en forme : le rapport IA utilise désormais de vrais retours à la ligne au lieu des caractères littéraux `\\n`.
- Déploiement Supabase de `product-research` : version 14, statut ACTIVE, `verify_jwt=true`. Relecture après déploiement : le code actif correspond exactement au fichier GitHub.
- Ajout de `tests/research-contract.mjs` : contrôles de contrat sur JWT, contrôle Premium, secrets serveur, statuts IA, recherche des cinq pays, délais d'attente, pistes fournisseurs, protection contre les prix inventés, formatage du rapport et cohérence des appels frontend.
- Le contrôle manuel des 23 assertions initiales a réussi ; deux assertions supplémentaires couvrent l'étiquetage de la recherche Web et la séparation marque/marketplace. Les workflows smoke checks et qualité ont réussi sur le commit `5968a2295186549c50a2bd61b305a7ddbf71e552`.
- Le scanner code-barres utilise quatre catalogues ouverts ; la recherche par nom utilise le moteur Tavily/IA et la comparaison internationale couvre France, Chine, États-Unis, Allemagne et Espagne. Les prix extraits restent des pistes à vérifier ; les extrêmes ne sont pas classés entre variantes non confirmées.
- Limites restantes : aucun essai réel de caméra Android, aucun test complet authentifié sur un compte Premium de bout en bout, et aucune vérification des clés Tavily/OpenAI côté secrets n'a été effectuée pendant cet audit. Ne pas annoncer ces parcours comme validés.
- Alerte sécurité Supabase toujours ouverte : la protection des mots de passe compromis (HaveIBeenPwned) est désactivée. Ne pas changer le forfait ou les réglages sans validation.


## V108 — correction de l'expérience scanner (8 décembre 2026)
- La recherche par nom annonce désormais clairement une recherche Web, avec analyse IA ajoutée si disponible ; elle ne promet plus que chaque recherche est nécessairement une analyse IA.
- Lorsqu'une page de marketplace est sélectionnée, le nom de la marketplace n'est plus injecté comme marque du produit dans l'étude. Le vendeur conserve le titre trouvé sans préfixe trompeur « Amazon », « eBay », etc.
- Cache PWA incrémenté de V107 à V108 dans `sw.js`.
- Tests smoke et qualité réussis sur le commit `5968a2295186549c50a2bd61b305a7ddbf71e552`, y compris le nouveau contrat de recherche/IA et les contrôles de régression scanner.
- La génération du bundle web, la synchronisation Capacitor, la compilation `assembleDebug` et le dépôt de l'artefact ont réussi dans le workflow GitHub Actions `48110684314` (commit `c0f8a243007dda638faa04c51eaa80e35c9a24a1`). L'APK `app-debug.apk` a été récupéré et vérifié dans l'archive `margemaline-android-debug.zip` (4 228 621 octets). Artefact GitHub valable jusqu'au 22 décembre 2026.
- Ce succès prouve la compilation, pas le fonctionnement réel sur un téléphone. La caméra, les parcours Auth, les liens de retour, le mode hors ligne et la synchronisation doivent encore être testés sur appareil.
- Le build produit un APK debug non destiné à la publication Google Play. Il manque encore une configuration de signature release, un AAB signé, la validation des exigences API/Play Console et les essais requis.
- Les pages `site/privacy.html` et `site/delete-account.html` existent. La page de suppression actuelle déclenche seulement une demande par e-mail ; elle ne supprime pas automatiquement le compte ni les données cloud. Une suppression réelle côté serveur et un parcours accessible dans l'application restent à développer et tester.


## Préparation de la release Android signée — 8 décembre 2026
- Ajout de `scripts/configure-android-release.mjs` : vérifie la présence du keystore et de ses paramètres, refuse un SDK cible inférieur à 36, contrôle le format de version et configure la signature uniquement dans le dossier Android temporaire généré en CI.
- Ajout de `.github/workflows/android-release.yml` : pipeline manuel pour générer un Android App Bundle signé (.aab). Le keystore et les mots de passe sont attendus via les secrets GitHub `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` et `ANDROID_KEY_PASSWORD`. Aucun secret ni keystore n'est enregistré dans Git.
- Ajout de `tests/android-release-contract.mjs` et intégration dans le workflow qualité : teste le paramétrage de signature, le versionCode/versionName et le refus d'un SDK cible 35.
- Les workflows qualité et smoke ont démarré sur le commit `0c811867349d1581dc5ed0c20cda9ef769395284`; le job qualité a terminé son étape de tests avec succès lors du dernier contrôle. Le résultat final des deux workflows doit être confirmé.
- Le Capacitor Android 8 cible l'API 36 selon la documentation officielle. Le script vérifie néanmoins le fichier généré au moment du build, plutôt que de faire confiance à la seule version déclarée dans package.json.
- **Blocage restant pour le AAB signé :** les quatre secrets de signature doivent être configurés dans GitHub avant de lancer manuellement « Build Android MargeMaline release AAB ». Ne jamais transmettre le keystore ni ses mots de passe dans le dépôt ou dans un message.


## Retour Auth Android — 8 décembre 2026
- Ajout du plugin officiel `@capacitor/app` v8 et du schéma de retour `com.margemaline.app://auth/callback`.
- Les liens d'inscription, de confirmation, de renvoi de confirmation et de réinitialisation utilisent maintenant l'URL de retour native dans l'application Android et l'URL GitHub Pages dans le navigateur.
- Le wrapper écoute les liens ouverts et restaure la session Supabase depuis le code PKCE ou les jetons de session, y compris les liens de récupération de mot de passe.
- Le script `scripts/configure-android-deeplink.mjs` ajoute l'intent filter Android après génération du projet Capacitor ; les deux workflows Android l'exécutent.
- Le test contractuel vérifie le schéma, l'hôte et le chemin du callback.
- **Action de configuration encore nécessaire dans Supabase Auth > URL Configuration :** ajouter `com.margemaline.app://auth/callback` à la liste Additional Redirect URLs. La configuration dashboard n'est pas modifiable via les outils disponibles dans cette session.
- Le flux doit encore être testé sur un téléphone Android réel avec un e-mail de confirmation et un e-mail de réinitialisation. Ne pas considérer le test physique comme effectué.


## Suppression de compte — première version déployée
- Edge Function Supabase `delete-account` déployée en version 1 avec JWT obligatoire et vérification serveur de l'identité.
- La fonction annule d'abord un abonnement Stripe actif/trialing/past_due/unpaid/incomplete (si nécessaire et si la clé Stripe serveur est configurée), puis supprime l'utilisateur Auth ; les trois tables liées sont supprimées par leurs clés étrangères ON DELETE CASCADE.
- Si l'annulation Stripe, la vérification d'abonnement ou la suppression échoue, l'endpoint refuse de déclarer la suppression terminée et conserve le compte si possible.
- Le compte utilisateur propose maintenant une suppression autonome avec nouvelle saisie du mot de passe. Les données locales du téléphone ne sont pas effacées automatiquement.
- La page publique de suppression renvoie vers l'espace compte de l'application et conserve une solution de contact.
- Limitation à vérifier : aucun fichier Storage n'existait au moment de l'audit ; si de futurs fichiers sont ajoutés, il faudra supprimer leurs objets avant Auth delete.
- Test de bout en bout avec un vrai compte et un abonnement Stripe de test encore à effectuer. Ne pas utiliser un compte utilisateur réel pour les essais destructifs.


## Vérification finale du lot Android/Auth — 8 décembre 2026
- Le workflow Android debug a réussi sur le commit `96d60a28de9e3c07cceb0166fcec7f4d7049adc8`, après intégration du callback Android et de l'écran de suppression de compte.
- L'APK de test est généré dans GitHub Actions (artifact `margemaline-android-debug`, run `48113875065`). Il s'agit d'un APK debug non signé Play Store.
- Les workflows `MargeMaline smoke checks` et `Vérifications MargeMaline` ont tous deux réussi sur le commit `3e51773caccc6d86ffbab167d59677be9b7ceef5`.
- La fonction Supabase `delete-account` est ACTIVE en version 1 avec `verify_jwt=true`.
- Le déploiement GitHub Pages du dernier commit était encore en attente au dernier contrôle ; vérifier sa conclusion avant d'affirmer que la dernière version de la page publique est publiée.
- Les essais sur appareil réel, les e-mails de confirmation/récupération et la suppression d'un compte de test restent à effectuer.


## Rapport de contrôle — 8 décembre 2026 (session de reprise)
- Le workflow Android debug #21 a terminé avec succès : APK généré et artefact GitHub Actions disponible (run 48116260088, artefact 16192717074, environ 3,9 Mo).
- Le pipeline Android déclare maintenant explicitement `android.permission.CAMERA` et la fonctionnalité caméra facultative dans le manifeste généré.
- Le scanner a été renforcé : si `BarcodeDetector` est absent, incompatible à l'initialisation ou échoue plusieurs fois, le lecteur ZXing de secours est utilisé. Le bouton d'arrêt reste désactivé tant que la caméra n'a pas démarré.
- Le cache PWA est passé à V112. Des assertions de non-régression couvrent désormais la permission caméra et le repli du scanner.
- Les workflows de contrôle précédents sont verts. Les nouveaux contrôles après V112 doivent encore être observés dans GitHub Actions.
- Audit Supabase en direct : projet `ACTIVE_HEALTHY`, 6 Edge Functions actives, contrôles security/performance/health complets. Avertissement restant : protection contre les mots de passe compromis désactivée. `user_subscriptions` a RLS activé sans policy et aucun accès client ; l'écriture est réservée au service_role, cohérent avec le modèle serveur.
- Limite : aucune caméra physique ni appareil Android n'a été testé depuis cette session. La réussite du build ne prouve pas l'ouverture effective de la caméra sur le téléphone. Le nouvel APK doit être installé et testé avant clôture.
- L'APK debug n'est pas un AAB de production signé et ne vaut pas validation Google Play.


## Copilote IA — quotas gratuits et Premium (8 décembre 2026)
- Déploiement Supabase `seller-copilot` version 4 : contrôle du statut d'abonnement côté serveur, quota gratuit de 5 messages/jour et plafond de sécurité Premium de 100 messages/jour.
- La recherche Web en direct du copilote est réservée aux abonnements actifs/en essai Premium ; l'offre gratuite garde les réponses IA personnalisées sans recherche Web.
- Migration appliquée `20261208175728_seller_copilot_daily_quota` : compteur journalier par utilisateur, réservation atomique, RLS activé, aucun accès table/RPC pour anon ou authenticated, exécution réservée à service_role.
- Vérification SQL : fonction SECURITY DEFINER avec search_path vide ; authenticated ne peut pas exécuter la RPC, service_role oui.
- Interface du copilote : affichage du quota restant et de la limite après chaque réponse ; cache PWA V113.
- Code de la fonction déployée comparé au fichier GitHub : identique.
- CI après intégration : workflow qualité #407 et smoke checks #279 réussis. Build Android #24 encore en cours lors du contrôle.
- Limite : aucune requête de bout en bout n'a été effectuée avec un vrai compte client dans cette session ; la disponibilité des secrets OpenAI/Tavily et le comportement de la variable serveur SUPABASE_SERVICE_ROLE_KEY doivent être confirmés en test authentifié. Ne pas considérer le parcours IA comme validé sur appareil avant ce test.


## Mise à jour du 8 décembre 2026 — quotas Copilote et APK #24
- Le service `seller-copilot` version 4 applique un quota journalier atomique côté serveur : 5 demandes/jour en gratuit, 100/jour en Premium actif ou en essai.
- La recherche Web en direct du Copilote est réservée au Premium. L'interface affiche les demandes restantes. Migration Supabase `20261208175728_seller_copilot_daily_quota` appliquée ; RLS et privilèges vérifiés.
- Les tests CI qualité #407 et smoke #279 ont réussi après l'ajout du test de contrat des quotas.
- Le build Android debug #24 a réussi le 8 décembre 2026 ; artefact `margemaline-android-debug`, 3 872 858 octets, disponible jusqu'au 22 décembre 2026 : https://github.com/la4pac5he-stack/margemaline/actions/runs/48124542021
- Ce build reste un APK de débogage. Le test caméra sur appareil réel, les tests de bout en bout avec compte authentifié, les paiements Stripe en mode test et le test interne Google Play restent à effectuer.
- Le workflow AAB release existe mais exige les secrets de signature Android dans GitHub Actions. Ne pas le lancer avant confirmation que le keystore correspond à la clé de signature historique de l'application.
