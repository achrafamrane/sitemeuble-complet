"use client"

import { useSelector, useDispatch } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import type { RootState } from "@/store/store"
import { removeFromCart, updateQuantity, clearCart } from "@/store/slices/cartSlice"
import { Button } from "@/components/ui/button"
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react"
import { toast } from "sonner"
import { useTranslation } from "@/hooks/useTranslation"

export default function CartPage() {
  const dispatch = useDispatch()
  const { items, total, itemCount } = useSelector((state: RootState) => state.cart)
  const { t } = useTranslation()

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      dispatch(removeFromCart(productId))
      toast.success(t("cart.productRemoved") as string)
    } else {
      dispatch(updateQuantity({ id: productId, quantity: newQuantity }))
    }
  }

  const handleRemoveItem = (productId: string, productName: string) => {
    dispatch(removeFromCart(productId))
    toast.success(t("cart.itemRemoved", { productName }) as string)
  }

  const handleClearCart = () => {
    dispatch(clearCart())
    toast.success(t("cart.cartCleared") as string)
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <ShoppingBag className="w-24 h-24 text-gray-400 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("cart.empty") as string}</h1>
          <p className="text-xl text-gray-600 mb-8">{t("cart.emptyDescription") as string}</p>
          <Button asChild size="lg">
            <Link href="/produits">
              {t("common.discoverProducts") as string}
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </Button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              {t("cart.title") as string} ({t("common.productsCount", { count: itemCount }) as string})
            </h1>
            <Button
              variant="destructive"
              onClick={handleClearCart}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {t("cart.clearCart") as string}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                {items.map((item, index) => {
                  const itemId = item.type === "product" ? item.product?.id : item.pack?.id
                  const itemName = item.type === "product" ? item.product?.name : item.pack?.name
                  const itemDescription = item.type === "product" ? item.product?.description : item.pack?.description
                  const itemImage = item.type === "product" ? item.product?.image : item.pack?.image
                  const itemPrice = item.type === "product" ? item.product?.price : item.pack?.packPrice
                  
                  if (!itemId || !itemName) return null
                  
                  return (
                    <motion.div
                      key={itemId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      className="p-6 border-b border-gray-200 last:border-b-0"
                    >
                      <div className="flex items-center space-x-4">
                        <Image
                          src={itemImage || "/placeholder.svg"}
                          alt={itemName}
                          width={100}
                          height={100}
                          className="w-20 h-20 object-cover rounded-lg"
                        />

                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">{itemName}</h3>
                          <p className="text-gray-600 text-sm mb-2">{(itemDescription || '').substring(0, 100)}...</p>
                          {item.type === "product" && item.selectedColor && (
                            <div className="flex items-center mb-2">
                              <span className="text-gray-600 text-sm mr-2">{t("common.selectedColor") as string}:</span>
                              <span className="text-gray-600 text-sm font-medium">{item.selectedColor}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-xl font-bold text-gray-900">
                              {(itemPrice || 0).toLocaleString("fr-FR")} {t("common.currency") as string}
                            </span>

                            {/* Quantity Controls */}
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleQuantityChange(itemId, item.quantity - 1)}
                                className="w-8 h-8"
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="w-8 text-center font-semibold">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleQuantityChange(itemId, item.quantity + 1)}
                                className="w-8 h-8"
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-lg font-bold text-gray-900 mb-2">
                            {((itemPrice || 0) * item.quantity).toLocaleString("fr-FR")} {t("common.currency") as string}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveItem(itemId, itemName)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white rounded-lg shadow-md p-6 sticky top-8"
              >
                <h2 className="text-xl font-bold text-gray-900 mb-6">{t("checkout.orderSummary") as string}</h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {t("cart.subtotal") as string} ({t("common.productsCount", { count: itemCount }) as string})
                    </span>
                    <span className="font-semibold">
                      {total.toLocaleString("fr-FR")} {t("common.currency") as string}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t("cart.shipping") as string}</span>
                    <span className="font-semibold text-green-600">{t("cart.freeShipping") as string}</span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>{t("cart.total") as string}</span>
                      <span>
                        {total.toLocaleString("fr-FR")} {t("common.currency") as string}
                      </span>
                    </div>
                  </div>
                </div>

                <Button asChild size="lg" className="w-full mb-4">
                  <Link href="/finaliser-commande">
                    {t("cart.checkoutButton") as string}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>

                <Button asChild variant="outline" size="lg" className="w-full">
                  <Link href="/produits">{t("cart.continueShoppingButton") as string}</Link>
                </Button>

                <div className="mt-6 text-center">
                  <div className="flex items-center justify-center space-x-4 text-sm text-gray-600">
                    <span>✓ {t("checkout.paymentMethod") as string}</span>
                    <span>✓ {t("cart.freeShipping") as string}</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
