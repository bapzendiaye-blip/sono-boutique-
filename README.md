# bachir.dss — boutique en ligne

Boutique e-commerce avec vitrine 3D (Three.js), panier et commande finalisée sur WhatsApp (aucun paiement en ligne).

## Ajouter vos produits (sans code)

1. Ouvrez `/admin` et saisissez le mot de passe (variable `ADMIN_PASSWORD`).
2. **Produits → Nouveau produit** : nom, catégorie, prix, variantes, photos et vidéo (MP4 recommandé, 40 Mo max).
3. **Supprimer les exemples** retire d'un coup les articles « Démo » et la vidéo d'illustration.
4. **Réglages** : numéro WhatsApp, téléphone, e-mail, livraison, logo, vidéo d'accueil.

Les produits marqués *Recommandé* ou *Populaire* apparaissent en priorité dans la vitrine 3D.

## Lookbook et vidéos éditoriales

- `src/lib/editorial.ts` centralise les photos, vidéos, auteurs et liens sources.
- Les photos du lookbook sont des inspirations Pexels, pas des produits en vente.
- Les 3 vidéos sont en HD, lues à la demande (aucun téléchargement avant le clic).
- La page `/sources` conserve les crédits et le lien vers la licence Pexels.
- Les vidéos importées dans l'admin apparaissent en premier dans la bibliothèque vidéo.
- Les images externes sont optimisées par Next.js (AVIF/WebP), avec chargement différé et dimensions préservées.

## Avant la mise en ligne

- **Vérifiez le numéro WhatsApp** : un numéro sénégalais comporte 9 chiffres après 221.
- Définissez votre propre `ADMIN_PASSWORD` (8 caractères minimum).
- Sauvegardez régulièrement la base PostgreSQL : elle contient aussi les photos et vidéos importées.

## Technique

| Élément | Choix |
| --- | --- |
| Application | Next.js (App Router), React, TypeScript |
| Styles | Tailwind CSS |
| Données | PostgreSQL + Drizzle ORM (`src/db/schema.ts`) |
| 3D | Three.js (`src/components/three/`) |

```bash
npx drizzle-kit push   # créer ou mettre à jour les tables
npm run build && npm run start
```
