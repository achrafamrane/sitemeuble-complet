import * as React from "react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"

interface ModernCardProps {
  title: string
  description?: string
  value: string | number
  icon?: LucideIcon
  trend?: {
    value: number
    isPositive: boolean
  }
  gradient?: string
  className?: string
}

export function ModernCard({
  title,
  description,
  value,
  icon: Icon,
  trend,
  gradient = "from-yellow-500 to-amber-600",
  className,
}: ModernCardProps) {
  return (
    <Card className={cn("overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all duration-300", className)}>
      <CardHeader className="relative pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardDescription className="text-xs font-medium uppercase tracking-wide">
              {title}
            </CardDescription>
            <CardTitle className="text-3xl font-bold">{value}</CardTitle>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </div>
          {Icon && (
            <div className={cn("p-3 rounded-2xl bg-gradient-to-br shadow-md", gradient)}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          )}
        </div>
        {trend && (
          <div className="flex items-center gap-1 mt-2">
            <span
              className={cn(
                "text-xs font-semibold",
                trend.isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
              )}
            >
              {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}%
            </span>
            <span className="text-xs text-muted-foreground">vs mois dernier</span>
          </div>
        )}
      </CardHeader>
    </Card>
  )
}

interface StatCardProps {
  title: string
  value: string | number
  icon?: LucideIcon
  description?: string
  gradient?: string
  children?: React.ReactNode
}

export function StatCard({ title, value, icon: Icon, description, gradient = "from-yellow-500 to-amber-600", children }: StatCardProps) {
  return (
    <Card className="overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all duration-300 group">
      <div className={cn("h-2 bg-gradient-to-r", gradient)} />
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
            {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
          </div>
          {Icon && (
            <div className={cn("p-2.5 rounded-xl bg-gradient-to-br opacity-90 group-hover:opacity-100 transition-opacity", gradient)}>
              <Icon className="h-5 w-5 text-white" />
            </div>
          )}
        </div>
        {children}
      </CardContent>
    </Card>
  )
}

interface ModuleHeaderProps {
  title: string
  description?: string
  icon?: LucideIcon
  gradient?: string
  actions?: React.ReactNode
}

export function ModuleHeader({ title, description, icon: Icon, gradient = "from-yellow-500 to-amber-600", actions }: ModuleHeaderProps) {
  return (
    <div className="mb-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {Icon && (
            <div className={cn("p-3 rounded-2xl bg-gradient-to-br shadow-lg", gradient)}>
              <Icon className="h-7 w-7 text-white" />
            </div>
          )}
          <div>
            <h1 className="text-4xl font-bold font-serif tracking-tight mb-2">{title}</h1>
            {description && <p className="text-muted-foreground text-lg">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      <div className={cn("h-1 w-24 rounded-full bg-gradient-to-r mt-4", gradient)} />
    </div>
  )
}

