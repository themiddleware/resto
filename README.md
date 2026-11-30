# 🍽️ Yukihira — SaaS de gestion complète pour restaurants

Application full-stack Next.js 15 (App Router + Server Actions) qui réunit **tout** ce qu'un restaurant besoin pour gérer son activité et disposer de son propre site web premium.

## ✨ Fonctionnalités

| Module | Ce que fait l'application |
|---|---|
| **Vue d'ensemble** | CA du jour, commandes en cours, occupation des tables, alertes stock, top articles, activité 7 jours |
| **Commandes** | Création (POS), suivi par statut, passage en cuisine/prêt/servi/encaissé, annulation, détail |
| **Caisse & ventes** | POS rapide (articles, remise, monnaie), encaissement d'une commande, paiements **Espèces / Mobile Money**, ticket, ouverture/clôture de caisse avec écart, historique, rapports et export CSV |
| **Tables & QR codes** | Gestion des tables, QR code unique par table (PNG téléchargeable), statuts Libre/Occupée/Réservée, lien copiable |
| **Carte & Menus** | Catégories, articles, prix, photos, tags, mise en vedette, masquage, liaison avec le stock |
| **Menu QR client** | Page mobile élégante, recherche, catégories, panier, envoi de commande directement en cuisine |
| **Suivi de commande** | Timeline publique du statut (en attente → préparation → prête → servie → payée) |
| **Personnel** | Équipe, rôles (Propriétaire, Gérant, Cuisinier, Serviteur, Caissier), activation, mot de passe |
| **Stock** | Références, seuils d'alerte, valeur du stock, ajustements, décrémentation automatique à chaque commande |
| **Site web** | Éditeur avec **aperçu en temps réel**, couleur d'accent, héro, à propos, galerie, horaires, réseaux, publication en 1 clic |
| **Multi-tenant** | Chaque restaurant a ses données strictement isolées (restaurantId partout) |
| **Hors connexion** | Service worker PWA : menu QR, suivi de commande et site public consultables hors ligne, commandes mises en file d'attente et synchronisées à la reconnexion, bandeau de statut dans le dashboard |

## 🎨 Design — palette clair / sombre & typographie

Nouvelle identité chaude et premium, avec **bascule clair / sombre** disponible partout (tableau de bord, site public, menu QR, connexion). Le choix est mémorisé dans le navigateur.

| Rôle | Clair | Sombre |
|---|---|---|
| Fond | `#FAF7F2` | `#14110E` |
| Surface (cartes) | `#FFFFFF` | `#1D1914` |
| Texte | `#1F1B16` | `#F5EFE6` |
| Texte secondaire | `#6B6358` | `#A89F92` |
| Bordures | `#E7E0D5` | `#332C23` |
| Accent (boutons) | `#B93C0B` | `#F08A4B` |
| Texte sur accent | `#FFFFFF` | `#14110E` |
| Fond doux (menu actif, tags) | `#F3E8DC` | `#2B241B` |

**Polices** : **Bricolage Grotesque** pour les titres (via `next/font/google`) et **Instrument Sans** pour le texte courant. Elles sont auto-hébergées par Next.js au build (aucun appel réseau côté client).

L'accent du site public et du menu QR peut soit suivre automatiquement le thème (option **« Automatique (thème) »** dans le créateur de site), soit être personnalisé par le restaurant.

## 🚀 Démarrage (local, zéro configuration)

```bash
npm install
cp .env.example .env  # puis renseigner ses propres secrets (CLOUDINARY_API_SECRET…)
npm run setup         # prisma generate + db push + seed
npm run dev
```

> ⚠️ Le fichier `.env` contient des secrets (API Secret Cloudinary, session) et est volontairement ignoré par Git. Ne le commitez jamais.

Ouvrez **http://localhost:3000**.

### Comptes de démonstration

Tous les comptes utilisent le mot de passe **`password123`** :

| Rôle | Email |
|---|---|
| Propriétaire | `owner@cedre.rest` |
| Gérant | `manager@cedre.rest` |
| Cuisinier | `chef@cedre.rest` |
| Serviteur | `waiter@cedre.rest` |
| Caissier | `cashier@cedre.rest` |

Liens utiles :
- Site public : `/m/le-cedre`
- Menu QR d'une table : `/menu/CEDRE01`

Vous pouvez aussi créer un nouveau restaurant depuis `/register` : 6 tables et 4 catégories sont générées automatiquement.

## 🧾 Caisse & gestion des ventes

Accessible depuis **Caisse** dans le menu latéral, en deux onglets :

- **Point de vente** (`/dashboard/caisse`) : catalogues filtrables, panier avec quantités, remise, mode de paiement (Espèces ou Mobile Money avec opérateur), montant remis et monnaie à rendre, ticket de vente imprimable à l'écran. L'onglet *Commandes à régler* permet d'encaisser une commande existante : articles et total sont repris du serveur, la commande passe automatiquement en **Payée** et la table se libère si elle n'a plus d'autres commandes ouvertes.
- **Ventes & rapports** (`/dashboard/caisse/ventes`) : CA, panier moyen, ventilation par mode de paiement, activité 7 jours, historique filtrable, détail des tickets, remboursement (avec remise en stock) et export CSV.

