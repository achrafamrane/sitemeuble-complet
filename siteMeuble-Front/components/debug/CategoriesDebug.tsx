'use client';

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '@/store/store';
import { fetchCategories } from '@/store/slices/categoriesSlice';

export const CategoriesDebug: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items: categories, loading, error } = useSelector((state: RootState) => state.categories);

  useEffect(() => {
    console.log('CategoriesDebug - Component mounted');
    // Don't automatically fetch - let the parent component handle it
  }, []);

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-4">Categories Debug Info</h3>
      
      <div className="space-y-2">
        <div>
          <strong>Loading:</strong> {loading ? 'Yes' : 'No'}
        </div>
        
        <div>
          <strong>Error:</strong> {error || 'None'}
        </div>
        
        <div>
          <strong>Categories Count:</strong> {categories.length}
        </div>
        
        <div>
          <strong>API URL:</strong> {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}
        </div>
        
        {categories.length > 0 && (
          <div>
            <strong>First Category:</strong>
            <pre className="text-xs bg-white p-2 rounded mt-1">
              {JSON.stringify(categories[0], null, 2)}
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
        onClick={() => dispatch(fetchCategories())}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Reload Categories
      </button>
    </div>
  );
};

export default CategoriesDebug;
