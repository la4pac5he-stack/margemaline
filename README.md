# MargeMaline

**MargeMaline — Ta marge, tes ventes**

Application web progressive (PWA) en français pour étudier les produits, calculer les marges et piloter une activité de revente.

## Fonctions
- Calcul du bénéfice, de la marge et du bénéfice par article.
- Gestion des articles, stocks et ventes.
- Étude produit et comparaison des fournisseurs.
- Génération de textes d'annonces.
- Profil vendeur et frais personnalisés.
- Installation possible sur Android depuis le navigateur.
- Fonctionnement hors connexion après la première visite grâce au service worker.

## Site vitrine
Une présentation détaillée du projet est disponible dans `site/` et sera publiée à l'adresse : https://la4pac5he-stack.github.io/margemaline/site/ . Elle renvoie directement vers l'application.

## Publication sur GitHub Pages
Le dépôt technique reste nommé `margemaline` afin de préserver les liens existants.
L'application est publiée à l'adresse : https://la4pac5he-stack.github.io/margemaline/

## Installer sur Android
Ouvrir l'adresse publiée dans Chrome, puis menu ⋮ > Installer l'application (ou Ajouter à l'écran d'accueil).

## Backend et abonnements
La configuration Supabase et les fonctions d'abonnement sont préparées dans `supabase/`. Leur activation nécessite la configuration sécurisée des secrets, les tests de bout en bout et la validation du parcours de paiement. Aucun paiement ne doit être considéré comme actif avant ces vérifications.

## Confidentialité et limites
Les données existantes doivent être conservées lors des mises à jour. Les marges affichées sont des estimations et n'incluent pas automatiquement tous les impôts, retours ou frais de plateforme. MargeMaline ne garantit aucun revenu : les résultats dépendent notamment de la demande, des produits, des prix et de la promotion.
