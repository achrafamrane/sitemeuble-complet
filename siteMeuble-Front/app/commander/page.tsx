"use client"

import React, { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useSelector } from "react-redux"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import type { RootState } from "@/store/store"
import { useWilayas } from "@/hooks/useWilayas"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ShoppingBag, Truck, CheckCircle, User, MapPin } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import DeliveryPriceDisplay from "@/components/ui/DeliveryPriceDisplay"
import useDeliveryPrice from "@/hooks/useDeliveryPrice"
import { downloadOrdersPdf, openOrdersInNewTab } from "@/lib/utils"
import { trackInitiateCheckout, trackPurchase } from "@/lib/pixel"

function OrderFormContent() {
  const { t, i18n } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { items: products } = useSelector((state: RootState) => state.products)
  const { items: packs } = useSelector((state: RootState) => state.packs)
  const { wilayas, loadWilayas, getCommuneList } = useWilayas()

  const productId = searchParams.get("productId")
  const packId = searchParams.get("packId")
  const orderType = searchParams.get("type") // 'cart', 'direct', or 'pack'
  const selectedColor = searchParams.get("color")
  const quantity = searchParams.get("quantity") || "1"
  const isRTL = i18n.language === "ar"

  const [selectedWilaya, setSelectedWilaya] = useState("")
  const [availableCommunes, setAvailableCommunes] = useState<string[]>([])
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  // Load wilayas on component mount
  React.useEffect(() => {
    loadWilayas()
  }, [loadWilayas])

  const product = productId ? products.find((p) => p.id === productId) : null
  const pack = packId ? packs.find((p) => p.id === packId) : null
  const item = product || pack

  // Track InitiateCheckout when item is loaded
  const hasTrackedCheckout = React.useRef(false)
  React.useEffect(() => {
    if (item && !hasTrackedCheckout.current) {
      hasTrackedCheckout.current = true
      const price = getItemPrice(item)
      const qty = parseInt(quantity || "1")
      trackInitiateCheckout({
        items: [
          {
            id: item.id,
            name: item.name,
            category: "category" in item ? (item as any).category : "Pack",
            price: price,
            quantity: qty,
          },
        ],
        total: price * qty,
      })
    }
  }, [item, quantity])

  // Get product/pack IDs for delivery price calculation
  const productIds = product ? [parseInt(product.id)] : []
  const packIds = pack ? [parseInt(pack.id)] : []

  // Use delivery price hook
  const { 
    deliveryCost, 
    loading: deliveryLoading, 
    error: deliveryError,
    estimationMinDays,
    estimationMaxDays,
    calculateDeliveryCost 
  } = useDeliveryPrice({
    wilayaCode: selectedWilaya,
    productIds,
    packIds,
    autoFetch: false // We'll manually trigger when wilaya changes
  })

  // Helper function to get price (with promotion support)
  const getItemPrice = (item: any) => {
    if (product) {
      // Check if product has active promotion
      if (product.hasPromotion && product.promotionalPrice !== undefined && product.promotionalPrice !== null) {
        return product.promotionalPrice
      }
      // Fallback to discount price or regular price
      return product.discountPrice || product.price || 0
    }
    if (pack) {
      // Check if pack has active promotion
      if (pack.hasPromotion && pack.promotionalPrice !== undefined && pack.promotionalPrice !== null) {
        return pack.promotionalPrice
      }
      return pack.packPrice || 0
    }
    return 0
  }

  const orderSchema = z.object({
    firstName: z.string().min(2, t("validation.firstNameMin")),
    lastName: z.string().min(2, t("validation.lastNameMin")),
    email: z.string().email(t("validation.emailInvalid")),
    phone: z.string().min(10, t("validation.phoneInvalid")),
    wilaya: z.string().min(1, t("validation.wilayaRequired")),
    commune: z.string().min(1, t("validation.communeRequired")),
    address: z.string().min(10, t("validation.addressMin")),
  })

  type OrderFormData = z.infer<typeof orderSchema>

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
  })

  const watchedWilaya = watch("wilaya")

  // Update communes when wilaya changes
  const handleWilayaChange = (wilayaCode: string) => {
    setSelectedWilaya(wilayaCode)
    setValue("wilaya", wilayaCode)
    setValue("commune", "") // Reset commune selection

    const communes = getCommuneList(wilayaCode)
    setAvailableCommunes(communes)

    // Calculate delivery cost when wilaya changes
    if (wilayaCode && (productIds.length > 0 || packIds.length > 0)) {
      calculateDeliveryCost(wilayaCode, productIds, packIds)
    }
  }

  const onSubmit = async (data: OrderFormData) => {
    if (!item) {
      toast.error(t("orderForm.productNotFound"))
      return
    }

    setLoading(true)

    try {
      // Prepare order data with color and quantity
      const orderData = {
        ...data,
        productId: item?.id,
        productName: item?.name,
        productPrice: getItemPrice(item),
        selectedColor: selectedColor,
        quantity: parseInt(quantity || "1"),
        totalPrice: getItemPrice(item) * parseInt(quantity || "1"),
        orderType: orderType
      }


      // Call real API
      // Build order item - ensure we only send packId OR productId, never both
      let orderItem: any
      if (pack) {
        // Ordering a pack - only send packId
        orderItem = {
          packId: parseInt(pack.id),
          quantity: orderData.quantity,
          unitPrice: getItemPrice(item).toString(),
          totalPrice: (orderData.totalPrice || 0).toString(),
        }
        console.log('🔵 Creating order for PACK:', pack.id, pack.name)
      } else if (product) {
        // Ordering a product - only send productId
        orderItem = {
          productId: parseInt(product.id),
          quantity: orderData.quantity,
          unitPrice: getItemPrice(item).toString(),
          totalPrice: (orderData.totalPrice || 0).toString(),
          selectedColor: selectedColor && 'availableColors' in product ? product.availableColors?.find((c: any) => c.hex === selectedColor)?.name : undefined
        }
        console.log('🟢 Creating order for PRODUCT:', product.id, product.name)
      } else {
        throw new Error('Neither pack nor product found')
      }

      const orderPayload = {
        total: orderData.totalPrice + (deliveryCost || 0),
        shippingCost: deliveryCost || 0,
        deliveryNom: data.lastName,
        deliveryPrenom: data.firstName,
        deliveryEmail: data.email,
        deliveryTelephone: data.phone.replace(/\D/g, ''), // Remove non-digits
        deliveryWilaya: data.wilaya,
        deliveryCommune: data.commune,
        deliveryAdresse: data.address,
        items: [orderItem]
      }

      // Debug log - verify payload structure
      console.log('📦 Order payload:', JSON.stringify(orderPayload, null, 2))
      console.log('📋 Order item details:', {
        hasPackId: !!orderItem.packId,
        hasProductId: !!orderItem.productId,
        packId: orderItem.packId,
        productId: orderItem.productId
      })

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        console.error('Order creation error:', errorData)
        throw new Error(errorData.message || 'Erreur lors de la création de la commande')
      }

      const result = await response.json()

      // Track Purchase event for Meta and TikTok pixels
      const price = getItemPrice(item)
      const qty = parseInt(quantity || "1")
      const orderTotal = (orderData.totalPrice || price * qty) + (deliveryCost || 0)
      trackPurchase({
        orderId: result?.orderNumber || result?.id,
        items: [
          {
            id: item.id,
            name: item.name,
            category: "category" in item ? (item as any).category : "Pack",
            price: price,
            quantity: qty,
          },
        ],
        total: orderTotal,
      })

      setOrderSuccess(true)
      toast.success(t("orderForm.orderSuccess"))

      // Automatically open orders page in new tab and download PDF
      // Add a small delay to ensure order is saved on backend
      setTimeout(() => {
        // Open orders page in new tab with search pre-filled
        openOrdersInNewTab(data.email, data.phone)
        // Also download PDF
        downloadOrdersPdf(data.email, data.phone)
      }, 1500)

      // Redirect after success
      setTimeout(() => {
        router.push("/commandes")
      }, 3000) 
    } catch (error) {
      toast.error(t("orderForm.errorCreatingOrder"))
    } finally {
      setLoading(false)
    }
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <ShoppingBag className="w-24 h-24 text-gray-400 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("orderForm.productNotFound")}</h1>
          <p className="text-xl text-gray-600 mb-8">{t("orderForm.productNotFoundDescription")}</p>
          <Button asChild className="btn-primary">
            <a href="/produits">{t("common.backToProducts")}</a>
          </Button>
        </motion.div>
      </div>
    )
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center bg-white p-12 rounded-2xl shadow-xl max-w-md"
        >
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("orderForm.orderSuccess")}</h1>
          <p className="text-gray-600 mb-8">{t("orderForm.orderSuccessDesc")}</p>
          <div className="space-y-3">
            <Button asChild className="w-full btn-primary">
              <a href="/commandes">{t("orderForm.viewOrders")}</a>
            </Button>
            <Button asChild variant="outline" className="w-full btn-white bg-transparent">
              <a href="/produits">{t("orderForm.backToProducts")}</a>
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t("orderForm.title")}</h1>
          <p className="text-gray-600">{t("orderForm.subtitle")}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900">
                <CardTitle className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                  <User className={`w-6 h-6 ${isRTL ? "ml-3" : "mr-3"}`} />
                  {t("orderForm.personalInfo")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">
                        {t("orderForm.firstName")} *
                      </Label>
                      <Input
                        id="firstName"
                        {...register("firstName")}
                        className="mt-1 form-input"
                        placeholder={t("orderForm.firstName")}
                      />
                      {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>}
                    </div>

                    <div>
                      <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">
                        {t("orderForm.lastName")} *
                      </Label>
                      <Input
                        id="lastName"
                        {...register("lastName")}
                        className="mt-1 form-input"
                        placeholder={t("orderForm.lastName")}
                      />
                      {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                        {t("orderForm.email")} *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        {...register("email")}
                        className="mt-1 form-input"
                        placeholder={t("orderForm.emailPlaceholder")}
                      />
                      {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                    </div>

                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                        {t("orderForm.phone")} *
                      </Label>
                      <Input id="phone" {...register("phone")} className="mt-1 form-input" placeholder={t("orderForm.phonePlaceholder")} />
                      {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div className={`flex items-center mb-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                    <MapPin className={`w-5 h-5 text-yellow-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                    <h3 className="text-lg font-semibold text-gray-900">{t("orderForm.deliveryInfo")}</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="wilaya" className="text-sm font-medium text-gray-700">
                        {t("orderForm.wilaya")} *
                      </Label>
                      <Select onValueChange={handleWilayaChange} value={selectedWilaya}>
                        <SelectTrigger className="mt-1 form-input">
                          <SelectValue placeholder={t("orderForm.selectWilaya")} />
                        </SelectTrigger>
                        <SelectContent>
                          {wilayas.map((wilaya, index) => (
                            <SelectItem key={`commander-wilaya-${wilaya.id || wilaya.code}-${index}`} value={wilaya.code}>
                              {wilaya.code} - {wilaya.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.wilaya && <p className="text-red-500 text-sm mt-1">{errors.wilaya.message}</p>}
                    </div>

                    <div>
                      <Label htmlFor="commune" className="text-sm font-medium text-gray-700">
                        {t("orderForm.commune")} *
                      </Label>
                      <Select onValueChange={(value) => setValue("commune", value)} disabled={!selectedWilaya}>
                        <SelectTrigger className="mt-1 form-input">
                          <SelectValue placeholder={t("orderForm.selectCommune")} />
                        </SelectTrigger>
                        <SelectContent>
                          {availableCommunes.map((commune, index) => (
                            <SelectItem key={`commander-commune-${selectedWilaya}-${commune}-${index}`} value={commune}>
                              {commune}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.commune && <p className="text-red-500 text-sm mt-1">{errors.commune.message}</p>}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="address" className="text-sm font-medium text-gray-700">
                      {t("orderForm.address")} *
                    </Label>
                    <Input
                      id="address"
                      {...register("address")}
                      className="mt-1 form-input"
                      placeholder={t("orderForm.addressPlaceholder")}
                    />
                    {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
                  </div>

                  <Button type="submit" disabled={loading} className="w-full btn-primary py-4 text-lg font-semibold">
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className={isRTL ? "ml-2" : "mr-2"} />
                        {t("orderForm.processing")}
                      </>
                    ) : (
                      <>
                        <CheckCircle className={`w-5 h-5 ${isRTL ? "ml-2" : "mr-2"}`} />
                        {orderType === "direct" ? t("orderForm.orderDirectly") : t("orderForm.placeOrder")}
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Product Summary */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-0 sticky top-8">
              <CardHeader className="bg-gradient-to-r from-gray-800 to-gray-900 text-white">
                <CardTitle className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                  <ShoppingBag className={`w-6 h-6 ${isRTL ? "ml-3" : "mr-3"}`} />
                  {orderType === "direct" ? t("orderForm.orderDirectly") : t("orderForm.addToCartFirst")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4 mb-6">
                  <div className={`flex items-center space-x-4 ${isRTL ? "space-x-reverse" : ""}`}>
                    <Image
                      src={item?.image || "/placeholder.svg"}
                      alt={item?.name || ""}
                      width={80}
                      height={80}
                      className="rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm">{item?.name}</h4>
                      <p className="text-gray-600 text-xs line-clamp-2">{item?.description}</p>
                      {selectedColor && (
                        <div className="flex items-center mt-2">
                          <span className="text-xs text-gray-600 mr-2">{t("common.colors")}:</span>
                          <div
                            className="w-4 h-4 rounded-full border border-gray-300"
                            style={{ backgroundColor: selectedColor }}
                            title={selectedColor}
                          />
                          <span className="text-xs text-gray-600 ml-2">{selectedColor}</span>
                        </div>
                      )}
                      {quantity && quantity !== "1" && (
                        <div className="mt-1">
                          <span className="text-xs text-gray-600">{t("common.quantity")}: {quantity}</span>
                        </div>
                      )}
                      {/* Delivery Company Information */}
                      <div className="mt-2">
                        <DeliveryCompanyDisplay 
                          deliveryCompany={item?.deliveryCompany}
                          className="text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="space-y-3">
                  <div className={`flex justify-between text-gray-600 ${isRTL ? "flex-row-reverse" : ""}`}>
                    <span>{t("common.price")}</span>
                    <div className={`flex flex-col items-end ${isRTL ? "items-start" : ""}`}>
                      {(product && product.hasPromotion && product.promotionalPrice) || 
                       (pack && pack.hasPromotion && pack.promotionalPrice) ? (
                        <>
                          <span className="line-through text-gray-400 text-sm">
                            {((product && product.price) || (pack && pack.packPrice) || 0).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                          </span>
                          <span className="text-red-600 font-semibold">
                            {getItemPrice(item).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                          </span>
                        </>
                      ) : (
                        <span>{getItemPrice(item).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA</span>
                      )}
                    </div>
                  </div>
                  {quantity && quantity !== "1" && (
                    <div className={`flex justify-between text-gray-600 ${isRTL ? "flex-row-reverse" : ""}`}>
                      <span>{t("common.quantity")}</span>
                      <span>{quantity}</span>
                    </div>
                  )}
                  {/* Delivery Price Display */}
                  <div className="space-y-2">
                    {selectedWilaya ? (
                      <DeliveryPriceDisplay
                        deliveryCost={deliveryCost}
                        loading={deliveryLoading}
                        error={deliveryError}
                        wilayaName={wilayas.find(w => w.code === selectedWilaya)?.name}
                        wilayaCode={selectedWilaya}
                        showDetails={true}
                        estimationMinDays={estimationMinDays}
                        estimationMaxDays={estimationMaxDays}
                        className="p-3 bg-gray-50 rounded-lg border"
                      />
                    ) : (
                      <div className={`flex justify-between text-gray-600 ${isRTL ? "flex-row-reverse" : ""}`}>
                        <span className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                          <Truck className={`w-4 h-4 ${isRTL ? "ml-2" : "mr-2"}`} />
                          {t("common.shipping")}
                        </span>
                        <span className="text-gray-500 font-medium">
                          {t("delivery.selectWilaya") as string}
                        </span>
                      </div>
                    )}
                  </div>
                  <Separator />
                  <div
                    className={`flex justify-between text-lg font-bold text-gray-900 ${isRTL ? "flex-row-reverse" : ""}`}
                  >
                    <span>{t("common.total")}</span>
                    <span>
                      {((getItemPrice(item) * parseInt(quantity || "1")) + (deliveryCost || 0)).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                    </span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                  <div className={`flex items-center text-sm text-gray-700 ${isRTL ? "flex-row-reverse" : ""}`}>
                    <CheckCircle className={`w-5 h-5 text-green-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                    <span>{t("orderForm.paymentOnDelivery")}</span>
                  </div>
                  <div className={`flex items-center text-sm text-gray-700 mt-2 ${isRTL ? "flex-row-reverse" : ""}`}>
{/*                     <Truck className={`w-5 h-5 text-blue-500 ${isRTL ? "ml-2" : "mr-2"}`} />
 */}{/*                     <span>{t("orders.deliveryTimeText") as string}</span>
 */}                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <OrderFormContent />
    </Suspense>
  )
}
