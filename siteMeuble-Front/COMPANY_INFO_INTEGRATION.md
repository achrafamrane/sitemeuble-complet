# Intégration des Informations d'Entreprise

Ce document explique comment utiliser les composants pour afficher les informations de votre entreprise depuis le backend dans le frontend.

## 🎯 Vue d'ensemble

Vos informations d'entreprise sont maintenant récupérées dynamiquement depuis votre backend ClientService API et peuvent être affichées partout dans votre site.

## 📁 Composants Créés

### 1. **CompanyInfo** - Informations complètes
**Fichier**: `components/company/CompanyInfo.tsx`

Affiche toutes les informations de votre entreprise dans une carte complète.

**Utilisation**:
```tsx
import CompanyInfo from "@/components/company/CompanyInfo"

<CompanyInfo />
```

**Affiche**:
- Nom de l'entreprise
- Logo (si configuré)
- Années d'expérience
- Adresse, téléphone, email
- Horaires de travail
- Réseaux sociaux
- Description de l'expérience

### 2. **CompanyContact** - Informations de contact
**Fichier**: `components/company/CompanyContact.tsx`

Affiche les informations de contact essentielles (téléphone, email, horaires).

**Utilisation**:
```tsx
import CompanyContact from "@/components/company/CompanyContact"

<CompanyContact />
```

**Parfait pour**: Header, sidebar, footer

### 3. **SocialNetworks** - Réseaux sociaux
**Fichier**: `components/company/SocialNetworks.tsx`

Affiche vos réseaux sociaux avec des icônes colorées.

**Utilisation**:
```tsx
import SocialNetworks from "@/components/company/SocialNetworks"

// Taille petite
<SocialNetworks size="sm" />

// Taille moyenne (par défaut)
<SocialNetworks size="md" />

// Taille grande
<SocialNetworks size="lg" />
```

### 4. **useClientService** - Hook personnalisé
**Fichier**: `hooks/useClientService.ts`

Hook React pour récupérer les données de votre entreprise.

**Utilisation**:
```tsx
import { useClientService } from "@/hooks/useClientService"

function MyComponent() {
  const { clientService, loading, error } = useClientService()
  
  if (loading) return <div>Chargement...</div>
  if (error) return <div>Erreur: {error}</div>
  if (!clientService) return <div>Aucune donnée</div>
  
  return <div>{clientService.companyName}</div>
}
```

## 🚀 Pages Créées

### Page Entreprise
**Fichier**: `app/entreprise/page.tsx`
**URL**: `/entreprise`

Page dédiée pour afficher toutes les informations de votre entreprise.

## 📋 Exemples d'Utilisation

### 1. Dans le Header
```tsx
import CompanyContact from "@/components/company/CompanyContact"

<header>
  <CompanyContact />
</header>
```

### 2. Dans le Footer
```tsx
import SocialNetworks from "@/components/company/SocialNetworks"

<footer>
  <SocialNetworks size="md" />
</footer>
```

### 3. Page À Propos
```tsx
import CompanyInfo from "@/components/company/CompanyInfo"

<div>
  <h1>À Propos de Nous</h1>
  <CompanyInfo />
</div>
```

### 4. Sidebar Contact
```tsx
import CompanyContact from "@/components/company/CompanyContact"
import SocialNetworks from "@/components/company/SocialNetworks"

<aside>
  <h3>Contact</h3>
  <CompanyContact />
  <SocialNetworks size="sm" />
</aside>
```

## 🔧 Configuration Backend

Assurez-vous que votre backend est configuré avec:

1. **API Endpoint**: `GET /api/client-service/active`
2. **Données requises**:
   - `companyName` - Nom de l'entreprise
   - `address` - Adresse
   - `phone` - Téléphone
   - `email` - Email
   - `workingDays` - Jours de travail
   - `workingHours` - Heures de travail
   - `facebookUrl` - URL Facebook (optionnel)
   - `instagramUrl` - URL Instagram (optionnel)
   - `twitterUrl` - URL Twitter (optionnel)
   - `linkedinUrl` - URL LinkedIn (optionnel)
   - `youtubeUrl` - URL YouTube (optionnel)
   - `websiteUrl` - URL Site Web (optionnel)
   - `experienceDescription` - Description de l'expérience (optionnel)

## 🎨 Personnalisation

### Couleurs des Réseaux Sociaux
Les couleurs sont automatiquement assignées:
- Facebook: Bleu
- Instagram: Rose
- Twitter: Bleu clair
- LinkedIn: Bleu foncé
- YouTube: Rouge
- Site Web: Gris

### Tailles Disponibles
- `sm`: 32px (w-8 h-8)
- `md`: 40px (w-10 h-10) - par défaut
- `lg`: 48px (w-12 h-12)

## 🔄 États de Chargement

Tous les composants gèrent automatiquement:
- **Chargement**: Skeleton animations
- **Erreur**: Messages d'erreur appropriés
- **Pas de données**: Fallback gracieux

## 📱 Responsive Design

Tous les composants sont responsive et s'adaptent aux différentes tailles d'écran.

## 🧪 Test

Pour tester l'intégration:

1. **Ajoutez le composant de test**:
```tsx
import CompanyIntegrationExample from "@/components/examples/CompanyIntegrationExample"

<CompanyIntegrationExample />
```

2. **Vérifiez la page entreprise**: `/entreprise`

3. **Vérifiez le footer**: Les réseaux sociaux doivent apparaître

## 🚀 Avantages

- ✅ **Dynamique**: Les informations se mettent à jour automatiquement
- ✅ **Réutilisable**: Composants modulaires
- ✅ **Responsive**: S'adapte à tous les écrans
- ✅ **Accessible**: Attributs ARIA appropriés
- ✅ **Performant**: Chargement optimisé
- ✅ **Robuste**: Gestion d'erreurs complète

Vos informations d'entreprise sont maintenant parfaitement intégrées dans votre frontend!
