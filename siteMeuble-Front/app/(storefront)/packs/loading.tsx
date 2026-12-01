"use client"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { PACKS_TW_CLASSES } from "@/lib/packsColors"

export default function Loading() {
  return (
    <div className={`min-h-screen ${PACKS_TW_CLASSES.bgPage}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Skeleton */}
        <div className="mb-8">
          <div className={`h-10 ${PACKS_TW_CLASSES.bgCard} rounded-lg w-64 mb-4 animate-pulse`}></div>
          <div className={`h-6 ${PACKS_TW_CLASSES.bgCard} rounded-lg w-96 animate-pulse`}></div>
        </div>

        {/* Search Skeleton */}
        <div className="mb-8">
          <div className={`h-10 ${PACKS_TW_CLASSES.bgCard} rounded-lg w-80 animate-pulse`}></div>
        </div>

        {/* Packs Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={`pack-skeleton-${index}`} className={`${PACKS_TW_CLASSES.bgCard} rounded-2xl ${PACKS_TW_CLASSES.shadowCard} overflow-hidden`}>
              <div className={`h-64 ${PACKS_TW_CLASSES.bgCard} animate-pulse`}></div>
              <div className="p-6">
                <div className={`h-8 ${PACKS_TW_CLASSES.bgCard} rounded w-3/4 mb-3 animate-pulse`}></div>
                <div className={`h-4 ${PACKS_TW_CLASSES.bgCard} rounded w-full mb-4 animate-pulse`}></div>
                <div className="space-y-2 mb-4">
                  <div className={`h-4 ${PACKS_TW_CLASSES.bgCard} rounded w-full animate-pulse`}></div>
                  <div className={`h-4 ${PACKS_TW_CLASSES.bgCard} rounded w-3/4 animate-pulse`}></div>
                  <div className={`h-4 ${PACKS_TW_CLASSES.bgCard} rounded w-2/3 animate-pulse`}></div>
                </div>
                <div className="flex gap-3">
                  <div className={`h-10 ${PACKS_TW_CLASSES.bgCard} rounded flex-1 animate-pulse`}></div>
                  <div className={`h-10 ${PACKS_TW_CLASSES.bgCard} rounded w-32 animate-pulse`}></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Loading Spinner */}
        <div className="flex justify-center mt-12">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    </div>
  )
}
