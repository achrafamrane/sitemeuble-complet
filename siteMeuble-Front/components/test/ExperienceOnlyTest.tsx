"use client"
import { useExperience } from "@/hooks/useExperience"
import ExperienceOnly from "@/components/experience/ExperienceOnly"
import ExperienceBadge from "@/components/experience/ExperienceBadge"

export default function ExperienceOnlyTest() {
  const { experience, loading, error } = useExperience()

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-green-800 mb-4">🧪 Test d'Expérience Seulement</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">État de l'API</h3>
            {loading && <p className="text-blue-600">🔄 Chargement...</p>}
            {error && <p className="text-red-600">❌ Erreur: {error}</p>}
            {experience && <p className="text-green-600">✅ Connecté</p>}
            {!experience && !loading && !error && <p className="text-yellow-600">⚠️ Aucune donnée</p>}
          </div>
          
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">Expérience</h3>
            {experience ? (
              <div className="space-y-1 text-sm">
                <p><strong>Années:</strong> {experience.experienceYears || 'Non défini'}</p>
                <p><strong>Description:</strong> {experience.experienceDescription ? '✅ Présente' : '❌ Absente'}</p>
              </div>
            ) : (
              <p className="text-gray-500">Aucune donnée disponible</p>
            )}
          </div>
          
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">Données</h3>
            <p className="text-sm text-gray-600">
              <strong>Seulement:</strong> Années + Description
            </p>
            <p className="text-sm text-gray-600">
              <strong>Pas de:</strong> Entreprise, Contact, Stats
            </p>
          </div>
        </div>
      </div>

      {/* Test des composants d'expérience seulement */}
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">1. ExperienceBadge - Différentes tailles</h3>
          <div className="flex items-center space-x-4">
            <ExperienceBadge size="sm" />
            <ExperienceBadge size="md" />
            <ExperienceBadge size="lg" />
          </div>
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">2. ExperienceOnly - Variant Badge</h3>
          <ExperienceOnly variant="badge" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">3. ExperienceOnly - Variant Text</h3>
          <ExperienceOnly variant="text" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">4. ExperienceOnly - Variant Card</h3>
          <ExperienceOnly variant="card" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">5. ExperienceOnly - Sans Description</h3>
          <ExperienceOnly variant="text" showDescription={false} />
        </div>
      </div>

      {/* Instructions de test */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">✅ Test Expérience Seulement - Instructions</h3>
        <div className="space-y-2 text-sm text-blue-700">
          <p>1. <strong>Badge d'expérience</strong> - Affiche seulement les années</p>
          <p>2. <strong>Texte simple</strong> - Années + description optionnelle</p>
          <p>3. <strong>Carte d'expérience</strong> - Design en carte avec icône</p>
          <p>4. <strong>Pas d'informations d'entreprise</strong> - Seulement l'expérience</p>
          <p>5. <strong>Données minimales</strong> - Années et description uniquement</p>
        </div>
      </div>

      {/* Données brutes pour debug */}
      {experience && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">🔍 Données d'Expérience (Debug)</h3>
          <div className="bg-white p-4 rounded border text-sm">
            <p><strong>Années d'expérience:</strong> {experience.experienceYears || 'Non défini'}</p>
            <p><strong>Description:</strong> {experience.experienceDescription || 'Non définie'}</p>
          </div>
        </div>
      )}
    </div>
  )
}
