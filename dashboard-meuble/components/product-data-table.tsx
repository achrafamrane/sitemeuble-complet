import React, { useState } from "react"
import type { Product } from "@/lib/features/products/productsSlice"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Package, Star, Palette } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Pencil, Trash2, RefreshCw, X } from "lucide-react"

interface ProductDataTableProps {
  products: Product[]
  loading?: boolean
  viewMode?: 'card' | 'table'
  onView: (product: Product) => void
  onEdit: (product: Product) => void
  onDelete: (productId: number) => void
  onToggleStatus: (productId: number) => void
}

export function ProductDataTable({ 
  products, 
  loading = false,
  viewMode = 'table',
  onView,
  onEdit,
  onDelete,
  onToggleStatus
}: ProductDataTableProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")

  const filteredProducts = products.filter((product) => {
    const matchesSearch = !searchQuery || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = filterStatus === "all" ||
      (filterStatus === "active" && product.active !== false && product.inStock) ||
      (filterStatus === "inactive" && product.active === false) ||
      (filterStatus === "out_of_stock" && !product.inStock)
    
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (product: Product) => {
    if (!product.inStock) {
      return <Badge variant="destructive" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-red-600 to-rose-600">Rupture</Badge>
    }
    if (product.active === false) {
      return <Badge variant="secondary" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-slate-500 to-slate-600 text-white">Inactif</Badge>
    }
    return <Badge className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 font-bold shadow-md px-3 py-1">Actif</Badge>
  }

  if (loading && products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="h-12 w-12 rounded-full bg-muted animate-pulse"></div>
        <p className="text-sm text-muted-foreground">Chargement des produits...</p>
      </div>
    )
  }

  if (filteredProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="font-medium">Aucun produit trouvé</p>
          <p className="text-sm text-muted-foreground mt-1">
            {searchQuery || filterStatus !== "all" 
              ? "Aucun produit ne correspond à vos critères de recherche" 
              : "Commencez par ajouter un produit"}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, catégorie, description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 w-full"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-[190px] h-10">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="active">Actif</SelectItem>
            <SelectItem value="inactive">Inactif</SelectItem>
            <SelectItem value="out_of_stock">Rupture de stock</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Mobile Optimized Cards (always shown on < md screens, or when viewMode === 'card') */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 ${viewMode === 'card' ? 'block' : 'block md:hidden'}`}>
        {filteredProducts.map((product) => (
          <div 
            key={`mobile-prod-${product.id}`}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3"
          >
            {/* Header: Image + Basic Info */}
            <div className="flex items-start gap-3">
              <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 border border-slate-200 dark:border-slate-700 shadow-inner">
                {product.image && !product.image.includes('placeholder.svg') ? (
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = '/placeholder.svg'
                    }}
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Package className="h-7 w-7 text-slate-400" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1.5">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm sm:text-base line-clamp-1">
                    {product.name}
                  </h4>
                  <div 
                    className="cursor-pointer flex-shrink-0"
                    onClick={() => onToggleStatus(product.id)}
                    title="Cliquer pour changer le statut"
                  >
                    {getStatusBadge(product)}
                  </div>
                </div>

                <Badge variant="outline" className="text-xs px-2 py-0 mt-1 text-blue-700 dark:text-blue-300 bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800">
                  {product.category}
                </Badge>

                <div className="flex flex-wrap items-baseline gap-1.5 mt-2">
                  <span className="font-bold text-base sm:text-lg bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {product.price.toLocaleString()} DA
                  </span>
                  {product.discountPrice && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      Remise: {product.discountPrice.toLocaleString()} DA
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Middle: Colors & Rating */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500">
              <div className="flex items-center gap-1">
                {product.rating ? (
                  <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {product.rating}
                    <span className="text-slate-400 font-normal">({product.reviewCount || 0})</span>
                  </span>
                ) : (
                  <span>Aucun avis</span>
                )}
              </div>

              {product.availableColors && product.availableColors.length > 0 && (
                <div className="flex items-center gap-1">
                  <Palette className="h-3.5 w-3.5 text-slate-400" />
                  <div className="flex gap-1">
                    {product.availableColors.slice(0, 3).map((color, idx) => (
                      <div
                        key={`m-col-${product.id}-${idx}`}
                        className="w-3.5 h-3.5 rounded-full border border-white dark:border-slate-800 shadow-sm"
                        style={{ backgroundColor: color.hexCode }}
                        title={color.name}
                      />
                    ))}
                    {product.availableColors.length > 3 && (
                      <span className="text-[10px] text-slate-500 font-medium">
                        +{product.availableColors.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onView(product)}
                className="h-8 text-xs text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 border-blue-200 dark:border-blue-900"
              >
                <Eye className="h-3.5 w-3.5 mr-1" />
                Voir
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onEdit(product)}
                className="h-8 text-xs text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 border-amber-200 dark:border-amber-900"
              >
                <Pencil className="h-3.5 w-3.5 mr-1" />
                Modifier
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onDelete(product.id)}
                className="h-8 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 border-red-200 dark:border-red-900"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Suppr.
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Data Table (hidden on mobile, or when viewMode === 'card') */}
      <div className={`overflow-x-auto bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/20 dark:to-indigo-950/30 backdrop-blur-sm rounded-lg border border-slate-200 dark:border-slate-700 ${viewMode === 'card' ? 'hidden' : 'hidden md:block'}`}>
        <Table>
          <TableHeader>
            <TableRow className="bg-gradient-to-r from-yellow-400 via-yellow-200 to-white hover:from-yellow-500 hover:via-yellow-300 hover:to-yellow-50 border-0 shadow-lg">
              <TableHead className="font-bold text-slate-900 h-12">Nom</TableHead>
              <TableHead className="font-bold text-slate-900">Catégorie</TableHead>
              <TableHead className="font-bold text-slate-900">Prix</TableHead>
              <TableHead className="font-bold text-slate-900">Remise</TableHead>
              <TableHead className="font-bold text-slate-900 hidden md:table-cell">Original</TableHead>
              <TableHead className="font-bold text-slate-900">Note</TableHead>
              <TableHead className="font-bold text-slate-900 hidden lg:table-cell">Couleurs</TableHead>
              <TableHead className="font-bold text-slate-900">Statut</TableHead>
              <TableHead className="text-right font-bold text-slate-900">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product, index) => (
              <TableRow 
                key={product.id}
                className={`
                  hover:bg-gradient-to-r hover:from-blue-50 hover:via-indigo-50/50 hover:to-purple-50/30 
                  dark:hover:from-blue-950/30 dark:hover:via-indigo-950/20 dark:hover:to-purple-950/10
                  transition-all duration-200 group 
                  border-b border-slate-200/60 dark:border-slate-700/60
                  hover:border-blue-300 dark:hover:border-blue-700
                  hover:shadow-md hover:shadow-blue-100/50 dark:hover:shadow-blue-900/20
                  ${index % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-900/50'}
                `}
              >
                <TableCell className="font-medium whitespace-nowrap py-4">
                  <div className="flex items-center gap-3">
                    {product.image && !product.image.includes('placeholder.svg') ? (
                      <div className="h-12 w-12 rounded-lg overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex-shrink-0 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 group-hover:ring-blue-400 dark:group-hover:ring-blue-600 transition-all">
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-200"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = '/placeholder.svg'
                          }}
                        />
                      </div>
                    ) : (
                      <div className="h-12 w-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 flex-shrink-0">
                        <Package className="h-6 w-6 text-slate-400" />
                      </div>
                    )}
                    <span className="group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors font-semibold">{product.name}</span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4">
                  <Badge variant="outline" className="font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm">
                    {product.category}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap font-bold text-lg bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent py-4">
                  {product.price.toLocaleString()} DA
                </TableCell>
                <TableCell className="whitespace-nowrap py-4">
                  {product.discountPrice ? (
                    <div className="inline-flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded border border-green-200 dark:border-green-800">
                      <span className="text-green-700 dark:text-green-300 font-bold">
                        {product.discountPrice.toLocaleString()} DA
                      </span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap text-slate-600 dark:text-slate-400 py-4 text-sm hidden md:table-cell">
                  {product.originalPrice ? `${product.originalPrice.toLocaleString()} DA` : '-'}
                </TableCell>
                <TableCell className="whitespace-nowrap py-4">
                  {product.rating ? (
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-amber-500 fill-current" />
                      <span className="font-medium">{product.rating}</span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 hidden lg:table-cell">
                  {product.availableColors && product.availableColors.length > 0 ? (
                    <div className="flex gap-1.5 items-center">
                      <Palette className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                      <div className="flex gap-1">
                        {product.availableColors.slice(0, 3).map((color, index) => (
                          <div
                            key={`table-color-${product.id}-${index}`}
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
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap py-4">
                  <div
                    className="cursor-pointer inline-block transition-transform hover:scale-110 active:scale-95"
                    onClick={() => onToggleStatus(product.id)}
                  >
                    {getStatusBadge(product)}
                  </div>
                </TableCell>
                <TableCell className="text-right whitespace-nowrap py-4">
                  <div className="flex justify-end gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => onView(product)}
                      className="h-8 w-8 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 transition-all"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => onEdit(product)}
                      className="h-8 w-8 rounded-lg hover:bg-yellow-50 hover:text-yellow-600 dark:hover:bg-yellow-950 dark:hover:text-yellow-400 transition-all"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => onDelete(product.id)}
                      className="h-8 w-8 rounded-lg hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400 transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}