import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Eye, 
  Pencil, 
  Trash2, 
  Package, 
  Star,
  Palette,
  ShoppingCart
} from "lucide-react"
import type { Product } from "@/lib/features/products/productsSlice"

interface ProductCardProps {
  product: Product
  onView: (product: Product) => void
  onEdit: (product: Product) => void
  onDelete: (productId: number) => void
  onToggleStatus: (productId: number) => void
}

export function ProductCard({ 
  product, 
  onView, 
  onEdit, 
  onDelete, 
  onToggleStatus 
}: ProductCardProps) {
  const getStatusBadge = () => {
    if (!product.inStock) {
      return <Badge variant="destructive" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-red-600 to-rose-600">Rupture</Badge>
    }
    if (product.active === false) {
      return <Badge variant="secondary" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-slate-500 to-slate-600 text-white">Inactif</Badge>
    }
    return <Badge className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 font-bold shadow-md px-3 py-1">Actif</Badge>
  }

  return (
    <Card className="overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow">
      <CardHeader className="pb-2 bg-gradient-to-r from-primary/5 to-primary/10 dark:from-primary/10 dark:to-primary/20">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-bold truncate text-slate-900 dark:text-white">
              {product.name}
            </CardTitle>
            <CardDescription className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {product.category}
            </CardDescription>
          </div>
          <div className="ml-2 flex-shrink-0">
            {product.image && !product.image.includes('placeholder.svg') ? (
              <div className="h-12 w-12 rounded-lg overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex-shrink-0 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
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
              <div className="h-12 w-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                <Package className="h-6 w-6 text-slate-400" />
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-3">
        <div className="space-y-3">
          {/* Price Information */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-slate-900 dark:text-white">
              {product.price.toLocaleString()} DA
            </span>
            {product.discountPrice && (
              <span className="text-sm text-green-600 dark:text-green-400 line-through">
                {product.originalPrice?.toLocaleString()} DA
              </span>
            )}
          </div>
          
          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-amber-500 fill-current" />
              <span className="text-sm font-medium">{product.rating}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                ({product.reviewCount || 0} avis)
              </span>
            </div>
          )}
          
          {/* Color indicators */}
          {product.availableColors && product.availableColors.length > 0 && (
            <div className="flex items-center gap-2 p-2 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800/30 dark:to-slate-800/20 rounded-lg border border-slate-200 dark:border-slate-700">
              <Palette className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              <div className="flex gap-1.5">
                {product.availableColors.slice(0, 3).map((color, index) => (
                  <div
                    key={`color-${product.id}-${index}`}
                    className="w-4 h-4 rounded-full border border-white dark:border-slate-800 shadow-sm"
                    style={{ backgroundColor: color.hexCode }}
                    title={`${color.name} (${color.hexCode})`}
                  />
                ))}
                {product.availableColors.length > 3 && (
                  <span className="flex items-center justify-center w-4 h-4 rounded-full bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300">
                    +{product.availableColors.length - 3}
                  </span>
                )}
              </div>
            </div>
          )}
          
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <div onClick={() => onToggleStatus(product.id)} className="cursor-pointer">
              {getStatusBadge()}
            </div>
            
            {product.featured && (
              <Badge className="bg-amber-500 text-white text-xs">
                Vedette
              </Badge>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-1 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => onView(product)}
              className="flex-1 text-xs"
            >
              <Eye className="h-3 w-3 mr-1" />
              Détails
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onEdit(product)}
              className="flex-1 text-xs"
            >
              <Pencil className="h-3 w-3 mr-1" />
              Modifier
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onDelete(product.id)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 text-xs"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Suppr.
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}