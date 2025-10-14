"use client"
import CompanyDescription from "@/components/company/CompanyDescription"
import HeroDescription from "@/components/company/HeroDescription"

export default function ExperienceDescriptionExample() {
  return (
    <div className="space-y-8 p-6">
      <h2 className="text-2xl font-bold text-gray-900">Exemples d'utilisation de la description d'expérience</h2>
      
      {/* Example 1: Hero Section Style */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Style Hero Section</h3>
        <HeroDescription 
          className="text-xl text-gray-600 mb-8 leading-relaxed max-w-lg"
          fallbackText="Depuis plus de 20 ans, Amrane Meuble vous propose une collection exclusive de meubles de luxe. Nous combinons élégance, confort et qualité pour transformer votre intérieur en un espace unique."
        />
      </div>
      
      {/* Example 2: Footer Style */}
      <div className="bg-gray-900 p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4 text-white">Style Footer</h3>
        <CompanyDescription 
          className="text-gray-300 mb-6 leading-relaxed max-w-md"
          fallbackText="Depuis plus de 20 ans, Amrane Meuble vous propose une collection exclusive de meubles de luxe. Nous combinons élégance, confort et qualité pour transformer votre intérieur en un espace unique."
        />
      </div>
      
      {/* Example 3: About Section Style */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Style Section À Propos</h3>
        <CompanyDescription 
          className="text-gray-600 leading-relaxed"
          fallbackText="Depuis plus de 20 ans, Amrane Meuble vous propose une collection exclusive de meubles de luxe. Nous combinons élégance, confort et qualité pour transformer votre intérieur en un espace unique."
        />
      </div>
      
      {/* Example 4: Card Style */}
      <div className="bg-white p-6 rounded-lg shadow border">
        <h3 className="text-lg font-semibold mb-4">Style Carte</h3>
        <div className="bg-gray-50 p-4 rounded-lg">
          <CompanyDescription 
            className="text-sm text-gray-700 leading-relaxed"
            fallbackText="Depuis plus de 20 ans, Amrane Meuble vous propose une collection exclusive de meubles de luxe. Nous combinons élégance, confort et qualité pour transformer votre intérieur en un espace unique."
          />
        </div>
      </div>
    </div>
  )
}
