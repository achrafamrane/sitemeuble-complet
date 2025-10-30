"use client"

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { fetchProducts, type Product } from "@/store/slices/productsSlice"
import type { RootState, AppDispatch } from "@/store/store"
import { CheckCircle2, XCircle, RefreshCw } from "lucide-react"

export default function TestPromotionsPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { items: products, loading } = useSelector((state: RootState) => state.products)
  const [productId, setProductId] = useState("")
  const [debugData, setDebugData] = useState<any>(null)
  const [debugLoading, setDebugLoading] = useState(false)

  useEffect(() => {
    if (products.length === 0) {
      dispatch(fetchProducts({ page: 0, size: 100, reset: true }))
    }
  }, [dispatch, products.length])

  const productsWithPromotions = products.filter(p => p.hasPromotion)
  const productsWithoutPromotions = products.filter(p => !p.hasPromotion)

  const fetchDebugData = async () => {
    if (!productId) return
    
    setDebugLoading(true)
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8089/api"
      const response = await fetch(`${API_URL}/promotions/debug/product/${productId}`)
      const data = await response.json()
      setDebugData(data)
      console.log('Debug data:', data)
    } catch (error) {
      console.error('Error fetching debug data:', error)
      setDebugData({ error: 'Failed to fetch debug data' })
    }
    setDebugLoading(false)
  }

  const calculatePercentage = (original: number, promotional: number) => {
    return ((original - promotional) / original * 100).toFixed(1)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🎯 Promotion System Test Page
          </h1>
          <p className="text-gray-600">
            Debug and verify promotion calculations for products
          </p>
        </div>

        {/* Backend Debug Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Backend Debug Tool</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <Input
                placeholder="Enter Product ID"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="flex-1"
              />
              <Button onClick={fetchDebugData} disabled={!productId || debugLoading}>
                {debugLoading ? <LoadingSpinner size="sm" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                Fetch Debug Data
              </Button>
            </div>

            {debugData && (
              <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto max-h-96">
                <pre>{JSON.stringify(debugData, null, 2)}</pre>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total Products</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">{products.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">With Promotions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">{productsWithPromotions.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Without Promotions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-gray-600">{productsWithoutPromotions.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Products with Promotions */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Products with Active Promotions ({productsWithPromotions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {productsWithPromotions.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No products with active promotions found
                  </p>
                ) : (
                  <div className="space-y-4">
                    {productsWithPromotions.map((product) => (
                      <div key={product.id} className="border border-green-200 bg-green-50 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                            <p className="text-sm text-gray-600">Product ID: {product.id}</p>
                          </div>
                          <Badge variant="destructive" className="ml-4">
                            {product.promotionType === 'PERCENTAGE' 
                              ? `${product.promotionDiscount}% OFF`
                              : `${product.promotionDiscount} DA OFF`
                            }
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">Original Price</p>
                            <p className="font-semibold text-gray-900">
                              {product.price.toLocaleString()} DA
                            </p>
                          </div>

                          <div>
                            <p className="text-gray-600">Promotion Type</p>
                            <p className="font-semibold text-gray-900">{product.promotionType}</p>
                          </div>

                          <div>
                            <p className="text-gray-600">Discount Amount</p>
                            <p className="font-semibold text-green-600">
                              -{product.promotionAmount?.toLocaleString()} DA
                            </p>
                          </div>

                          <div>
                            <p className="text-gray-600">Final Price</p>
                            <p className="font-semibold text-blue-600">
                              {product.promotionalPrice?.toLocaleString()} DA
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-green-200">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">
                              Total Savings: <span className="font-semibold text-green-600">
                                {product.promotionAmount?.toLocaleString()} DA
                              </span>
                            </span>
                            <span className="text-gray-600">
                              Discount Percentage: <span className="font-semibold text-green-600">
                                {calculatePercentage(product.price, product.promotionalPrice || 0)}%
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="mt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setProductId(product.id)
                              fetchDebugData()
                            }}
                          >
                            View Debug Info
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Products without Promotions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-gray-400" />
                  Products without Promotions ({productsWithoutPromotions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {productsWithoutPromotions.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    All products have promotions! 🎉
                  </p>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-auto">
                    {productsWithoutPromotions.slice(0, 10).map((product) => (
                      <div key={product.id} className="border border-gray-200 rounded-lg p-3 flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-gray-900">{product.name}</h4>
                          <p className="text-sm text-gray-600">
                            ID: {product.id} | Price: {product.price.toLocaleString()} DA
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setProductId(product.id)
                            fetchDebugData()
                          }}
                        >
                          Check
                        </Button>
                      </div>
                    ))}
                    {productsWithoutPromotions.length > 10 && (
                      <p className="text-center text-sm text-gray-500 pt-2">
                        ... and {productsWithoutPromotions.length - 10} more
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}

