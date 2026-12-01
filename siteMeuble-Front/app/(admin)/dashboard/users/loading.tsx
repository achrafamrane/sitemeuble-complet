import { Skeleton } from "@/components/ui/skeleton"
import { ModuleHeader } from "@/components/ui/modern-card"
import { User } from "lucide-react"
import { moduleColors } from "@/lib/moduleColors"

export default function UsersLoading() {
  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Gestion des Utilisateurs"
        description="Gérer les utilisateurs du système"
        icon={User}
        gradient={moduleColors.settings.bg}
      />
      
      <div className="space-y-4">
        <div className="flex justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-40" />
        </div>
        
        <div className="rounded-md border">
          <div className="grid grid-cols-6 gap-4 p-4 border-b">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
          
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="grid grid-cols-6 gap-4 p-4 border-b">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-12" />
              <div className="flex space-x-2">
                <Skeleton className="h-8 w-8 rounded" />
                <Skeleton className="h-8 w-8 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}