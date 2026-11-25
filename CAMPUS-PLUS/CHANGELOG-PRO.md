# CAMPUS+ — Améliorations de l'interface

## Version de travail — 19 novembre 2026
- Refonte visuelle avec une identité plus cohérente, une hiérarchie typographique claire et des espacements harmonisés.
- Navigation mobile fonctionnelle avec ouverture/fermeture du menu.
- Pages Market, Skills et Opportunities avec catalogue de démonstration, recherche, filtres par catégorie et état vide.
- Pages d'inscription et de connexion connectées aux fonctions Supabase Auth pour e-mail et téléphone.
- Amélioration de l'accessibilité : libellés, états, focus clavier, messages de formulaire et prise en compte de `prefers-reduced-motion`.
- Adaptation responsive pour mobile, tablette et ordinateur.
- Métadonnées HTML enrichies.
- Durcissement initial du schéma : lecture des profils limitée au propriétaire et protection contre l'auto-attribution d'un rôle privilégié.

## Limites restantes
Les données du catalogue sont fictives et locales. Les publications, profils publics, messagerie, favoris, candidatures, paiements, notifications et administration ne sont pas encore branchés à la base de données. Le build de production doit être exécuté sur l'environnement du projet après `npm install`.

## Migration Node.js / Express / MySQL
- Suppression du client Supabase côté frontend et de l’ancien dossier de migrations Supabase.
- Ajout d’une API Express avec inscription, connexion, route de profil connecté et vérification de santé.
- Ajout de Prisma et d’un premier schéma PostgreSQL pour les comptes, catégories, produits, services et opportunités.
- Les annonces affichées dans les pages restent des données de démonstration jusqu’à la création des API métier.
