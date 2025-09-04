'use client';

import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '@/store/store';
import { fetchCategories } from '@/store/slices/categoriesSlice';

export default function TestCategoriesPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { items: categories, loading, error } = useSelector((state: RootState) => state.categories);
  const hasFetched = useRef(false);

  useEffect(() => {
    console.log('TestCategoriesPage - Component mounted');
    console.log('TestCategoriesPage - hasFetched.current =', hasFetched.current);
    
    if (!hasFetched.current) {
      console.log('TestCategoriesPage - First time - loading categories...');
      hasFetched.current = true;
      dispatch(fetchCategories());
    } else {
      console.log('TestCategoriesPage - Already fetched - skipping');
    }
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Test Categories</h1>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="mb-4">
            <button 
              onClick={() => dispatch(fetchCategories())}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Load Categories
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
              <strong>Categories Count:</strong> {categories.length}
            </div>
            
            <div>
              <strong>API URL:</strong> {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}
            </div>
          </div>
          
          {categories.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-4">Categories List:</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((category) => (
                  <div key={category.id} className="border p-4 rounded">
                    <div className="font-semibold">{category.name}</div>
                    <div className="text-sm text-gray-600 mb-2">{category.description}</div>
                    <div className="text-sm text-gray-500">
                      {category.productCount} products • {category.slug}
                    </div>
                    <div className="text-2xl mt-2">{category.icon}</div>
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
