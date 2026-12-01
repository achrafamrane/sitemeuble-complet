"use client"

import { useTranslation } from "react-i18next"
import { Truck, Building2 } from "lucide-react"
import { motion } from "framer-motion"

interface DeliveryCompanyDisplayProps {
  deliveryCompany?: string
  className?: string
}

export default function DeliveryCompanyDisplay({
  deliveryCompany,
  className = ""
}: DeliveryCompanyDisplayProps) {
  const { t } = useTranslation()
  const isAvailable = Boolean(deliveryCompany)

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      transition={{ type: "spring", stiffness: 180, damping: 14 }}
      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border shadow-sm transition-all duration-300 
        ${
          isAvailable
            ? "bg-gradient-to-r from-amber-50 to-yellow-100 border-yellow-200 hover:from-yellow-100 hover:to-amber-200 dark:from-yellow-900/40 dark:to-amber-950/40 dark:border-amber-800"
            : "bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200 hover:from-gray-100 hover:to-gray-200 dark:from-gray-900 dark:to-gray-800 dark:border-gray-700"
        } 
        ${className}`}
    >
      {/* Start: Truck Icon + Label */}
      <div className="flex items-center gap-2">
        <div
          className={`rounded-full p-1.5 flex items-center justify-center shadow-xs shrink-0 
            ${
              isAvailable
                ? "bg-gradient-to-br from-yellow-500 to-amber-600 text-white"
                : "bg-gray-400 text-white"
            }`}
        >
          <Truck className="w-4 h-4" />
        </div>
        <span className="text-xs font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
          {t("common.deliveryCompany")}:
        </span>
      </div>

      {/* End: Company Name badge */}
      {isAvailable ? (
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/80 dark:bg-black/30 rounded-lg border border-amber-200/60 shadow-2xs">
          <Building2 className="w-4 h-4 text-amber-700 dark:text-yellow-300 shrink-0" />
          <span className="text-sm font-bold text-amber-900 dark:text-yellow-200 tracking-tight">
            {deliveryCompany}
          </span>
        </div>
      ) : (
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {t("common.notAvailable")}
        </span>
      )}
    </motion.div>
  )
}
