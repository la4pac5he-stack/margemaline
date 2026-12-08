# MargeMaline — préparation Google Play

Mise à jour : 8 décembre 2026

## État technique

- Application web progressive existante : `https://la4pac5he-stack.github.io/margemaline/`.
- Wrapper Android Capacitor ajouté : identifiant Android `com.margemaline.app`.
- Workflow `.github/workflows/android-build.yml` : génère un APK debug de test et le publie comme artefact GitHub Actions.
- Le bundle Android embarque les fichiers web ; les services Supabase restent distants.
- Le pipeline debug ne constitue pas un AAB de production signé et ne vaut pas validation Google Play.

## Bloquants à lever avant publication

1. Générer et tester l'APK sur un vrai téléphone Android (connexion, caméra/scan, navigation, mode hors ligne, retour arrière, clavier, liens e-mail).
2. Corriger et tester le retour de confirmation e-mail et de réinitialisation de mot de passe dans le wrapper Android. Le flux web actuel redirige vers GitHub Pages ; le retour vers l'application native doit être validé avant la diffusion.
3. Mettre en place une suppression de compte réelle, accessible dans l'application et depuis une page web publique. Elle doit supprimer les données associées dans Supabase et expliquer les éventuelles obligations légales de conservation. Ne pas simuler une suppression.
4. Publier une politique de confidentialité publique, accessible depuis l'application et le site, décrivant précisément Supabase, authentification, données stockées localement, caméra utilisée pour le scan, services IA, fournisseurs et paiements éventuels.
5. Compléter la fiche Google Play : nom, description, captures d'écran, icône 512×512, catégorie, coordonnées de contact, classification du contenu, Data safety, accès à l'application pour les évaluateurs et déclarations de permissions.
6. Configurer une clé de signature de publication et la conserver hors du dépôt. Ne jamais committer le keystore, son mot de passe ou les secrets de signature.
7. Construire un Android App Bundle (.aab) signé, vérifier le package `com.margemaline.app`, le versionCode et le niveau d'API requis à la date d'envoi.
8. Publier d'abord en test interne, puis suivre les exigences de test fermé de Play Console avant la production si le compte développeur y est soumis.

## Politique Google Play vérifiée le 8 décembre 2026

- Les nouvelles applications doivent cibler Android 16 / API 36 ou supérieur à compter du 31 août 2026.
- Pour les comptes développeur personnels créés après le 13 novembre 2023, Google demande au moins 12 testeurs inscrits en continu pendant 14 jours dans un test fermé avant de demander l'accès à la production.
- Toute application proposant la création de compte doit proposer un parcours de demande de suppression dans l'application et une ressource web externe. Les données associées doivent être supprimées ; la désactivation du compte ne suffit pas.
- Une politique de confidentialité publique, non géobloquée et accessible dans l'application et dans Play Console est requise.

Sources officielles :
- https://support.google.com/googleplay/android-developer/answer/11926878
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://support.google.com/googleplay/android-developer/answer/10144311
- https://support.google.com/googleplay/android-developer/answer/13327111

## Règles de sécurité

- Ne jamais publier de clé Supabase `service_role`, de secret d'API, de keystore ou de mot de passe.
- Ne pas supprimer ni migrer les données locales existantes sans compatibilité et sauvegarde.
- Ne pas activer de paiements réels avant validation du parcours Stripe et des obligations commerciales.
- Ne pas annoncer une version prête pour le Store tant que l'APK/AAB, les parcours Android et les exigences Play Console n'ont pas été vérifiés.