La caisse s'ouvre avec un **fond de caisse** et se clôture avec le **montant compté** : l'application calcule le montant attendu et l'écart (excédent ou manque). Chaque vente est rattachée à la session ouverte ; les paiements Mobile Money sont enregistrés à leur montant exact. Le stock est décrémenté automatiquement pour les ventes directes (les commandes le font déjà à leur création).

## 🎬 Vidéos de démonstration

Cinq vidéos motion design (1280×720, voix off française, vraies icônes Lucide du projet) sont générées localement dans `video/` :

```bash
node video/series/build.js   # régénère les 5 vidéos
```

Voir `video/series/README.md` pour le storyboard et le pipeline détaillés.

## 🖨️ Flyer de présentation

Un flyer A4 prêt à imprimer est disponible dans `flyer/` au format PDF et PNG :

```bash
node flyer/generate.js
```

Il reprend l'identité visuelle de l'application, les vraies icônes Lucide et un QR code pointant vers `yukihira.app`.

## ☁️ Cloudinary (upload des images)

Les photos des plats, l'image de fond du site et la galerie s'uploadent depuis le navigateur vers **Cloudinary** via une Server Action signée (les secrets ne quittent jamais le serveur). Les fichiers sont rangés dans `yukihira/<restaurantId>/` et servis en `f_auto,q_auto` (format et qualité adaptés à chaque appareil).

Configuration dans `.env` (valeurs disponibles dans le dashboard Cloudinary → **API Keys**) :

```env
CLOUDINARY_CLOUD_NAME="votre-cloud-name"
CLOUDINARY_API_KEY="votre-api-key"
CLOUDINARY_API_SECRET="votre-api-secret"
# NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME est aussi accepté pour le cloud name
```

Limites : JPG, PNG, WEBP, GIF · 8 Mo maximum · redimensionnement automatique à 1600 px.

Dans les formulaires, le zone d'upload remplace le champ URL. Un lien **« Coller une URL »** reste disponible pour réutiliser une image hébergée ailleurs. Si Cloudinary n'est pas configuré, un message clair s'affiche au lieu de faire échouer l'upload silencieusement.

## 🗄️ Passage à Supabase (production)

Le projet fonctionne avec Prisma sur **SQLite en local** et **Supabase/PostgreSQL en production**, sans changer une ligne de code applicatif.

> **Configuration actuelle** : `prisma/schema.prisma` est le schéma **Supabase/PostgreSQL** (identique à `schema.supabase.prisma`) et `.env` contient `DATABASE_URL` + `DIRECT_URL`. Pour repasser en local SQLite, copiez un schéma SQLite dans `prisma/schema.prisma` et utilisez `DATABASE_URL="file:./dev.db"`.

1. Créez un projet sur [supabase.com](https://supabase.com) et récupérez :
   - l'URL de connexion **poolée** (port `6543`) → `DATABASE_URL`
   - l'URL de connexion **directe** (port `5432`) → `DIRECT_URL`

2. Remplacez le schéma local par le schéma Supabase :

   ```bash
   cp prisma/schema.supabase.prisma prisma/schema.prisma
   ```

3. Mettez à jour `.env` :

   ```env
   DATABASE_URL="postgresql://postgres:PASSWORD@HOST:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres:PASSWORD@HOST:5432/postgres"
   SESSION_SECRET="une-valeur-longue-et-aleatoire"
   ```

4. Appliquez le schéma et régénérez le client :

   ```bash
   npm run db:supabase
   npm run db:supabase:generate
   npm run db:seed
   ```

> Les deux schémas (`schema.prisma` et `schema.supabase.prisma`) ont exactement les mêmes modèles et champs. Seul le provider et l'URL changent.

## 🧩 Architecture

```
app/
├── (auth)/              Connexion / inscription
├── dashboard/           Espace privé (shell + modules, dont /caisse et /caisse/ventes)
├── m/[slug]/            Site public du restaurant
├── menu/[code]/         Carte QR côté client + commande
├── order/[id]/          Suivi de commande public
└── actions/             Server Actions (auth, orders, sales, tables, menu, staff, stock, website)
components/              Composants UI réutilisables + modules (dont /caisse)
lib/                     Prisma, auth/sessions, constantes, settings, utilitaires
prisma/                  Schéma SQLite, schéma Supabase, seed
```

**Sécurité** : sessions en base (cookie httpOnly, 30 jours), mots de passe hachés avec bcrypt, toutes les requêtes filtrées par `restaurantId`, et les actions refusent toute modification d'un autre restaurant.

## 📜 Scripts

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Lancer le build |
| `npm run setup` | Installation complète de la base locale + seed |
| `npm run db:reset` | Réinitialiser la base + seed |
| `npm run db:studio` | Interface graphique Prisma |
| `npm run db:supabase` | Pousser le schéma vers Supabase |
