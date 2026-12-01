# MargeMaline — état du projet

Dernière mise à jour : 1 décembre 2026
Branche de travail : `main`
Application : https://la4pac5he-stack.github.io/margemaline/

## Objectif
Application mobile/PWA simple pour étudier des produits à revendre, calculer les marges, comparer des fournisseurs, gérer les articles, le stock et les ventes.

## État publié
- Version applicative : V36
- Fichiers principaux : `index.html`, `sw.js`, `manifest.webmanifest`, `icon.svg`
- Dernier contenu vérifié de `index.html` : `61919d638b1452c5e07529c036015272461f69dc`
- Dernier contenu vérifié de `sw.js` : `1aafa11186e74a10512f6f5c53a5492e7237c0d5`
- Cache du service worker : `margemaline-v36`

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
4. Après chaque changement de `index.html`, incrémenter la version du cache dans `sw.js` (prochaine version : `margemaline-v37`).
5. Publier sur `main`, puis relire les fichiers depuis GitHub pour vérifier le commit et les points modifiés.
6. Ne pas prétendre avoir testé l'application sur un vrai téléphone ou dans un navigateur si ce test n'a pas été effectué.
7. Ne pas présenter les calculs comme des garanties de ventes ou de bénéfices. Les prix de marché ne sont pas encore récupérés automatiquement.
8. Garder les textes et boutons en français, avec une expérience mobile claire.

## Dernière amélioration
V36 : les comparaisons de fournisseurs sont enregistrées localement, listées avec produit/date/prix, supprimables et incluses dans les sauvegardes JSON.
