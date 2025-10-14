"use client"
import CompanyInfo from "@/components/company/CompanyInfo"
import CompanyContact from "@/components/company/CompanyContact"
import SocialNetworks from "@/components/company/SocialNetworks"

export default function CompanyIntegrationExample() {
  return (
    <div className="space-y-8 p-6">
      <h2 className="text-2xl font-bold text-gray-900">Exemples d'intégration des informations d'entreprise</h2>
      
      {/* Example 1: Contact Information */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Informations de contact (pour header/sidebar)</h3>
        <CompanyContact />
      </div>
      
      {/* Example 2: Social Networks */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Réseaux sociaux</h3>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">Taille petite:</p>
            <SocialNetworks size="sm" />
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">Taille moyenne:</p>
            <SocialNetworks size="md" />
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">Taille grande:</p>
            <SocialNetworks size="lg" />
          </div>
        </div>
      </div>
      
      {/* Example 3: Complete Company Information */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Informations complètes de l'entreprise</h3>
        <CompanyInfo />
      </div>
    </div>
  )
}
