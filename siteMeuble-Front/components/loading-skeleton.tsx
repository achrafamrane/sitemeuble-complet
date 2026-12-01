import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface LoadingSkeletonProps {
  className?: string
}

export function LoadingSkeleton({ className }: LoadingSkeletonProps) {
  return (
    <div className={cn("animate-pulse", className)}>
      <div className="h-4 bg-muted rounded shimmer" />
    </div>
  )
}

export function TableLoadingSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <LoadingSkeleton className="h-12 w-12 rounded-lg" />
          <div className="flex-1 space-y-2">
            <LoadingSkeleton className="h-4 w-3/4" />
            <LoadingSkeleton className="h-3 w-1/2" />
          </div>
          <LoadingSkeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  )
}

export function CardLoadingSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <LoadingSkeleton className="h-5 w-32" />
          <LoadingSkeleton className="h-5 w-5 rounded" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <LoadingSkeleton className="h-8 w-24" />
        <LoadingSkeleton className="h-3 w-full" />
      </CardContent>
    </Card>
  )
}

export function ChartLoadingSkeleton() {
  return (
    <Card>
      <CardHeader>
        <LoadingSkeleton className="h-6 w-40" />
      </CardHeader>
      <CardContent>
        <div className="h-[300px] flex items-end justify-between gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <LoadingSkeleton key={i} className="flex-1" style={{ height: `${((i * 17) % 100) + 50}%` }} />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
