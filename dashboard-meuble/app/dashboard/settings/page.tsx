"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { updateSettings, fetchActiveSettings, type CompanySettings } from "@/lib/features/settings/settingsSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ModuleHeader } from "@/components/ui/modern-card"
import { Separator } from "@/components/ui/separator"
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
import { Store, MapPin, Phone, Mail, ImageIcon, Settings as SettingsIcon, Save, Upload, Trash2, Home, Star, AlertCircle, X, Sparkles, ShoppingCart } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { moduleColors } from "@/lib/moduleColors"
import { getHeroImages, uploadHeroImages, uploadHeroImage, deleteHeroImage, setHeroImageAsPrimary, type HeroImageDTO } from "@/lib/api/hero-image"

export default function SettingsPage() {
  const dispatch = useAppDispatch()
  const settings = useAppSelector((state) => state.settings.companySettings)
  const { toast } = useToast()

  const [formData, setFormData] = useState<CompanySettings>({
    id: 0,
    companyName: "",
    companyNameAr: "",
    subtitle: "",
    subtitleAr: "",
    showAddToCart: true,
    companyEmail: "",
    companyPhone: "",
    companyAddress: "",
    companyDescription: "",
    companyDescriptionAr: "",
    experienceYears: 0,
    supportHours: "",
    isActive: true,
  })

  const [heroImages, setHeroImages] = useState<HeroImageDTO[]>([])
  const [heroImageLoading, setHeroImageLoading] = useState(false)
  const [heroImageUploading, setHeroImageUploading] = useState(false)
  const [heroImageDeleting, setHeroImageDeleting] = useState<{ [key: number]: boolean }>({})
  const [selectedHeroFiles, setSelectedHeroFiles] = useState<File[]>([])
  const [heroPreviews, setHeroPreviews] = useState<string[]>([])
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [heroImageToDelete, setHeroImageToDelete] = useState<number | null>(null)

  useEffect(() => {
    dispatch(fetchActiveSettings())
  }, [dispatch])

  useEffect(() => {
    loadHeroImages()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (settings) {
      setFormData(settings)
    }
  }, [settings])

  const loadHeroImages = async () => {
    setHeroImageLoading(true)
    try {
      const images = await getHeroImages()
      setHeroImages(images)
    } catch (error: any) {
      // Silently handle error
    } finally {
      setHeroImageLoading(false)
    }
  }

  const handleHeroFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    // Validate files
    const validFiles: File[] = []
    const previews: string[] = []

    for (const file of files) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Erreur",
          description: `${file.name} n'est pas un fichier image`,
          variant: "destructive",
        })
        continue
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erreur",
          description: `${file.name} dépasse 5MB`,
          variant: "destructive",
        })
        continue
      }

      validFiles.push(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        previews.push(reader.result as string)
        if (previews.length === validFiles.length) {
          setHeroPreviews([...previews])
        }
      }
      reader.readAsDataURL(file)
    }

    setSelectedHeroFiles(validFiles)
    if (validFiles.length > 0) {
      // Load previews
      Promise.all(validFiles.map(file => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result as string)
          reader.readAsDataURL(file)
        })
      })).then(previewUrls => {
        setHeroPreviews(previewUrls)
      })
    }
  }

  const handleHeroUpload = async () => {
    if (selectedHeroFiles.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner au moins une image",
        variant: "destructive",
      })
      return
    }

    setHeroImageUploading(true)
    try {
      const setFirstAsPrimary = heroImages.length === 0
      const response = await uploadHeroImages(selectedHeroFiles, setFirstAsPrimary)
      setHeroImages(response.images)
      setSelectedHeroFiles([])
      setHeroPreviews([])
      toast({
        title: "Images hero téléchargées",
        description: `${response.imageCount} image(s) téléchargée(s) avec succès.`,
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Échec du téléchargement des images",
        variant: "destructive",
      })
    } finally {
      setHeroImageUploading(false)
    }
  }

  const handleHeroDelete = (id: number) => {
    setHeroImageToDelete(id)
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmDeleteHeroImage = async () => {
    if (!heroImageToDelete) return

    const id = heroImageToDelete
    setHeroImageDeleting(prev => ({ ...prev, [id]: true }))
    try {
      await deleteHeroImage(id)
      await loadHeroImages()
      toast({
        title: "Image hero supprimée",
        description: "L'image hero a été supprimée avec succès.",
      })
      setIsDeleteDialogOpen(false)
      setHeroImageToDelete(null)
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Échec de la suppression de l'image",
        variant: "destructive",
      })
    } finally {
      setHeroImageDeleting(prev => ({ ...prev, [id]: false }))
    }
  }

  const handleSetPrimary = async (id: number) => {
    try {
      await setHeroImageAsPrimary(id)
      await loadHeroImages()
      toast({
        title: "Image principale",
        description: "Image définie comme principale",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Échec de la modification",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(updateSettings({ id: formData.id, settings: formData }))
      .unwrap()
      .then(() => {
        toast({
          title: "Paramètres mis à jour",
          description: "Les paramètres de la boutique ont été mis à jour avec succès.",
        })
      })
      .catch((error) => {
        toast({
          title: "Erreur",
          description: error || "Impossible de mettre à jour les paramètres.",
          variant: "destructive",
        })
      })
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <ModuleHeader
        title="Paramètres"
        description="Gérez les informations de votre boutique"
        icon={SettingsIcon}
        gradient={moduleColors.settings.bg}
      />

      {/* Settings Form */}
      <Card className="border-2">
        <div className={`h-2 bg-gradient-to-r ${moduleColors.settings.bg}`} />
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${moduleColors.settings.bg}`}>
              <Store className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Informations de la boutique</CardTitle>
              <CardDescription className="text-xs text-muted-foreground/70">Mettez à jour les informations de votre boutique</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Store Name & Arabic Name */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="storeName" className="flex items-center gap-2 text-sm font-semibold">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <Store className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </div>
                  Nom de la boutique (Français)
                </Label>
                <Input
                  id="storeName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="h-12 rounded-xl border-2"
                  required
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="storeNameAr" className="flex items-center gap-2 text-sm font-semibold">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <Store className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </div>
                  Nom de la boutique (Arabe) / اسم المتجر
                </Label>
                <Input
                  id="storeNameAr"
                  dir="rtl"
                  value={formData.companyNameAr || ""}
                  onChange={(e) => setFormData({ ...formData, companyNameAr: e.target.value })}
                  placeholder="عمران للأثاث"
                  className="h-12 rounded-xl border-2"
                />
              </div>
            </div>

            {/* Subtitle French & Arabic */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="subtitle" className="flex items-center gap-2 text-sm font-semibold">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <Sparkles className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </div>
                  Sous-titre (Français)
                </Label>
                <Input
                  id="subtitle"
                  value={formData.subtitle || ""}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="Élégance et Confort"
                  className="h-12 rounded-xl border-2"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="subtitleAr" className="flex items-center gap-2 text-sm font-semibold">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <Sparkles className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </div>
                  Sous-titre (Arabe) / العنوان الفرعي
                </Label>
                <Input
                  id="subtitleAr"
                  dir="rtl"
                  value={formData.subtitleAr || ""}
                  onChange={(e) => setFormData({ ...formData, subtitleAr: e.target.value })}
                  placeholder="الأناقة والراحة"
                  className="h-12 rounded-xl border-2"
                />
              </div>
            </div>

            <Separator className="my-6" />

            {/* Description French & Arabic */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="description" className="flex items-center gap-2 text-sm font-semibold">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <ImageIcon className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </div>
                  Description (Français)
                </Label>
                <Input
                  id="description"
                  value={formData.companyDescription || ""}
                  onChange={(e) => setFormData({ ...formData, companyDescription: e.target.value })}
                  placeholder="Description de l'entreprise"
                  className="h-12 rounded-xl border-2"
                />
                <p className="text-xs text-muted-foreground ml-8">Description de votre entreprise</p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="descriptionAr" className="flex items-center gap-2 text-sm font-semibold">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <ImageIcon className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </div>
                  Description (Arabe) / وصف الشركة
                </Label>
                <Input
                  id="descriptionAr"
                  dir="rtl"
                  value={formData.companyDescriptionAr || formData.experienceDescriptionAr || ""}
                  onChange={(e) => setFormData({
                    ...formData,
                    companyDescriptionAr: e.target.value,
                    experienceDescriptionAr: e.target.value,
                  })}
                  placeholder="وصف الشركة والخدمات..."
                  className="h-12 rounded-xl border-2"
                />
                <p className="text-xs text-muted-foreground ml-8">وصف الشركة باللغة العربية</p>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Address */}
            <div className="space-y-3">
              <Label htmlFor="address" className="flex items-center gap-2 text-sm font-semibold">
                <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                  <MapPin className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                </div>
                Adresse
              </Label>
              <Input
                id="address"
                value={formData.companyAddress || ""}
                onChange={(e) => setFormData({ ...formData, companyAddress: e.target.value })}
                className="h-12 rounded-xl border-2"
                required
              />
            </div>

            <Separator className="my-6" />

            {/* Contact Information */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="phone" className="flex items-center gap-2 text-sm font-semibold">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <Phone className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </div>
                  Téléphone
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.companyPhone}
                  onChange={(e) => setFormData({ ...formData, companyPhone: e.target.value })}
                  className="h-12 rounded-xl border-2"
                  required
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="email" className="flex items-center gap-2 text-sm font-semibold">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <Mail className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </div>
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.companyEmail}
                  onChange={(e) => setFormData({ ...formData, companyEmail: e.target.value })}
                  className="h-12 rounded-xl border-2"
                  required
                />
              </div>
            </div>

            <Separator className="my-6" />

            {/* Storefront Display Settings: Show / Hide Add to Cart */}
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-5 bg-gradient-to-br from-slate-50/80 to-white dark:from-slate-900/60 dark:to-slate-900/20 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400">
                    <ShoppingCart className="h-6 w-6" />
                  </div>
                  <div>
                    <Label htmlFor="showAddToCart" className="text-base font-semibold cursor-pointer text-slate-900 dark:text-slate-100">
                      Bouton « Ajouter au panier »
                    </Label>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xl leading-relaxed">
                      Activez ou désactivez l'affichage du bouton &laquo;&nbsp;Ajouter au panier&nbsp;&raquo; sur tous les produits et packs de la boutique en ligne.
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        formData.showAddToCart !== false
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}>
                        {formData.showAddToCart !== false
                          ? "Activé : Affiché pour tous les packs et produits"
                          : "Désactivé : Masqué sur l'ensemble de la boutique (commande directe uniquement)"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 self-end sm:self-center">
                  <Switch
                    id="showAddToCart"
                    checked={formData.showAddToCart !== false}
                    onCheckedChange={(checked) => setFormData({ ...formData, showAddToCart: checked })}
                  />
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button type="submit" size="lg" className="gap-2">
                <Save className="h-4 w-4" />
                Enregistrer les modifications
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Preview Card */}
      <Card className="border-2 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
        <div className={`h-2 bg-gradient-to-r ${moduleColors.settings.bg}`} />
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${moduleColors.settings.bg}`}>
              <ImageIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Aperçu</CardTitle>
              <CardDescription className="text-xs text-muted-foreground/70">Informations de votre boutique</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className={`h-20 w-20 rounded-2xl bg-gradient-to-br ${moduleColors.settings.bg} flex items-center justify-center shadow-lg`}>
                <Store className="h-10 w-10 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-serif font-bold text-slate-900 dark:text-slate-50">{formData.companyName}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {formData.companyAddress}
                </p>
              </div>
            </div>
            <Separator />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-700/50">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800">
                  <Phone className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Téléphone</p>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">{formData.companyPhone}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-700/50">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800">
                  <Mail className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</p>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">{formData.companyEmail}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hero Image Section */}
      <Card className="border-2">
        <div className={`h-2 bg-gradient-to-r ${moduleColors.settings.bg}`} />
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${moduleColors.settings.bg}`}>
              <Home className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Images Hero (Page d'accueil)</CardTitle>
              <CardDescription className="text-xs text-muted-foreground/70">
                Gérez les images principales affichées sur la page d'accueil
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Current Hero Images Grid */}
            {heroImageLoading ? (
              <div className="flex items-center justify-center h-64 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <div className="text-sm text-muted-foreground">Chargement...</div>
              </div>
            ) : heroImages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {heroImages.map((image) => (
                  <div key={image.id} className="relative group">
                    <div className={`relative aspect-video overflow-hidden rounded-xl border-2 ${
                      image.isPrimary 
                        ? 'border-yellow-500 dark:border-yellow-400' 
                        : 'border-slate-200 dark:border-slate-700'
                    } bg-slate-100 dark:bg-slate-800`}>
                      <img
                        src={image.imageUrl}
                        alt={`Hero Image ${image.id}`}
                        className="w-full h-full object-cover"
                      />
                      {image.isPrimary && (
                        <div className="absolute top-2 left-2 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded">
                          Principale
                        </div>
                      )}
                      <div className="absolute top-2 right-2 flex gap-2">
                        {!image.isPrimary && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => handleSetPrimary(image.id)}
                            className="h-8 w-8 p-0"
                            title="Définir comme principale"
                          >
                            <Star className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => handleHeroDelete(image.id)}
                          disabled={heroImageDeleting[image.id]}
                          className="h-8 w-8 p-0"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 text-center">
                      Ordre: {image.sortOrder}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 bg-slate-100 dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600">
                <div className="text-center">
                  <ImageIcon className="h-12 w-12 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Aucune image hero</p>
                </div>
              </div>
            )}

            <Separator />

            {/* Upload Hero Images */}
            <div className="space-y-4">
              <Label htmlFor="heroImages" className="flex items-center gap-2 text-sm font-semibold">
                <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                  <Upload className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                </div>
                Télécharger des images hero (multiple)
              </Label>
              <div className="flex gap-4">
                <Input
                  id="heroImages"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleHeroFilesSelect}
                  className="h-12 rounded-xl border-2 flex-1"
                  disabled={heroImageUploading}
                />
                {selectedHeroFiles.length > 0 && (
                  <Button
                    type="button"
                    onClick={handleHeroUpload}
                    disabled={heroImageUploading}
                    size="lg"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    {heroImageUploading ? "Téléchargement..." : `Télécharger (${selectedHeroFiles.length})`}
                  </Button>
                )}
              </div>
              {heroPreviews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
                  {heroPreviews.map((preview, index) => (
                    <div key={index} className="relative aspect-video rounded-lg overflow-hidden border-2 border-slate-200 dark:border-slate-700 group">
                      <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          const newFiles = selectedHeroFiles.filter((_, i) => i !== index)
                          const newPreviews = heroPreviews.filter((_, i) => i !== index)
                          setSelectedHeroFiles(newFiles)
                          setHeroPreviews(newPreviews)
                        }}
                        className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow"
                        title="Supprimer cette image"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground ml-8">
                Formats acceptés: JPG, PNG, GIF, WebP, SVG. Taille maximum: 5MB par image. 
                Vous pouvez sélectionner plusieurs images à la fois.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hero Image Delete Confirmation Dialog */}
      <AlertDialog 
        open={isDeleteDialogOpen} 
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open)
          if (!open) {
            setHeroImageToDelete(null)
          }
        }}
      >
        <AlertDialogContent className="w-[95vw] sm:max-w-[450px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression de l'image hero
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. L'image hero sera définitivement supprimée et ne sera plus affichée sur la page d'accueil.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
            <AlertDialogCancel 
              className="w-full sm:w-auto border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800"
              onClick={() => {
                setIsDeleteDialogOpen(false)
                setHeroImageToDelete(null)
              }}
            >
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteHeroImage}
              disabled={heroImageToDelete ? heroImageDeleting[heroImageToDelete] : false}
              className="w-full sm:w-auto bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
            >
              {heroImageToDelete && heroImageDeleting[heroImageToDelete] ? "Suppression..." : "Supprimer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
