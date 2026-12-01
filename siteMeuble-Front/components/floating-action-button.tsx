"use client"

import type React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface FloatingActionButtonProps {
  onClick: () => void
  icon?: React.ReactNode
  label?: string
  className?: string
}

export function FloatingActionButton({
  onClick,
  icon = <Plus className="h-6 w-6" />,
  label = "Ajouter",
  className,
}: FloatingActionButtonProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3, delay: 0.5 }}
      className={cn("fixed bottom-8 right-8 z-50", className)}
    >
      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
        <Button
          size="lg"
          onClick={onClick}
          className="h-14 w-14 rounded-full shadow-2xl glow bg-gradient-primary hover:shadow-primary/50"
        >
          {icon}
          <span className="sr-only">{label}</span>
        </Button>
      </motion.div>
    </motion.div>
  )
}
