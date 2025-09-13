'use client';

import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '@/store/store';
import { fetchProducts } from '@/store/slices/productsSlice';

export default function TestProductsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { items: products, loading, error } = useSelector((state: RootState) => state.products);
  const hasFetched = useRef(false);

  useEffect(() => {
    console.log('TestProductsPage - Component mounted');
    console.log('TestProductsPage - hasFetched.current =', hasFetched.current);
    
    if (!hasFetched.current) {
      console.log('TestProductsPage - First time - loading products...');
      hasFetched.current = true;
      dispatch(fetchProducts({ page: 0, size: 100, reset: true }));
    } else {
      console.log('TestProductsPage - Already fetched - skipping');
    }
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Test Products</h1>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="mb-4">
            <button 
              onClick={() => dispatch(fetchProducts())}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Load Products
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
              <strong>Products Count:</strong> {products.length}
            </div>
            
            <div>
              <strong>API URL:</strong> {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}
            </div>
          </div>
          
          {products.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-4">Products List:</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="border p-4 rounded">
                    <div className="font-semibold">{product.name}</div>
                    <div className="text-sm text-gray-600 mb-2">{product.description}</div>
                    <div className="text-sm text-gray-500">
                      {product.price} DA • {product.category} • {product.inStock ? 'In Stock' : 'Out of Stock'}
                    </div>
                    <div className="text-sm text-gray-500">
                      Rating: {product.rating} ({product.reviewCount} reviews)
                    </div>
                    {product.featured && (
                      <div className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded mt-1 inline-block">
                        Featured
                      </div>
                    )}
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
