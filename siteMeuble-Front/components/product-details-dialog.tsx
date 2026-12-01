import React from "react"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Package, 
  Star, 
  Palette, 
  Ruler, 
  Banknote,
  Tag,
  ShoppingCart
} from "lucide-react"
import type { Product } from "@/lib/features/products/productsSlice"

interface ProductDetailsDialogProps {
  product: Product | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProductDetailsDialog({ 
  product, 
  open, 
  onOpenChange 
}: ProductDetailsDialogProps) {
  if (!product) return null

  const getStatusBadge = () => {
    if (!product.inStock) {
      return <Badge variant="destructive" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-red-600 to-rose-600">Rupture de stock</Badge>
    }
    if (product.active === false) {
      return <Badge variant="secondary" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-slate-500 to-slate-600 text-white">Inactif</Badge>
    }
    return <Badge className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 font-bold shadow-md px-3 py-1">Actif</Badge>
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Package className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
            <span className="truncate">Détails du produit #{product.id}</span>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Informations complètes du produit
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Product Header */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-center sm:items-start text-center sm:text-left">
            <div className="flex-shrink-0">
              {product.image && !product.image.includes('placeholder.svg') ? (
                <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-lg overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex-shrink-0 border-2 border-slate-200 dark:border-slate-700 shadow-md">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = '/placeholder.svg'
                    }}
                  />
                </div>
              ) : (
                <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center border-2 border-slate-200 dark:border-slate-700 shadow-md">
                  <Package className="h-10 w-10 sm:h-12 sm:w-12 text-slate-400" />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white break-words">{product.name}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{product.category}</p>
              
              <div className="flex flex-wrap items-center gap-2 mt-3">
                {getStatusBadge()}
                
                {product.featured && (
                  <Badge className="bg-amber-500 text-white">
                    Produit en vedette
                  </Badge>
                )}
                
                {product.inStock ? (
                  <Badge variant="outline" className="border-green-500 text-green-600 dark:text-green-400">
                    En stock
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-red-500 text-red-600 dark:text-red-400">
                    Rupture de stock
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-4 mt-4">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">
                  {product.price.toLocaleString()} DA
                </div>
                
                {product.discountPrice && (
                  <div className="flex items-center gap-2">
                    <span className="text-lg text-green-600 dark:text-green-400 line-through">
                      {product.originalPrice?.toLocaleString()} DA
                    </span>
                    <Badge className="bg-green-500 text-white text-xs">
                      -{Math.round(((product.originalPrice! - product.discountPrice) / product.originalPrice!) * 100)}%
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <Separator />
          
          {/* Product Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Informations générales
              </h3>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</p>
                  <p className="text-sm mt-1 text-slate-600 dark:text-slate-400">{product.description || '-'}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Condition de paiement</p>
                  <p className="text-sm mt-1 text-slate-600 dark:text-slate-400">
                    {product.conditionPaiement === 'APRES_LIVRAISON' ? 'Paiement après livraison' :
                     product.conditionPaiement === 'AVANT_LIVRAISON' ? 'Paiement avant livraison' :
                     product.conditionPaiement === 'SUR_COMMANDE' ? 'Paiement sur commande' : '-'}
                  </p>
                </div>
                
                {product.deliveryCompany && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Entreprise de livraison</p>
                    <p className="text-sm mt-1 text-slate-600 dark:text-slate-400">{product.deliveryCompany}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Ruler className="h-4 w-4" />
                Caractéristiques
              </h3>
              
              <div className="space-y-3">
                {product.dimensions && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Dimensions</p>
                    <p className="text-sm mt-1 text-slate-600 dark:text-slate-400">{product.dimensions}</p>
                  </div>
                )}
                
                {product.material && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Matériau</p>
                    <p className="text-sm mt-1 text-slate-600 dark:text-slate-400">{product.material}</p>
                  </div>
                )}
                
                {product.style && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Style</p>
                    <p className="text-sm mt-1 text-slate-600 dark:text-slate-400">{product.style}</p>
                  </div>
                )}
                
                {product.doorsDrawers && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Portes/Tiroirs</p>
                    <p className="text-sm mt-1 text-slate-600 dark:text-slate-400">{product.doorsDrawers}</p>
                  </div>
                )}
                
                {product.wardrobeType && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Type d'armoire</p>
                    <p className="text-sm mt-1 text-slate-600 dark:text-slate-400">{product.wardrobeType}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Ratings */}
          {(product.rating || product.reviewCount) && (
            <>
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  Évaluations
                </h3>
                
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 text-amber-500 fill-current" />
                    <span className="text-lg font-bold">{product.rating || '0.0'}</span>
                    <span className="text-slate-500 dark:text-slate-400">/ 5</span>
                  </div>
                  
                  <div>
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      {product.reviewCount || 0} avis
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
          
          {/* Colors */}
          {product.availableColors && product.availableColors.length > 0 && (
            <>
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Couleurs disponibles
                </h3>
                
                <div className="flex flex-wrap gap-2 mt-3">
                  {product.availableColors.map((color, index) => (
                    <div key={index} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2">
                      <div
                        className="h-5 w-5 rounded-full border border-white dark:border-slate-800 shadow-sm"
                        style={{ backgroundColor: color.hexCode }}
                      />
                      <span className="text-sm font-medium">{color.name}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">({color.hexCode})</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
          
          {/* Features */}
          {product.features && product.features.length > 0 && (
            <>
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Caractéristiques
                </h3>
                
                <ul className="mt-3 space-y-2">
                  {Array.isArray(product.features) ? (
                    product.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0"></span>
                        <span className="text-sm text-slate-600 dark:text-slate-400">{feature}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-slate-600 dark:text-slate-400">{product.features}</li>
                  )}
                </ul>
              </div>
            </>
          )}
          
          {/* Specifications */}
          {product.specifications && (
            <>
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Spécifications</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{product.specifications}</p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}