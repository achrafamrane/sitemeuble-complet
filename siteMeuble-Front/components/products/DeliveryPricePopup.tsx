"use client"

import React, { useState, useEffect } from "react"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog"
import { Truck, MapPin, Clock, AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { deliveryPriceService, type DeliveryPrice, type PaginatedDeliveryPriceResponse } from "@/lib/deliveryPriceService"
import { useTranslation } from "react-i18next"

interface DeliveryPricePopupProps {
  productId: number
  productName: string
  isOpen: boolean
  onClose: () => void
}

export default function DeliveryPricePopup({ 
  productId, 
  productName,
  isOpen, 
  onClose 
}: DeliveryPricePopupProps) {
  const { t } = useTranslation()
  const [deliveryPrices, setDeliveryPrices] = useState<DeliveryPrice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  useEffect(() => {
    if (isOpen) {
      fetchDeliveryPrices()
    }
  }, [isOpen, productId, currentPage])

  const fetchDeliveryPrices = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response: PaginatedDeliveryPriceResponse = await deliveryPriceService.getDeliveryPricesForProductPaginated(
        productId, 
        currentPage, 
        pageSize
      )
      setDeliveryPrices(response.content)
      setTotalPages(response.totalPages)
      setTotalElements(response.totalElements)
    } catch (err) {
      console.error("Error fetching delivery prices:", err)
      setError(err instanceof Error ? err.message : "Failed to load delivery prices")
    } finally {
      setLoading(false)
    }
  }

  const getRegionName = (regionCode: string) => {
    switch (regionCode) {
      case "north": return t("regions.north")
      case "east": return t("regions.east")
      case "west": return t("regions.west")
      case "south": return t("regions.south")
      default: return regionCode
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="w-5 h-5" />
            {t("delivery.deliveryPricesFor")} {productName}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-3" />
            <p className="text-gray-600">{t("delivery.loadingPrices")}</p>
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 p-4 bg-red-50 rounded-lg text-red-700">
            <AlertCircle className="w-5 h-5" />
            <span>{t("delivery.errorLoadingPrices")}: {error}</span>
          </div>
        ) : deliveryPrices.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">{t("delivery.noDeliveryPrices")}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Delivery Prices Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-bold">{t("common.wilaya")}</TableHead>
                    <TableHead className="font-bold">{t("common.region")}</TableHead>
                    <TableHead className="font-bold text-right">{t("common.price")}</TableHead>
                    <TableHead className="font-bold">{t("common.status")}</TableHead>
                    <TableHead className="font-bold">{t("delivery.estimatedDelivery")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveryPrices.map((price) => (
                    <TableRow key={price.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <div>
                            <div className="font-medium">{price.wilayaName}</div>
                            {price.wilayaCode && (
                              <div className="text-sm text-gray-500">({price.wilayaCode})</div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {price.region && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <span>{getRegionName(price.region)}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="font-bold text-lg">
                          {price.price.toLocaleString("fr-FR")} DA
                        </div>
                      </TableCell>
                      <TableCell>
                        {price.active ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {t("common.active")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {t("common.inactive")}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {(price.estimationMinDays || price.estimationMaxDays) && (
                          <div className="flex items-center gap-1 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>
                              {price.estimationMinDays}-{price.estimationMaxDays} {t("delivery.days")}
                            </span>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t pt-4">
                <div className="text-sm text-gray-600">
                  {t("common.showingItems", { 
                    start: currentPage * pageSize + 1, 
                    end: Math.min((currentPage + 1) * pageSize, totalElements), 
                    total: totalElements 
                  })}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 0}
                  >
                    {t("common.previous")}
                  </Button>
                  <div className="flex items-center text-sm">
                    {t("common.page")} {currentPage + 1} {t("common.of")} {totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages - 1}
                  >
                    {t("common.next")}
                  </Button>
                </div>
              </div>
            )}
            
            <div className="pt-4 border-t">
              <p className="text-sm text-gray-600">
                {t("delivery.pricesMayVary")}
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}