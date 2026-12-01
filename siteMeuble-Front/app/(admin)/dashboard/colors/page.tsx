"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import {
  fetchProductColors,
  createProductColor,
  updateProductColor,
  deleteProductColor,
  fetchColorsByProductId,
  clearColors,
  type ProductColor,
  type ProductColorCreate,
} from "@/lib/features/colors/colorsSlice"
import { fetchProducts } from "@/lib/features/products/productsSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ModernCard, StatCard, ModuleHeader } from "@/components/ui/modern-card"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Loader2, Palette, Package, Filter, Search, ImageIcon, AlertCircle } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { moduleColors } from "@/lib/moduleColors"
import Image from "next/image"

export default function ColorsPage() {
  const dispatch = useAppDispatch()
  const { items: colors, loading, error } = useAppSelector((state) => state.colors)
  const { items: products } = useAppSelector((state) => state.products)
  const { toast } = useToast()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingColor, setEditingColor] = useState<ProductColor | null>(null)
  const [colorToDelete, setColorToDelete] = useState<number | null>(null)
  const [filterProductId, setFilterProductId] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const [formData, setFormData] = useState({
    name: "",
    hex: "#000000",
    productId: "",
  })

  useEffect(() => {
    dispatch(fetchProductColors())
    dispatch(fetchProducts({}))
  }, [dispatch])

  useEffect(() => {
    if (error) {
      toast({
        title: "Erreur",
        description: error,
        variant: "destructive",
      })
    }
  }, [error, toast])

  const handleFilterChange = (value: string) => {
    setFilterProductId(value)
    if (value === "all") {
      dispatch(fetchProductColors())
    } else {
      dispatch(fetchColorsByProductId(Number(value)))
    }
  }

  const filteredColors = colors.filter((c) => {
    const matchesProduct = filterProductId === "all" || c.product?.id === Number(filterProductId)
    const matchesSearch = searchQuery === "" || 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.hex.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getProductName(c.product?.id).toLowerCase().includes(searchQuery.toLowerCase())
    return matchesProduct && matchesSearch
  })

  const totalPages = Math.ceil(filteredColors.length / pageSize)
  const paginatedColors = filteredColors.slice(page * pageSize, (page + 1) * pageSize)

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize)
    setPage(0)
  }

  const getProductName = (productId?: number) => {
    if (!productId) return "Produit inconnu"
    const product = products.find((p) => p.id === productId)
    return product?.name || `Produit #${productId}`
  }

  const getProductImage = (productId?: number) => {
    if (!productId) return null
    const product = products.find((p) => p.id === productId)
    return product?.image || null
  }

  const handleOpenDialog = (color?: ProductColor) => {
    if (color) {
      setEditingColor(color)
      setFormData({
        name: color.name,
        hex: color.hex,
        productId: color.product?.id?.toString() || "",
      })
    } else {
      setEditingColor(null)
      setFormData({
        name: "",
        hex: "#000000",
        productId: "",
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.productId) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un produit",
        variant: "destructive",
      })
      return
    }

    const colorData: ProductColorCreate = {
      name: formData.name,
      hex: formData.hex,
      product: {
        id: Number(formData.productId),
      },
    }

    try {
      if (editingColor) {
        await dispatch(updateProductColor({ id: editingColor.id, color: colorData })).unwrap()
        toast({
          title: "Couleur mise à jour",
          description: "La couleur a été mise à jour avec succès.",
        })
      } else {
        await dispatch(createProductColor(colorData)).unwrap()
        toast({
          title: "Couleur ajoutée",
          description: "La nouvelle couleur a été ajoutée avec succès.",
        })
      }
      setIsDialogOpen(false)
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Une erreur est survenue",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (colorToDelete) {
      try {
        await dispatch(deleteProductColor(colorToDelete)).unwrap()
        toast({
          title: "Couleur supprimée",
          description: "La couleur a été supprimée avec succès.",
        })
        setIsDeleteDialogOpen(false)
        setColorToDelete(null)
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer la couleur",
          variant: "destructive",
        })
      }
    }
  }

  const colorsByProduct = colors.reduce((acc, color) => {
    const productId = color.product?.id || 0
    if (!acc[productId]) {
      acc[productId] = []
    }
    acc[productId].push(color)
    return acc
  }, {} as Record<number, ProductColor[]>)

  const uniqueProducts = Object.keys(colorsByProduct).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Couleurs des Produits</h1>
          <p className="text-muted-foreground">Gérez les couleurs disponibles pour vos produits</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} disabled={loading}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une couleur
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] sm:max-w-lg p-4 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl font-bold">{editingColor ? "Modifier la couleur" : "Ajouter une couleur"}</DialogTitle>
              <DialogDescription className="text-xs sm:text-sm">
                {editingColor ? "Modifiez les informations de la couleur" : "Ajoutez une nouvelle couleur"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="product">Produit *</Label>
                <Select
                  value={formData.productId}
                  onValueChange={(value) => setFormData({ ...formData, productId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un produit" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id.toString()}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Nom de la couleur *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Bleu Marine, Chêne Clair..."
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hex">Code Couleur (Hexadécimal) *</Label>
                <div className="flex gap-2">
                  <Input
                    id="hex"
                    type="text"
                    value={formData.hex}
                    onChange={(e) => setFormData({ ...formData, hex: e.target.value })}
                    placeholder="#000000"
                    pattern="^#[0-9A-Fa-f]{6}$"
                    required
                  />
                  <Input
                    type="color"
                    value={formData.hex}
                    onChange={(e) => setFormData({ ...formData, hex: e.target.value })}
                    className="w-16 h-10 p-1 cursor-pointer"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Format: #RRGGBB (ex: #FF5733)
                </p>
              </div>

              <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingColor ? "Mettre à jour" : "Ajouter"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {!loading && colors.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="overflow-hidden border-purple-100 hover:border-purple-300 transition-all hover:shadow-lg group">
            <div className="h-1 bg-gradient-to-r from-purple-500 to-violet-600" />
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Couleurs</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
                    {filteredColors.length}
                  </h3>
                </div>
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                  <Palette className="h-4 w-4 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="overflow-hidden border-blue-100 hover:border-blue-300 transition-all hover:shadow-lg group">
            <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Produits</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {uniqueProducts}
                  </h3>
                </div>
                <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                  <Package className="h-4 w-4 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="border-none shadow-xl bg-gradient-to-br from-background via-background to-primary/5">
        <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-primary/10 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Liste des couleurs
              </CardTitle>
              <CardDescription className="mt-1 text-xs text-muted-foreground/70">
                Gérez les couleurs de vos produits
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/20">
              <span className="font-bold text-primary text-lg">{filteredColors.length}</span>
              <span className="text-sm text-muted-foreground">couleurs</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 bg-gradient-to-b from-transparent to-muted/20">
          <div className="p-6">
            <div className="mb-4 flex flex-col gap-4 md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom, code couleur ou produit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterProductId} onValueChange={handleFilterChange}>
                <SelectTrigger className="w-full md:w-[250px]">
                  <SelectValue placeholder="Filtrer par produit" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px] overflow-y-auto">
                  <SelectItem value="all">Tous les produits</SelectItem>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id.toString()}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Chargement des couleurs...</p>
              </div>
            ) : paginatedColors.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                  <Palette className="h-8 w-8 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <p className="font-medium">Aucune couleur trouvée</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {searchQuery || filterProductId !== "all" ? "Essayez un autre filtre" : "Ajoutez une couleur pour commencer"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/20 dark:to-indigo-950/30 backdrop-blur-sm rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-yellow-400 via-yellow-200 to-white hover:from-yellow-500 hover:via-yellow-300 hover:to-yellow-50 border-0 shadow-lg">
                      <TableHead className="font-bold text-slate-900 h-12">Aperçu</TableHead>
                      <TableHead className="font-bold text-slate-900">Image Produit</TableHead>
                      <TableHead className="font-bold text-slate-900">Nom</TableHead>
                      <TableHead className="font-bold text-slate-900">Code</TableHead>
                      <TableHead className="font-bold text-slate-900">Produit</TableHead>
                      <TableHead className="text-right font-bold text-slate-900">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedColors.map((color, index) => (
                      <TableRow
                        key={color.id}
                        className={`
                          hover:bg-gradient-to-r hover:from-blue-50 hover:via-indigo-50/50 hover:to-purple-50/30 
                          dark:hover:from-blue-950/30 dark:hover:via-indigo-950/20 dark:hover:to-purple-950/10
                          transition-all duration-300 group 
                          border-b border-slate-200/60 dark:border-slate-700/60
                          hover:border-blue-300 dark:hover:border-blue-700
                          hover:shadow-md hover:shadow-blue-100/50 dark:hover:shadow-blue-900/20
                          ${index % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-900/50'}
                        `}
                      >
                        <TableCell className="py-4">
                          <div
                            className="w-12 h-12 rounded-xl border-2 border-slate-300 dark:border-slate-700 shadow-sm ring-2 ring-transparent group-hover:ring-blue-400 transition-all"
                            style={{ backgroundColor: color.hex }}
                            title={color.hex}
                          />
                        </TableCell>
                        <TableCell className="py-4">
                          {getProductImage(color.product?.id) ? (
                            <div className="relative w-16 h-16 rounded-lg overflow-hidden border-2 border-slate-200 dark:border-slate-700 shadow-sm group-hover:border-blue-300 dark:group-hover:border-blue-600 transition-all">
                              <Image
                                src={getProductImage(color.product?.id)!}
                                alt={getProductName(color.product?.id)}
                                fill
                                className="object-cover"
                                sizes="64px"
                              />
                            </div>
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center">
                              <ImageIcon className="h-6 w-6 text-slate-400" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-bold text-foreground py-4">{color.name}</TableCell>
                        <TableCell className="py-4">
                          <code className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md font-mono text-sm">
                            {color.hex}
                          </code>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge variant="outline" className="font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm">
                            <Package className="h-3 w-3 mr-1" />
                            {getProductName(color.product?.id)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right py-4">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(color)}
                              className="h-9 w-9 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 transition-all"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setColorToDelete(color.id)
                                setIsDeleteDialogOpen(true)
                              }}
                              className="h-9 w-9 rounded-lg hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400 transition-all"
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
            )}

            {filteredColors.length > 0 && (
              <div className="border-t border-primary/10 bg-gradient-to-r from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-900 dark:via-blue-950/30 dark:to-indigo-950/20 backdrop-blur-sm px-6 py-5 rounded-b-lg mt-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Affichage</span>
                    <div className="px-3 py-1.5 bg-gradient-to-r from-yellow-100 to-yellow-50 dark:from-yellow-900/50 dark:to-yellow-800/50 rounded-full border border-yellow-200 dark:border-yellow-800 shadow-sm">
                      <span className="font-bold text-yellow-700 dark:text-yellow-300">
                        {page * pageSize + 1} - {Math.min((page + 1) * pageSize, filteredColors.length)}
                      </span>
                    </div>
                    <span className="text-muted-foreground">sur</span>
                    <div className="px-3 py-1.5 bg-gradient-to-r from-yellow-100 to-yellow-50 dark:from-yellow-900/50 dark:to-yellow-800/50 rounded-full border border-yellow-200 dark:border-yellow-800 shadow-sm">
                      <span className="font-bold text-yellow-700 dark:text-yellow-300">{filteredColors.length}</span>
                    </div>
                    <span className="text-muted-foreground">couleurs</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-3 py-1.5 border border-slate-200 dark:border-slate-700 shadow-sm">
                      <span className="text-sm text-muted-foreground whitespace-nowrap">Par page:</span>
                      <Select value={pageSize.toString()} onValueChange={(value) => handlePageSizeChange(Number(value))}>
                        <SelectTrigger className="w-[75px] h-8 border-yellow-200 dark:border-yellow-800 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900 hover:from-yellow-100 hover:to-yellow-200 dark:hover:from-yellow-900 dark:hover:to-yellow-800 transition-all shadow-sm hover:shadow-md font-medium text-yellow-700 dark:text-yellow-300">
                          <SelectValue placeholder="Par page" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5</SelectItem>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="20">20</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-2 py-1.5 border border-slate-200 dark:border-slate-700 shadow-md">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 0}
                        className="h-9 px-5 font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
                      >
                        Précédent
                      </Button>
                      <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-yellow-100 via-yellow-50 to-white dark:from-yellow-900/60 dark:via-yellow-800/40 dark:to-yellow-900/60 rounded-lg border-2 border-yellow-300 dark:border-yellow-700 shadow-sm">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Page</span>
                        <span className="text-lg font-bold text-yellow-700 dark:text-yellow-300 min-w-[24px] text-center">{page + 1}</span>
                        <span className="text-sm font-medium text-slate-400 dark:text-slate-500">/</span>
                        <span className="text-lg font-semibold text-slate-700 dark:text-slate-300">{totalPages || 1}</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page >= totalPages - 1}
                        className="h-9 px-5 font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
                      >
                        Suivant
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-[450px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. La couleur sera définitivement supprimée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
            <AlertDialogCancel className="w-full sm:w-auto border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800">Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="w-full sm:w-auto bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

