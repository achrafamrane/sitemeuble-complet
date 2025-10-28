"use client"

import type React from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface AnimatedCardProps {
  children: React.ReactNode
  className?: string
  delay?: number
  hover?: boolean
}

export function AnimatedCard({ children, className, delay = 0, hover = true }: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
    >
      <Card className={cn("transition-shadow duration-300", hover && "hover:shadow-xl", className)}>{children}</Card>
    </motion.div>
  )
}

interface AnimatedStatCardProps {
  title: string
  value: string | number
  description?: string
  icon: React.ReactNode
  delay?: number
}

export function AnimatedStatCard({ title, value, description, icon, delay = 0 }: AnimatedStatCardProps) {
  return (
    <AnimatedCard delay={delay}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: delay + 0.2 }}
          className="text-2xl font-bold"
        >
          {value}
        </motion.div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </AnimatedCard>
  )
}
