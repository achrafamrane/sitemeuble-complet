"use client"
import { useClientService } from "@/hooks/useClientService"
import ExperienceSection from "@/components/company/ExperienceSection"
import ExperienceStats from "@/components/company/ExperienceStats"
import CompanyInfo from "@/components/company/CompanyInfo"

export default function ExperienceIntegrationTest() {
  const { clientService, loading, error } = useClientService()

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-blue-800 mb-4">🧪 Test d'Intégration de l'Expérience</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">État de l'API</h3>
            {loading && <p className="text-blue-600">🔄 Chargement...</p>}
            {error && <p className="text-red-600">❌ Erreur: {error}</p>}
            {clientService && <p className="text-green-600">✅ Connecté</p>}
            {!clientService && !loading && !error && <p className="text-yellow-600">⚠️ Aucune donnée</p>}
          </div>
          
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">Données d'Expérience</h3>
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
                <p><strong>Email:</strong> {clientService.email}</p>
                <p><strong>Actif:</strong> {clientService.active ? '✅' : '❌'}</p>
              </div>
            ) : (
              <p className="text-gray-500">Aucune donnée disponible</p>
            )}
          </div>
        </div>
      </div>

      {/* Test des composants d'expérience */}
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">1. ExperienceSection - Variant Default</h3>
          <ExperienceSection />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">2. ExperienceSection - Variant Compact</h3>
          <ExperienceSection variant="compact" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">3. ExperienceSection - Variant Detailed</h3>
          <ExperienceSection variant="detailed" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">4. ExperienceStats - Layout Grid</h3>
          <ExperienceStats />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">5. ExperienceStats - Layout Cards</h3>
          <ExperienceStats layout="cards" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">6. ExperienceStats - Layout List</h3>
          <ExperienceStats layout="list" />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">7. CompanyInfo - Avec Expérience</h3>
          <CompanyInfo />
        </div>
      </div>

      {/* Instructions de test */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-800 mb-3">📋 Instructions de Test</h3>
        <div className="space-y-2 text-sm text-yellow-700">
          <p>1. <strong>Vérifiez l'état de l'API</strong> - L'état doit être "Connecté" avec des données</p>
          <p>2. <strong>Testez les variantes</strong> - Chaque composant doit afficher les données d'expérience</p>
          <p>3. <strong>Vérifiez les états de chargement</strong> - Les skeletons doivent s'afficher pendant le chargement</p>
          <p>4. <strong>Testez les fallbacks</strong> - Si pas de données, les composants doivent afficher du contenu par défaut</p>
          <p>5. <strong>Vérifiez la responsivité</strong> - Les composants doivent s'adapter aux différentes tailles d'écran</p>
        </div>
      </div>

      {/* Données brutes pour debug */}
      {clientService && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">🔍 Données Brutes (Debug)</h3>
          <pre className="bg-white p-4 rounded border text-xs overflow-auto">
            {JSON.stringify(clientService, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}
