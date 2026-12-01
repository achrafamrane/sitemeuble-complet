"use client"

import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function ProductDetailsLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <LoadingSpinner size="lg" />
    </div>
  )
}
