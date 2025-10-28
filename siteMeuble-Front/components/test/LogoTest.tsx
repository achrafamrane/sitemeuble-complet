"use client"
import { useClientService } from "@/hooks/useClientService"
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react"

/**
 * Test component to verify logo integration from backend
 * This helps debug and verify that the logo is being fetched correctly
 */
export default function LogoTest() {
  const { clientService, loading, error } = useClientService()

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Logo Integration Test
        </h1>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-yellow-600" />
            <span className="ml-3 text-gray-600">Loading company data...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-start">
            <XCircle className="w-6 h-6 text-red-600 mt-0.5 flex-shrink-0" />
            <div className="ml-3">
              <h3 className="text-lg font-semibold text-red-800">Error</h3>
              <p className="text-red-600 mt-1">{error}</p>
              <p className="text-sm text-red-500 mt-2">
                Make sure the backend is running at the configured API URL.
              </p>
            </div>
          </div>
        )}

        {/* Success State */}
        {!loading && !error && clientService && (
          <div className="space-y-6">
            {/* Logo Status */}
            <div className="border rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                {clientService.logoUrl ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600 mr-2" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
                )}
                Logo Status
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Logo Preview */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                  <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                    {clientService.logoUrl ? (
                      <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg bg-white">
                        <img 
                          src={clientService.logoUrl} 
                          alt={clientService.logoAltText || clientService.companyName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.error("Logo failed to load:", clientService.logoUrl)
                            e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect fill='%23EAB308' width='64' height='64'/%3E%3Ctext x='50%25' y='50%25' font-size='24' fill='white' text-anchor='middle' dy='.3em'%3EAM%3C/text%3E%3C/svg%3E"
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-2xl">AM</span>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">{clientService.companyName}</p>
                      {clientService.logoUrl ? (
                        <p className="text-sm text-green-600">✓ Using backend logo</p>
                      ) : (
                        <p className="text-sm text-yellow-600">⚠ Using fallback logo</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Logo Details */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Details:</p>
                  <div className="space-y-2 text-sm p-4 bg-gray-50 rounded-lg">
                    <div>
                      <span className="font-medium text-gray-700">Logo URL:</span>
                      <p className={`mt-1 font-mono text-xs break-all ${clientService.logoUrl ? "text-gray-900" : "text-gray-400"}`}>
                        {clientService.logoUrl || "Not configured"}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Alt Text:</span>
                      <p className={`mt-1 ${clientService.logoAltText ? "text-gray-900" : "text-gray-400"}`}>
                        {clientService.logoAltText || "Not configured"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Company Info */}
            <div className="border rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Company Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Company Name:</span>
                  <p className="text-gray-900">{clientService.companyName}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Email:</span>
                  <p className="text-gray-900">{clientService.email}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Phone:</span>
                  <p className="text-gray-900">{clientService.phone}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Status:</span>
                  <p className="text-gray-900">
                    {clientService.active ? (
                      <span className="text-green-600">✓ Active</span>
                    ) : (
                      <span className="text-red-600">✗ Inactive</span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Integration Guide */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">
                Integration Status
              </h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-blue-600" />
                  Backend connection successful
                </li>
                <li className="flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-blue-600" />
                  Company data retrieved
                </li>
                <li className="flex items-center">
                  {clientService.logoUrl ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2 text-blue-600" />
                      Logo URL configured in backend
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 mr-2 text-yellow-600" />
                      No logo URL configured (using fallback)
                    </>
                  )}
                </li>
              </ul>
            </div>

            {/* Next Steps */}
            {!clientService.logoUrl && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-yellow-900 mb-2">
                  Next Steps
                </h3>
                <p className="text-sm text-yellow-800 mb-2">
                  To display your custom logo, configure it in the backend:
                </p>
                <ol className="text-sm text-yellow-800 space-y-1 list-decimal list-inside">
                  <li>Upload your logo to a public server or use a CDN</li>
                  <li>Update the client service via API or database</li>
                  <li>Set the <code className="bg-yellow-100 px-1 rounded">logoUrl</code> field</li>
                  <li>Optionally set <code className="bg-yellow-100 px-1 rounded">logoAltText</code> for accessibility</li>
                  <li>Refresh this page to see your logo</li>
                </ol>
              </div>
            )}
          </div>
        )}

        {/* No Data */}
        {!loading && !error && !clientService && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-700">No Data Found</h3>
            <p className="text-gray-600 mt-2">
              No active client service found in the backend.
            </p>
          </div>
        )}
      </div>

      {/* Technical Details */}
      <div className="bg-gray-100 rounded-lg p-4">
        <details className="cursor-pointer">
          <summary className="font-semibold text-gray-900">
            Technical Details (for developers)
          </summary>
          <div className="mt-4">
            <p className="text-sm text-gray-700 mb-2">
              <strong>API Endpoint:</strong> <code className="bg-gray-200 px-2 py-1 rounded">/api/client-service/active</code>
            </p>
            <p className="text-sm text-gray-700 mb-2">
              <strong>Hook Used:</strong> <code className="bg-gray-200 px-2 py-1 rounded">useClientService()</code>
            </p>
            <p className="text-sm text-gray-700 mb-2">
              <strong>Components Updated:</strong>
            </p>
            <ul className="text-sm text-gray-700 list-disc list-inside ml-4">
              <li>Header component (components/layout/Header.tsx)</li>
              <li>Footer component (components/layout/Footer.tsx)</li>
            </ul>
            {clientService && (
              <>
                <p className="text-sm text-gray-700 mb-2 mt-4">
                  <strong>Raw Response Data:</strong>
                </p>
                <pre className="bg-gray-800 text-gray-100 p-4 rounded-lg text-xs overflow-auto max-h-64">
                  {JSON.stringify(clientService, null, 2)}
                </pre>
              </>
            )}
          </div>
        </details>
      </div>
    </div>
  )
}

