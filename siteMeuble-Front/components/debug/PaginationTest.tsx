"use client"

import { useState } from "react"
import ProductPagination from "@/components/ui/ProductPagination"

export default function PaginationTest() {
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(5)

  const testCases = [
    { totalPages: 1, description: "1 page (no pagination)" },
    { totalPages: 3, description: "3 pages" },
    { totalPages: 7, description: "7 pages (show all)" },
    { totalPages: 10, description: "10 pages (with ellipsis)" },
    { totalPages: 20, description: "20 pages (complex pagination)" }
  ]

  return (
    <div className="fixed top-4 left-4 bg-white p-4 rounded-lg shadow-lg z-50 max-w-sm">
      <h3 className="font-bold mb-4">Pagination Test</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Test Cases:</label>
          <div className="space-y-2">
            {testCases.map((testCase, index) => (
              <button
                key={index}
                onClick={() => {
                  setTotalPages(testCase.totalPages)
                  setCurrentPage(1)
                }}
                className="block w-full text-left px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded"
              >
                {testCase.description}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Current Page: {currentPage}</label>
          <input
            type="number"
            min="1"
            max={totalPages}
            value={currentPage}
            onChange={(e) => setCurrentPage(Math.max(1, Math.min(totalPages, parseInt(e.target.value) || 1)))}
            className="w-full px-2 py-1 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Total Pages: {totalPages}</label>
          <input
            type="number"
            min="1"
            max="50"
            value={totalPages}
            onChange={(e) => {
              const newTotal = Math.max(1, parseInt(e.target.value) || 1)
              setTotalPages(newTotal)
              setCurrentPage(Math.min(currentPage, newTotal))
            }}
            className="w-full px-2 py-1 border rounded"
          />
        </div>

        <div className="border-t pt-4">
          <ProductPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  )
}
