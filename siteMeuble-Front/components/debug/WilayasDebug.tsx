'use client';

import React, { useEffect } from 'react';
import { useWilayas } from '../../hooks/useWilayas';
import { API_CONFIG, debugEnvVars } from '../../lib/config';

export const WilayasDebug: React.FC = () => {
  const { wilayas, loading, error, loadWilayas } = useWilayas();

  useEffect(() => {
    console.log('WilayasDebug - Component mounted, loading wilayas...');
    debugEnvVars(); // Debug environment variables
    loadWilayas();
  }, [loadWilayas]);

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-4">Wilayas Debug Info</h3>
      
      <div className="space-y-2">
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
          <strong>API URL:</strong> {API_CONFIG.apiUrl}
        </div>
        <div>
          <strong>Env Var:</strong> {process.env.NEXT_PUBLIC_API_URL || 'undefined'}
        </div>
        
        {wilayas.length > 0 && (
          <div>
            <strong>First Wilaya:</strong>
            <pre className="text-xs bg-white p-2 rounded mt-1">
              {JSON.stringify(wilayas[0], null, 2)}
            </pre>
          </div>
        )}
        
        {error && (
          <div className="text-red-600">
            <strong>Error Details:</strong>
            <pre className="text-xs bg-red-50 p-2 rounded mt-1">
              {error}
            </pre>
          </div>
        )}
      </div>
      
      <button 
        onClick={loadWilayas}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Reload Wilayas
      </button>
    </div>
  );
};

export default WilayasDebug;
