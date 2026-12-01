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
    value?: number | null
    isPositive?: boolean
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
    <Card className={cn(
      "overflow-hidden relative group border-0",
      "bg-gradient-to-br from-white via-slate-50/30 to-white",
      "dark:from-slate-900 dark:via-slate-800/50 dark:to-slate-900",
      "shadow-lg hover:shadow-2xl",
      "transition-all duration-500 ease-out",
      "hover:-translate-y-1",
      className
    )}>
      {/* Decorative gradient line at top */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-1 bg-gradient-to-r shadow-sm",
        gradient
      )} />
      
      {/* Subtle background gradient overlay */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-[0.04] dark:group-hover:opacity-[0.06]",
        "transition-opacity duration-700 pointer-events-none",
        gradient
      )} />
      
      {/* Animated shine effect on hover */}
      <div className="absolute inset-0 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
        <div className="absolute -inset-10 -top-20 -bottom-20 bg-gradient-to-r from-transparent via-white/20 to-transparent rotate-12 group-hover:translate-x-[300%] transition-transform duration-1000 ease-in-out" />
      </div>

      {/* Subtle radial gradient at corners for depth */}
      <div className="absolute -inset-0.5 bg-gradient-to-br from-transparent via-transparent to-slate-200/20 dark:to-slate-700/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none blur-sm" />

      <CardHeader className="relative pb-3 pt-4 z-10 bg-transparent">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 flex-1 min-w-0">
            <CardDescription className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {title}
            </CardDescription>
            <CardTitle className="text-2xl font-extrabold tracking-tight bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent">
              {value}
            </CardTitle>
            {description && (
              <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                {description}
              </p>
            )}
          </div>
          {Icon && (
            <div className={cn(
              "relative flex-shrink-0",
              "p-2.5 rounded-xl bg-gradient-to-br shadow-lg",
              "group-hover:shadow-xl group-hover:scale-110 group-hover:-rotate-3",
              "transition-all duration-500 ease-out",
              "before:absolute before:inset-0 before:rounded-xl",
              "before:bg-gradient-to-br before:from-white/30 before:via-white/10 before:to-transparent",
              "before:opacity-0 group-hover:before:opacity-100",
              "before:transition-opacity before:duration-500",
              gradient
            )}>
              {/* Icon glow effect */}
              <div className="absolute inset-0 rounded-xl bg-white/20 blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
              <Icon className="h-5 w-5 text-white relative z-10 drop-shadow-md" strokeWidth={2.5} />
            </div>
          )}
        </div>
        {trend && trend.value !== undefined && trend.value !== null && !isNaN(Number(trend.value)) && (
          <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60">
            <div className={cn(
              "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold",
              "shadow-sm backdrop-blur-sm",
              trend.isPositive 
                ? "bg-emerald-50/80 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/30" 
                : "bg-red-50/80 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200/50 dark:border-red-800/30"
            )}>
              <span className="text-xs font-bold">{trend.isPositive ? "↑" : "↓"}</span>
              <span>{Number(trend.value).toFixed(1)}%</span>
            </div>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {title.includes("Année") ? "vs année dernière" : title.includes("Mois") ? "vs mois dernier" : "vs mois dernier"}
            </span>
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

