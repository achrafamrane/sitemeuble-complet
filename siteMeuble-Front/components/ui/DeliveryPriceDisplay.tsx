import React from 'react'
import { Truck, MapPin, Clock, AlertCircle } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'
import { useTranslation } from 'react-i18next'

interface DeliveryPriceDisplayProps {
  deliveryCost: number
  loading: boolean
  error: string | null
  wilayaName?: string
  wilayaCode?: string
  className?: string
  showDetails?: boolean
  estimationMinDays?: number
  estimationMaxDays?: number
}

export default function DeliveryPriceDisplay({
  deliveryCost,
  loading,
  error,
  wilayaName,
  wilayaCode,
  className = "",
  showDetails = true,
  estimationMinDays,
  estimationMaxDays
}: DeliveryPriceDisplayProps) {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"

  if (loading) {
    return (
      <div className={`flex items-center space-x-2 ${isRTL ? 'flex-row-reverse' : ''} ${className}`}>
        <LoadingSpinner size="sm" />
        <span className="text-sm text-gray-600">
          {t("delivery.calculating") as string}
        </span>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`flex items-center space-x-2 text-red-600 ${isRTL ? 'flex-row-reverse' : ''} ${className}`}>
        <AlertCircle className="w-4 h-4" />
        <span className="text-sm">
          {t("delivery.error") as string}: {error}
        </span>
      </div>
    )
  }

  if (deliveryCost === 0) {
    return (
      <div className={`flex items-center space-x-2 text-green-600 ${isRTL ? 'flex-row-reverse' : ''} ${className}`}>
        <Truck className="w-4 h-4" />
        <span className="text-sm font-medium">
          {t("delivery.freeShipping") as string}
        </span>
      </div>
    )
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className={`flex items-center space-x-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Truck className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-medium text-gray-700">
            {t("delivery.shippingCost") as string}
          </span>
        </div>
        <span className="text-sm font-bold text-gray-900">
          {deliveryCost.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
        </span>
      </div>

      {showDetails && (wilayaName || wilayaCode) && (
        <div className={`flex items-center space-x-2 text-gray-600 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <MapPin className="w-3 h-3" />
          <span className="text-xs">
            {wilayaName && wilayaCode ? `${wilayaCode} - ${wilayaName}` : wilayaName || wilayaCode}
          </span>
        </div>
      )}

      {showDetails && (estimationMinDays && estimationMaxDays) && (
        <div className={`flex items-center space-x-2 text-gray-500 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Clock className="w-3 h-3" />
          <span className="text-xs">
            {t("delivery.estimatedDelivery") as string}: {estimationMinDays}-{estimationMaxDays} {
              estimationMaxDays === 1 ? (t("delivery.day") as string) : (t("delivery.days") as string)
            }
          </span>
        </div>
      )}
    </div>
  )
}
