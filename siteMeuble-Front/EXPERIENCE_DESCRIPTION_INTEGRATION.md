# Intégration de la Description d'Expérience

Ce document explique comment utiliser la description d'expérience de votre entreprise depuis le backend dans le frontend.

## 🎯 Vue d'ensemble

Votre description d'expérience est maintenant récupérée dynamiquement depuis votre backend ClientService API et peut être affichée partout dans votre site au lieu du texte codé en dur.

## 📋 Composants Créés

### 1. **CompanyDescription** - Description générale
**Fichier**: `components/company/CompanyDescription.tsx`

Composant flexible pour afficher la description d'expérience avec style personnalisable.

**Utilisation**:
```tsx
import CompanyDescription from "@/components/company/CompanyDescription"

<CompanyDescription 
  className="text-gray-600 leading-relaxed"
  fallbackText="Texte de fallback si pas de données"
/>
```

### 2. **HeroDescription** - Description pour hero section
**Fichier**: `components/company/HeroDescription.tsx`

Composant optimisé pour les sections hero avec style par défaut approprié.

**Utilisation**:
```tsx
import HeroDescription from "@/components/company/HeroDescription"

<HeroDescription 
  className="text-xl text-gray-600 mb-8 leading-relaxed max-w-lg"
  fallbackText="Texte de fallback"
/>
```

## 🔄 Intégrations Mises à Jour

### 1. **Footer** - `components/layout/Footer.tsx`
- ✅ Utilise maintenant `CompanyDescription`
- ✅ Affiche la description depuis le backend
- ✅ Fallback vers le texte par défaut si pas de données

### 2. **Hero Section** - `components/home/HeroSection.tsx`
- ✅ Utilise maintenant `HeroDescription`
- ✅ Affiche la description depuis le backend
- ✅ Fallback vers la traduction si pas de données

## 🎨 Styles Disponibles

### CompanyDescription
```tsx
// Style footer
<CompanyDescription 
  className="text-gray-300 mb-6 leading-relaxed max-w-md"
/>

// Style section à propos
<CompanyDescription 
  className="text-gray-600 leading-relaxed"
/>

// Style carte
<CompanyDescription 
  className="text-sm text-gray-700 leading-relaxed"
/>
```

### HeroDescription
```tsx
// Style hero principal
<HeroDescription 
  className="text-xl text-gray-600 mb-8 leading-relaxed max-w-lg"
/>

// Style hero secondaire
<HeroDescription 
  className="text-lg text-gray-600 mb-6 leading-relaxed"
/>
```

## 🔧 Configuration Backend

Assurez-vous que votre backend ClientService contient:

```json
{
  "experienceDescription": "Depuis plus de 20 ans, Amrane Meuble vous propose une collection exclusive de meubles de luxe. Nous combinons élégance, confort et qualité pour transformer votre intérieur en un espace unique."
}
```

## 📱 États de Chargement

Les composants gèrent automatiquement:

- **Chargement**: Skeleton animations
- **Erreur**: Utilise le texte de fallback
- **Pas de données**: Utilise le texte de fallback

## 🚀 Exemples d'Utilisation

### 1. Page À Propos
```tsx
<div className="max-w-4xl mx-auto">
  <h1>À Propos de Nous</h1>
  <CompanyDescription 
    className="text-lg text-gray-600 leading-relaxed"
    fallbackText="Notre entreprise..."
  />
</div>
```

### 2. Section Hero
```tsx
<section className="hero">
  <h1>Bienvenue</h1>
  <HeroDescription 
    className="text-xl text-gray-600 mb-8"
    fallbackText="Découvrez notre collection..."
  />
</section>
```

### 3. Footer
```tsx
<footer>
  <CompanyDescription 
    className="text-gray-300 mb-6 leading-relaxed max-w-md"
    fallbackText="Depuis plus de 20 ans..."
  />
</footer>
```

### 4. Carte Entreprise
```tsx
<div className="bg-white p-6 rounded-lg shadow">
  <h3>Notre Entreprise</h3>
  <CompanyDescription 
    className="text-gray-600 leading-relaxed"
  />
</div>
```

## 🌐 Support Multilingue

- **Français**: Utilise la description du backend
- **Arabe**: Utilise les traductions existantes (pas encore intégré)
- **Fallback**: Texte par défaut si pas de données

## 🧪 Test

Pour tester l'intégration:

1. **Ajoutez le composant de test**:
```tsx
import ExperienceDescriptionExample from "@/components/examples/ExperienceDescriptionExample"

<ExperienceDescriptionExample />
```

2. **Vérifiez le footer**: La description doit venir du backend

3. **Vérifiez la page d'accueil**: La description hero doit venir du backend

## 🎯 Avantages

- ✅ **Dynamique**: La description se met à jour automatiquement
- ✅ **Flexible**: Styles personnalisables
- ✅ **Robuste**: Gestion d'erreurs complète
- ✅ **Performant**: Chargement optimisé
- ✅ **Réutilisable**: Composants modulaires
- ✅ **Accessible**: Support multilingue

## 📝 Mise à Jour de la Description

Pour mettre à jour votre description d'expérience:

1. **Via l'API Backend**: Mettez à jour le champ `experienceDescription`
2. **Automatique**: Le frontend se met à jour automatiquement
3. **Partout**: Tous les endroits utilisant la description se mettent à jour

Votre description d'expérience est maintenant parfaitement intégrée et dynamique dans tout votre site!
