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

## Backend, synchronisation et abonnements
L'application utilise Supabase Auth et un espace cloud privé par utilisateur. La synchronisation est volontaire et l'application conserve des sauvegardes locales avant toute récupération cloud. Le projet comprend les fonctions Edge `product-research`, `create-checkout-session` et `stripe-webhook`.

La présence des fonctions ne signifie pas que les parcours IA et paiement sont prêts pour la production. Les tests de bout en bout, notamment les paiements Stripe en mode test, doivent être réussis avant toute activation commerciale. Aucune clé Supabase `secret` ou `service_role` ne doit être publiée dans le navigateur.

## Confidentialité et limites
Les données existantes doivent être conservées lors des mises à jour. Les marges affichées sont des estimations et n'incluent pas automatiquement tous les impôts, retours ou frais de plateforme. MargeMaline ne garantit aucun revenu : les résultats dépendent notamment de la demande, des produits, des prix et de la promotion.
