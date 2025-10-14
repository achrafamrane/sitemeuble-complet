import CompanyInfo from "@/components/company/CompanyInfo"

export default function EntreprisePage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Notre Entreprise</h1>
          <p className="text-lg text-gray-600">
            Découvrez notre entreprise et nos informations de contact
          </p>
        </div>
        
        <CompanyInfo />
      </div>
    </div>
  )
}
