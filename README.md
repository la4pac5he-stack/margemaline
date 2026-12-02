# Margemaline

Application web progressive (PWA) en français pour suivre des articles et calculer des marges.

## Fonctions
- Calcul du bénéfice, de la marge et du bénéfice par article.
- Gestion locale des articles.
- Export des articles en CSV.
- Générateur de texte d'annonce.
- Installation possible sur Android depuis le navigateur.
- Fonctionnement hors connexion après la première visite grâce au service worker.

## Publication gratuite sur GitHub Pages
1. Ouvrir le dépôt GitHub `la4pac5he-stack/margemaline`.
2. Ajouter à la racine les fichiers de cette archive (`index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `README.md`).
3. Dans Settings > Pages, choisir `Deploy from a branch`, branche `main`, dossier `/(root)`, puis Save.
4. Attendre la fin du déploiement. L'adresse sera `https://la4pac5he-stack.github.io/margemaline/`.

## Installer sur Android
Ouvrir l'adresse publiée dans Chrome, puis menu ⋮ > Installer l'application (ou Ajouter à l'écran d'accueil).

## Comptes et synchronisation (préparation)\nUne migration Supabase avec authentification et règles d'accès par utilisateur est préparée dans `supabase/`. Elle n'est pas encore activée : aucun compte ni synchronisation cloud n'est disponible tant qu'un projet Supabase n'a pas été créé et configuré. Voir `supabase/README.md`.\n\n## Confidentialité et limites
Les articles sont conservés dans le stockage local du navigateur de l'appareil. Pas de compte, serveur, paiement ni synchronisation cloud dans cette première version. L'application ne garantit aucun revenu : les ventes dépendent de la demande, des produits, des prix et de la promotion. Les marges affichées sont des estimations et n'incluent pas automatiquement les impôts, retours ou frais de plateforme.
