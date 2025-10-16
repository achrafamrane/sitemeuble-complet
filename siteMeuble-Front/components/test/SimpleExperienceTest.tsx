"use client"
import { useClientService } from "@/hooks/useClientService"
import ExperienceDisplay from "@/components/company/ExperienceDisplay"
import ExperienceBadge from "@/components/company/ExperienceBadge"
import CompanyInfo from "@/components/company/CompanyInfo"

export default function SimpleExperienceTest() {
  const { clientService, loading, error } = useClientService()

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-blue-800 mb-4">🧪 Test d'Expérience Simplifiée</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">État de l'API</h3>
            {loading && <p className="text-blue-600">🔄 Chargement...</p>}
            {error && <p className="text-red-600">❌ Erreur: {error}</p>}
            {clientService && <p className="text-green-600">✅ Connecté</p>}
            {!clientService && !loading && !error && <p className="text-yellow-600">⚠️ Aucune donnée</p>}
          </div>
          
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">Expérience</h3>
            {clientService ? (
              <div className="space-y-1 text-sm">
                <p><strong>Années:</strong> {clientService.experienceYears || 'Non défini'}</p>
                <p><strong>Description:</strong> {clientService.experienceDescription ? '✅ Présente' : '❌ Absente'}</p>
              </div>
            ) : (
              <p className="text-gray-500">Aucune donnée disponible</p>
            )}
          </div>
          
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">Entreprise</h3>
            {clientService ? (
              <div className="space-y-1 text-sm">
                <p><strong>Nom:</strong> {clientService.companyName}</p>
                <p><strong>Actif:</strong> {clientService.active ? '✅' : '❌'}</p>
              </div>
            ) : (
              <p className="text-gray-500">Aucune donnée disponible</p>
            )}
          </div>
        </div>
      </div>

      {/* Test des composants simplifiés */}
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
          <h3 className="text-xl font-semibold text-gray-800 mb-4">2. ExperienceDisplay - Variant Badge</h3>
          <ExperienceDisplay variant="badge" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">3. ExperienceDisplay - Variant Simple</h3>
          <ExperienceDisplay variant="simple" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">4. ExperienceDisplay - Variant Minimal</h3>
          <ExperienceDisplay variant="minimal" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">5. CompanyInfo - Version Simplifiée</h3>
          <CompanyInfo />
        </div>
      </div>

      {/* Instructions de test */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-green-800 mb-3">✅ Test Simplifié - Instructions</h3>
        <div className="space-y-2 text-sm text-green-700">
          <p>1. <strong>Badge d'expérience</strong> - Affiche seulement les années d'expérience</p>
          <p>2. <strong>Affichage simple</strong> - Montre années + description (optionnel)</p>
          <p>3. <strong>Version minimale</strong> - Affiche seulement les années</p>
          <p>4. <strong>CompanyInfo simplifié</strong> - Pas de statistiques détaillées</p>
          <p>5. <strong>Pas d'informations d'entreprise</strong> - Seulement l'expérience</p>
        </div>
      </div>

      {/* Données brutes pour debug */}
      {clientService && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">🔍 Données d'Expérience (Debug)</h3>
          <div className="bg-white p-4 rounded border text-sm">
            <p><strong>Années d'expérience:</strong> {clientService.experienceYears || 'Non défini'}</p>
            <p><strong>Description:</strong> {clientService.experienceDescription || 'Non définie'}</p>
            <p><strong>Entreprise:</strong> {clientService.companyName}</p>
          </div>
        </div>
      )}
    </div>
  )
}
