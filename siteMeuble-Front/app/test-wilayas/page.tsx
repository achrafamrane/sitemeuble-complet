'use client';

import React, { useEffect } from 'react';
import { useWilayas } from '../../hooks/useWilayas';

export default function TestWilayasPage() {
  const { wilayas, loading, error, loadWilayas } = useWilayas();

  useEffect(() => {
    console.log('TestWilayasPage - Component mounted, loading wilayas...');
    loadWilayas();
  }, [loadWilayas]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Test Wilayas</h1>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="mb-4">
            <button 
              onClick={loadWilayas}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Load Wilayas
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <strong>Loading:</strong> {loading ? 'Yes' : 'No'}
            </div>
            
            <div>
              <strong>Error:</strong> {error || 'None'}
            </div>
            
            <div>
              <strong>Wilayas Count:</strong> {wilayas.length}
            </div>
            
            <div>
              <strong>API URL:</strong> {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}
            </div>
          </div>
          
          {wilayas.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-4">Wilayas List:</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {wilayas.map((wilaya, index) => (
                  <div key={`test-wilaya-${wilaya.id || 'unknown'}-${wilaya.code || 'unknown'}-${index}`} className="border p-4 rounded">
                    <div className="font-semibold">{wilaya.code} - {wilaya.name}</div>
                    <div className="text-sm text-gray-600">
                      {wilaya.communes.length} communes
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded">
              <h3 className="text-red-800 font-semibold">Error:</h3>
              <p className="text-red-600">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
