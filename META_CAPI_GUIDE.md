# Guide d'Intégration Meta Pixel & Conversions API (CAPI) — Amrane Meuble

Ce guide détaille l'implémentation de **Meta Pixel (côté navigateur)** et **Meta Conversions API (CAPI côté serveur)** avec **dédoublonnement automatique** pour `amranemeuble.com`.

---

## 🔒 Principes d'Architecture & Sécurité

1. **Zéro variable Meta dans le `.env`** : Tous les pixels et tokens sont 100% dynamiques et gérés en base de données.
2. **Chiffrement au repos (AES-256-GCM)** : Les tokens d'accès Meta Graph API sont chiffrés en base de données (`meta_pixels.access_token`). La clé cryptographique de 256 bits est générée automatiquement et stockée dans un fichier local protégé en dehors du dépôt git (`~/.amranemeuble/meta_capi.key`, permissions `0600`).
3. **Sécurité Front-end & URLs** : L'URL publicitaire ne contient **jamais** de token, uniquement `?pixel=PIXEL_ID`. Le token ne transite jamais vers le client, n'est jamais stocké dans le navigateur, et est masqué dans tous les logs et réponses administrateur (`first 4 + ... + last 4`).

---

## 📋 1. Enregistrer un Pixel dans l'Interface Administrateur

1. Accédez à votre panneau d'administration : `http://localhost:3000/dashboard/meta-pixels` (ou via le menu latéral **Meta Pixels & CAPI**).
2. Cliquez sur le bouton **"Ajouter un Pixel"**.
3. Remplissez le formulaire :
   - **Nom / Label** : ex. `Campagne Canapés Salon 2026`
   - **Pixel ID Meta** : Identifiant numérique de 10 à 25 chiffres fourni par Meta (ex. `123456789012345`).
   - **Access Token Meta CAPI** : Généré depuis Meta Business Manager / Events Manager (*Paramètres > API Conversions > Générer un token d'accès*).
   - **Code Test Event (Optionnel)** : ex. `TEST12345` pour tester dans l'onglet Meta Test Events.
   - **Actif** : Active ou désactive le pixel pour le tracking en temps réel.
4. Cliquez sur **"Créer le Pixel"**. Le token est chiffré immédiatement.

---

## 🌟 2. Pixel par Défaut (Default Pixel)

Si un visiteur arrive de manière organique ou sans paramètre `?pixel=` dans l'URL :
- Vous pouvez définir un **Pixel par défaut** dans l'interface admin (`/dashboard/meta-pixels`).
- **Règle d'unicité** : Un seul pixel peut être défini par défaut (`is_default = true`). L'activation d'un nouveau pixel par défaut désactive automatiquement le précédent.
- **Front-end** : Si l'URL n'a pas de `pixel` et qu'aucun n'est stocké en cookie, le front-end interroge automatiquement `GET /api/tracking/config`, qui retourne **uniquement** le `pixelId` par défaut (jamais le token). Le pixel est alors initialisé dynamiquement.
- **Back-end** : Si la commande ou la requête de tracking n'a pas de `pixelId`, ou si le pixel n'est pas enregistré / inactif, le serveur bascule automatiquement sur le pixel par défaut actif. S'il n'y a aucun pixel par défaut, CAPI est ignoré silencieusement (aucun appel Graph API).

---

## 🔗 3. Construire les URLs Publicitaires (Ads)

Dans vos publicités Facebook / Instagram Ads, configurez l'URL de destination comme suit :

```text
https://amranemeuble.com/?pixel=123456789012345
```
Ou vers une fiche produit spécifique :
```text
https://amranemeuble.com/produits/28?pixel=123456789012345
```

### Comportement automatique :
- Dès le premier clic, Meta ajoute automatiquement `&fbclid=...`.
- Le site enregistre le `pixel` et `fbclid` dans un cookie first-party valide **90 jours** (`SameSite=Lax`, `Secure`), synchronisé dans le `localStorage`.
- Si le visiteur navigue sur d'autres pages sans paramètre d'URL, son attribution et son pixel restent conservés.
- Si un nouveau `?pixel=...` est cliqué, il remplace automatiquement l'ancien.
- Si aucun pixel n'est présent dans l'URL ou le cookie, le script `fbevents.js` n'est pas chargé (aucun pixel fantôme).

---

## 🧪 3. Tester avec un Code Test Event (Events Manager)

1. Ouvrez votre **Meta Events Manager** (`https://business.facebook.com/events_manager2`).
2. Sélectionnez votre pixel > onglet **Tester les événements** (Test Events).
3. Copiez le code de test affiché (ex: `TEST99887`).
4. Dans le dashboard Amrane Meuble (`/dashboard/meta-pixels`), cliquez sur **Modifier** sur votre pixel, collez ce code dans **Code Test Event**, puis enregistrez.
5. Ouvrez votre navigateur sur `https://amranemeuble.com/?pixel=VOTRE_PIXEL_ID` et passez une commande test.
6. Observez en temps réel l'arrivée simultanée des deux événements dans l'Events Manager de Meta.

---

## 🔄 4. Vérifier le Dédoublonnement (Deduplication)

Le dédoublonnement est essentiel pour éviter que les ventes soient comptabilisées deux fois (une fois par le navigateur et une fois par le serveur).

### Mécanisme :
- **Événement Navigateur** : Le front-end envoie :
  ```javascript
  fbq('track', 'Purchase', payload, { eventID: 'AM7F3A2B1C' });
  ```
- **Événement Serveur (CAPI)** : Le backend envoie à Graph API :
  ```json
  {
    "event_name": "Purchase",
    "event_id": "AM7F3A2B1C",
    "user_data": { "em": [...], "ph": [...], "fbp": "...", "fbc": "..." },
    "custom_data": { "value": 157800, "currency": "DZD", "order_id": "AM7F3A2B1C" }
  }
  ```
- **Dans Meta Events Manager** :
  - Meta compare l'`event_name` (`Purchase`) et l'`event_id` (`AM7F3A2B1C`).
  - L'événement affiche le badge vert **"Dédoublonné (Deduplicated)"**.
  - Une seule conversion est attribuée à votre campagne, avec un score de qualité des correspondances (Match Quality) optimal.

---

## 🛠️ 5. Script de Simulation & Migration SQL

### Exécuter la migration SQL :
```bash
psql $DATABASE_URL -f node-backend/prisma/migrations/add_meta_pixels_and_order_tracking.sql
```
Ou avec Prisma :
```bash
npm --prefix node-backend run prisma:generate
```

### Tester la simulation CAPI :
Un script autonome simule une commande complète, calcule le total côté serveur, hache les données PII en SHA-256 et affiche la charge utile masquée :
```bash
cd node-backend && npx ts-node scripts/simulate-capi-purchase.ts
```
