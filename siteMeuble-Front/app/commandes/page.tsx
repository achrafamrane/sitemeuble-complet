"use client"

import { useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import { useTranslation } from "@/hooks/useTranslation"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingBag, Package, CheckCircle, Clock, MapPin } from "lucide-react"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchOrders } from "@/store/slices/ordersSlice"
import Image from "next/image"
import Link from "next/link"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

import type { Order } from "@/store/slices/ordersSlice"

export default function OrdersPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const { items: orders, loading, error } = useSelector((state: RootState) => state.orders)

  useEffect(() => {
    // Always fetch fresh orders when the page is mounted
    dispatch(fetchOrders())
    
    // Set up a refresh of orders data when the page becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        dispatch(fetchOrders())
      }
    }
    
    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [dispatch])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={() => dispatch(fetchOrders())}>
            {t("common.tryAgain") as string}
          </Button>
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            {t("orders.noOrders") as string}
          </h2>
          <p className="text-gray-600 mb-6">
            {t("orders.startShopping") as string}
          </p>
          <Button asChild>
            <Link href="/produits">
              {t("orders.browseProducts") as string}
            </Link>
          </Button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("orders.myOrders") as string}
          </h1>
          <p className="text-gray-600">
            {t("orders.trackOrders") as string}
          </p>
        </motion.div>

        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id} className="shadow-lg border-0 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-yellow-400 to-yellow-500">
                <CardTitle className="flex items-center justify-between">
                  <div className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                    <Package className={`w-5 h-5 ${isRTL ? "ml-2" : "mr-2"}`} />
                    {t("orders.order") as string} #{order.orderNumber}
                  </div>
                  <span className="text-sm font-normal">
                    {new Date(order.createdAt).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  {order.items.map((item) => (
                    <div
                      key={item.product.id}
                      className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}
                    >
                      <div className="flex-shrink-0">
                        <Image
                          src={item.product.image || "/placeholder.svg"}
                          alt={item.product.name}
                          width={80}
                          height={80}
                          className="rounded-lg object-cover"
                        />
                      </div>
                      <div className={`flex-1 ${isRTL ? "mr-4" : "ml-4"}`}>
                        <h4 className="font-medium text-gray-900">
                          {item.product.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {item.product.price.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA x {item.quantity}
                        </p>
                      </div>
                      <div className={`flex items-center ${isRTL ? "ml-4" : "mr-4"}`}>
                        <span className="font-medium">
                          {(item.product.price * item.quantity).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="border-t pt-4 mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                        <CheckCircle className={`w-5 h-5 text-green-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                        <span className="text-sm text-gray-600">
                          {order.status}
                        </span>
                      </div>
                      <div className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                        <Clock className={`w-5 h-5 text-blue-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                        <span className="text-sm text-gray-600">
                          3-5 jours ouvrés
                        </span>
                      </div>
                      <div className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                        <MapPin className={`w-5 h-5 text-yellow-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                        <span className="text-sm text-gray-600">
                          {`${order.address.commune}, ${order.address.wilaya}`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
