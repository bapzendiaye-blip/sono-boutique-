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
- Configurez `DATABASE_URL` avec l'URL PostgreSQL fournie par votre hébergeur. Sur Vercel, préférez l'URL avec pooler recommandée par cet hébergeur.
- Exécutez `npm run db:migrate` une fois la variable `DATABASE_URL` configurée pour créer ou mettre à jour les tables.
- Sauvegardez régulièrement la base PostgreSQL : elle contient aussi les photos et vidéos importées.

### Déploiement sur Vercel

Le projet utilise le runtime Next.js dynamique standard : ne pas activer la sortie statique. Vercel détecte les commandes `npm run build` et `npm run start` depuis `package.json`.

Ajoutez `DATABASE_URL` et `ADMIN_PASSWORD` dans **Project Settings → Environment Variables** pour Production et Preview. Utilisez Node.js 22, 24 ou 26 (la plage `engines` du projet les accepte). Après avoir configuré la base, lancez `npm run db:migrate` depuis un environnement disposant de la même URL, puis déployez.

Les photos et vidéos envoyées depuis l'admin sont transférées en blocs de 3 Mo et stockées dans PostgreSQL. Le téléchargement des médias est diffusé en flux, ce qui respecte les limites de corps de requête et de réponse des fonctions Vercel. Les morceaux temporaires expirent après 24 heures.

Le script `scripts/db-migrate.ts` applique des créations idempotentes et enregistre sa version dans `schema_migrations`. Il ne remplace ni ne vide les tables existantes ; il élargit `orders.total` de `integer` à `bigint` pour éviter le débordement des montants.

Ce dépôt ne contient pas de configuration GitHub Pages. Le site dépend de PostgreSQL et de routes serveur ; GitHub Pages ne peut donc pas héberger cette application dynamique.

Le projet n'a pas de script `test` ni de suite de tests API automatisée. `npm run lint`, `npm run typecheck` et `npm run build` sont les contrôles disponibles dans le dépôt.

## Technique

| Élément | Choix |
| --- | --- |
| Application | Next.js (App Router), React, TypeScript |
| Styles | Tailwind CSS |
| Données | PostgreSQL + Drizzle ORM (`src/db/schema.ts`) |
| 3D | Three.js (`src/components/three/`) |

```bash
npm run db:migrate     # créer ou mettre à jour les tables
npm run build && npm run start
```
