"use client"

import { useSelector } from "react-redux"
import type { RootState } from "@/store/store"

export default function ProductsDebug() {
  const { 
    items: products, 
    loading, 
    loadingMore, 
    hasMore, 
    currentPage, 
    totalPages,
    totalElements,
    error 
  } = useSelector((state: RootState) => state.products)

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg text-xs max-w-sm z-50">
      <h3 className="font-bold mb-2">Products Debug</h3>
      <div className="space-y-1">
        <div>Loading: {loading ? "✅" : "❌"}</div>
        <div>Loading More: {loadingMore ? "✅" : "❌"}</div>
        <div>Products Count: {products.length}</div>
        <div>Current Page: {currentPage}</div>
        <div>Total Pages: {totalPages}</div>
        <div>Total Elements: {totalElements}</div>
        <div>Has More: {hasMore ? "✅" : "❌"}</div>
        {error && <div className="text-red-400">Error: {error}</div>}
      </div>
    </div>
  )
}
