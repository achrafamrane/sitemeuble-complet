"use client"

import React, { useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import type { RootState, AppDispatch } from "@/store/store"
import { createOrder } from "@/store/slices/ordersSlice"
import { clearCart } from "@/store/slices/cartSlice"
import { useWilayas } from "@/hooks/useWilayas"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ShoppingBag, CreditCard, Truck, CheckCircle, User, MapPin, MessageCircle } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"
import { useTranslation } from "@/hooks/useTranslation"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import DeliveryPriceDisplay from "@/components/ui/DeliveryPriceDisplay"
import useDeliveryPrice from "@/hooks/useDeliveryPrice"
import { useClientService } from "@/hooks/useClientService"
import { downloadOrdersPdf, openOrdersInNewTab } from "@/lib/utils"
import { trackInitiateCheckout, trackPurchase, getAdTrackingPayload } from "@/lib/pixel"

export default function CheckoutPage() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const { items, total, itemCount } = useSelector((state: RootState) => state.cart)
  const { loading } = useSelector((state: RootState) => state.orders)
  const { t, language } = useTranslation()
  const isRTL = language === "ar"
  const { wilayas, loadWilayas } = useWilayas()

  const [selectedWilaya, setSelectedWilaya] = useState("")
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [createdOrderNumber, setCreatedOrderNumber] = useState("")
  const [redirectCountdown, setRedirectCountdown] = useState(3)

  const { clientService } = useClientService()
  const storePhoneRaw = (clientService?.phone || "").replace(/\D/g, "")
  const formattedStorePhone =
    storePhoneRaw.startsWith("0") && storePhoneRaw.length === 10
      ? "213" + storePhoneRaw.substring(1)
      : storePhoneRaw

  // Track InitiateCheckout when checkout page loads with items
  const hasTrackedCheckout = React.useRef(false)
  React.useEffect(() => {
    if (items.length > 0 && !hasTrackedCheckout.current) {
      hasTrackedCheckout.current = true
      trackInitiateCheckout({
        items: items.map((item) => ({
          id: (item.type === "product" ? item.product?.id : item.pack?.id) || "",
          name: (item.type === "product" ? item.product?.name : item.pack?.name) || "",
          category: item.type === "product" ? item.product?.category : "Pack",
          price: (item.type === "product" ? item.product?.price : item.pack?.packPrice) || 0,
          quantity: item.quantity,
        })),
        total,
      })
    }
  }, [items, total])

  // Get product IDs and pack IDs for delivery price calculation
  const productIds = items
    .filter(item => item.type === "product" && item.product?.id)
    .map(item => parseInt(item.product!.id))
  
  const packIds = items
    .filter(item => item.type === "pack" && item.pack?.id)
    .map(item => parseInt(item.pack!.id))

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

  // Load wilayas on component mount
  React.useEffect(() => {
    loadWilayas()
  }, [loadWilayas])

  const orderSchema = React.useMemo(() => z.object({
    fullName: z.string().min(2, "Veuillez entrer votre nom et prénom"),
    contact: z.string().min(5, "Veuillez entrer votre email ou téléphone"),
    wilaya: z.string().min(1, t("validation.wilayaRequired") as string),
    adresse: z.string().min(5, t("validation.addressMin") as string),
  }), [t])

  type OrderFormData = z.infer<typeof orderSchema>

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
  })

  // Update wilaya and calculate delivery cost
  const handleWilayaChange = (wilayaCode: string) => {
    setSelectedWilaya(wilayaCode)
    setValue("wilaya", wilayaCode)

    // Calculate delivery cost when wilaya changes
    if (wilayaCode && (productIds.length > 0 || packIds.length > 0)) {
      calculateDeliveryCost(wilayaCode, productIds, packIds)
    }
  }

  const onSubmit = async (data: OrderFormData) => {
    if (items.length === 0) {
      toast.error(t("checkout.cartEmptyError") as string)
      return
    }

    try {
      // Extract nom and prenom
      const nameParts = data.fullName.trim().split(/\s+/)
      const lastName = nameParts[0] || "Client"
      const firstName = nameParts.slice(1).join(" ") || lastName

      // Extract email and phone from contact
      const isEmail = data.contact.includes("@")
      const email = isEmail ? data.contact.trim() : ""
      const phone = isEmail ? "" : data.contact.replace(/[^\d+]/g, '')

      const addressPayload = {
        nom: lastName,
        prenom: firstName,
        email: email,
        telephone: phone,
        wilaya: data.wilaya,
        commune: "",
        adresse: data.adresse,
      }

      const result = await dispatch(
        createOrder({
          items,
          total: total + (deliveryCost || 0),
          address: addressPayload,
          adTracking: getAdTrackingPayload(),
        }),
      ).unwrap()

      // Track Purchase event for Meta and TikTok pixels
      const orderTotal = total + (deliveryCost || 0)
      trackPurchase({
        orderId: (result as any)?.orderNumber || (result as any)?.id,
        items: items.map((item) => ({
          id: (item.type === "product" ? item.product?.id : item.pack?.id) || "",
          name: (item.type === "product" ? item.product?.name : item.pack?.name) || "",
          category: item.type === "product" ? item.product?.category : "Pack",
          price: (item.type === "product" ? item.product?.price : item.pack?.packPrice) || 0,
          quantity: item.quantity,
        })),
        total: orderTotal,
      })

      const orderNum = (result as any)?.orderNumber || (result as any)?.id
      if (orderNum) {
        setCreatedOrderNumber(String(orderNum))
      }
      dispatch(clearCart())
      setOrderSuccess(true)
      toast.success(t("checkout.orderSuccessTitle") as string)

      // Automatically open orders page in new tab and download PDF
      // Add a small delay to ensure order is saved on backend
      setTimeout(() => {
        // Open orders page in new tab with search pre-filled
        openOrdersInNewTab(email, phone)
        // Also download PDF
        downloadOrdersPdf(email, phone)
      }, 1500)

      // Start countdown and redirect to orders page after 1 second
      setRedirectCountdown(1)
      const countdownInterval = setInterval(() => {
        setRedirectCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownInterval)
            router.push("/commandes")
            return 0
          }
          return prev - 1
        })
      }, 2000)
    } catch (error) {
      console.error('❌ Order creation failed:', error)
      toast.error(t("checkout.errorCreatingOrder") as string)
    }
  }

  if (items.length === 0 && !orderSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <ShoppingBag className="w-24 h-24 text-gray-400 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("cart.empty") as string}</h1>
          <p className="text-xl text-gray-600 mb-8">{t("cart.emptyDescription") as string}</p>
          <Button asChild className="btn-primary">
            <a href="/produits">{t("common.discoverProducts") as string}</a>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("checkout.orderSuccessTitle") as string}</h1>
          <p className="text-gray-600 mb-4">{t("checkout.orderSuccessMessage") as string}</p>
          <p className="text-sm text-gray-500 mb-6">
            {t("checkout.redirectingToOrders") as string} {redirectCountdown > 0 && `(${redirectCountdown}s)`}
          </p>
          <div className="space-y-3">
            {formattedStorePhone && (
              <a
                href={`https://wa.me/${formattedStorePhone}?text=${encodeURIComponent(
                  `Bonjour, je viens de passer la commande ${createdOrderNumber ? '#' + createdOrderNumber : ''} sur votre site.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-medium text-white bg-[#25D366] hover:bg-[#20bd5a] transition-all shadow-md"
              >
                <MessageCircle className="w-5 h-5" />
                <span>{isRTL ? "متابعة الطلب عبر واتساب" : "Suivre ma commande sur WhatsApp"}</span>
              </a>
            )}
            <Button asChild className="w-full btn-primary">
              <a href="/commandes">{t("checkout.viewOrders") as string}</a>
            </Button>
            <Button asChild variant="outline" className="w-full bg-transparent">
              <a href="/produits">{t("cart.continueShoppingButton") as string}</a>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t("checkout.title") as string}</h1>
          <p className="text-gray-600">{t("checkout.subtitle") as string}</p>
        </motion.div>

        {/* Debug component - remove this after fixing */}
        {/* <div className="mb-8">
          <WilayasDebug />
        </div> */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900">
                <CardTitle className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                  <User className={`w-6 h-6 ${isRTL ? "ml-3" : "mr-3"}`} />
                  {t("orderForm.personalInfo", "Informations personnelles") as string}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Informations personnelles */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="fullName" className="text-sm font-medium text-gray-700">
                        {t("orderForm.fullName", "Nom et Prénom") as string} *
                      </Label>
                      <Input
                        id="fullName"
                        {...register("fullName")}
                        className="mt-1 border-gray-200 focus:border-yellow-400 focus:ring-yellow-400"
                        placeholder={t("orderForm.fullNamePlaceholder", "Votre nom et prénom (ex. Mohamed Benali)") as string}
                      />
                      {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>}
                    </div>

                    <div>
                      <Label htmlFor="contact" className="text-sm font-medium text-gray-700">
                        {t("orderForm.contact", "Email ou Téléphone") as string} *
                      </Label>
                      <Input
                        id="contact"
                        {...register("contact")}
                        className="mt-1 border-gray-200 focus:border-yellow-400 focus:ring-yellow-400"
                        placeholder={t("orderForm.contactPlaceholder", "0550 12 34 56 ou contact@example.com") as string}
                      />
                      {errors.contact && <p className="text-red-500 text-sm mt-1">{errors.contact.message}</p>}
                    </div>
                  </div>

                  <Separator className="my-6" />

                  {/* Informations de livraison */}
                  <div className={`flex items-center mb-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                    <MapPin className={`w-5 h-5 text-yellow-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                    <h3 className="text-lg font-semibold text-gray-900">
                      {t("orderForm.deliveryInfo", "Informations de livraison") as string}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="wilaya" className="text-sm font-medium text-gray-700">
                        {t("orderForm.wilaya", "Wilaya") as string} *
                      </Label>
                      <Select onValueChange={handleWilayaChange} value={selectedWilaya}>
                        <SelectTrigger className="mt-1 border-gray-200 focus:border-yellow-400">
                          <SelectValue placeholder={t("checkout.selectWilaya", "Sélectionner une wilaya") as string} />
                        </SelectTrigger>
                        <SelectContent>
                          {wilayas.map((wilaya, index) => (
                            <SelectItem key={`checkout-wilaya-${wilaya.id || wilaya.code}-${index}`} value={wilaya.code}>
                              {wilaya.code} - {wilaya.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.wilaya && <p className="text-red-500 text-sm mt-1">{errors.wilaya.message}</p>}
                    </div>

                    <div>
                      <Label htmlFor="adresse" className="text-sm font-medium text-gray-700">
                        {t("orderForm.address", "Adresse complète") as string} *
                      </Label>
                      <Input
                        id="adresse"
                        {...register("adresse")}
                        className="mt-1 border-gray-200 focus:border-yellow-400 focus:ring-yellow-400"
                        placeholder={t("orderForm.addressPlaceholder", "Numéro, rue, quartier...") as string}
                      />
                      {errors.adresse && <p className="text-red-500 text-sm mt-1">{errors.adresse.message}</p>}
                    </div>
                  </div>

                  <Button type="submit" disabled={loading} className="w-full btn-primary py-4 text-lg font-semibold">
                    {loading ? t("checkout.processing") as string : t("checkout.confirmOrder") as string}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-0 sticky top-8">
              <CardHeader className="bg-gradient-to-r from-gray-800 to-gray-900 text-white">
                <CardTitle className="flex items-center">
                  <ShoppingBag className="w-6 h-6 mr-3" />
                  {t("checkout.orderSummary") as string}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4 mb-6">
                  {items.map((item, index) => {
                    // Handle both products and packs
                    const itemId = item.type === "product" ? item.product?.id : item.pack?.id
                    const itemName = item.type === "product" ? item.product?.name : item.pack?.name
                    const itemImage = item.type === "product" ? item.product?.image : item.pack?.image
                    const itemPrice = item.type === "product" ? item.product?.price : item.pack?.packPrice
                    
                    if (!itemId || !itemName) return null
                    
                    return (
                      <div key={`${item.type}-${itemId}-${index}`} className="flex items-center space-x-4">
                        <Image
                          src={itemImage || "/placeholder.svg"}
                          alt={itemName}
                          width={60}
                          height={60}
                          className="rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 text-sm">{itemName}</h4>
                          <p className="text-gray-600 text-sm">
                            {t("common.quantity") as string}: {item.quantity}
                          </p>
                          {item.type === "product" && item.selectedColor && (
                            <div className="flex items-center mt-1">
                              <span className="text-gray-600 text-sm mr-2">{t("common.selectedColor") as string}:</span>
                              <span className="text-gray-600 text-sm font-medium">{item.selectedColor}</span>
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {((itemPrice || 0) * item.quantity).toLocaleString("fr-FR")} {t("common.currency") as string}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <Separator className="my-6" />

                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>
                      {t("cart.subtotal") as string} ({t("common.productsCount", { count: itemCount }) as string})
                    </span>
                    <span>
                      {total.toLocaleString("fr-FR")} {t("common.currency") as string}
                    </span>
                  </div>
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
                        estimationMinDays={estimationMinDays ?? undefined}
                        estimationMaxDays={estimationMaxDays ?? undefined}
                        className="p-3 bg-gray-50 rounded-lg border"
                      />
                    ) : (
                      <div className="flex justify-between text-gray-600">
                        <span className="flex items-center">
                          <Truck className="w-4 h-4 mr-2" />
                          {t("cart.shipping") as string}
                        </span>
                        <span className="text-gray-500 font-medium">
                          {t("delivery.selectWilaya") as string}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* Delivery Company Information */}
                  <div className="flex justify-between items-center text-gray-600">
                    <span className="text-sm">
                      {t("common.deliveryCompany") as string}
                    </span>
                    <div className="text-sm">
                      {(() => {
                        // Find first product with delivery company info
                        const firstProduct = items.find(item => 
                          item.type === "product" && item.product?.deliveryCompany
                        )
                        return firstProduct?.product?.deliveryCompany ? (
                          <DeliveryCompanyDisplay 
                            deliveryCompany={firstProduct.product.deliveryCompany}
                            className="text-blue-600 font-medium"
                          />
                        ) : (
                          <span className="text-gray-500">{t("common.notAvailable") as string}</span>
                        )
                      })()}
                    </div>
                  </div>
                  
                  <Separator />
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>{t("cart.total") as string}</span>
                    <span>
                      {(total + (deliveryCost || 0)).toLocaleString("fr-FR")} {t("common.currency") as string}
                    </span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-center text-sm text-gray-700">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                    <span>{String(t("checkout.paymentMethod"))}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-700 mt-2">
                    <Truck className="w-5 h-5 text-blue-500 mr-2" />
                    {/* <span>{t("orders.deliveryTimeText") as string}</span> */}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
