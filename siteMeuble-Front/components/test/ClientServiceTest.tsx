"use client"
import { useClientService } from "@/hooks/useClientService"

export default function ClientServiceTest() {
  const { clientService, loading, error } = useClientService()

  if (loading) {
    return (
      <div className="p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Client Service Test</h3>
        <p className="text-gray-600">Loading client service data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2 text-red-800">Client Service Test - Error</h3>
        <p className="text-red-600">Error: {error}</p>
      </div>
    )
  }

  if (!clientService) {
    return (
      <div className="p-4 bg-yellow-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2 text-yellow-800">Client Service Test - No Data</h3>
        <p className="text-yellow-600">No active client service found in backend.</p>
      </div>
    )
  }

  return (
    <div className="p-4 bg-green-50 rounded-lg">
      <h3 className="text-lg font-semibold mb-2 text-green-800">Client Service Test - Success</h3>
      <div className="space-y-2 text-sm">
        <p><strong>Company:</strong> {clientService.companyName}</p>
        <p><strong>Address:</strong> {clientService.address}</p>
        <p><strong>Phone:</strong> {clientService.phone}</p>
        <p><strong>Email:</strong> {clientService.email}</p>
        <p><strong>Working Days:</strong> {clientService.workingDays}</p>
        <p><strong>Working Hours:</strong> {clientService.workingHours}</p>
        <div className="mt-2">
          <p><strong>Social Networks:</strong></p>
          <div className="flex space-x-2 mt-1">
            {clientService.facebookUrl && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Facebook</span>}
            {clientService.instagramUrl && <span className="px-2 py-1 bg-pink-100 text-pink-800 rounded text-xs">Instagram</span>}
            {clientService.twitterUrl && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Twitter</span>}
            {clientService.linkedinUrl && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">LinkedIn</span>}
            {clientService.youtubeUrl && <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">YouTube</span>}
            {clientService.websiteUrl && <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">Website</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
