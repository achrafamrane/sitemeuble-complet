"use client"

import type React from "react"
import { useState, useEffect, useMemo, useCallback } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import {
  fetchClientServices,
  createClientService,
  updateClientService,
  deleteClientService,
  activateClientService,
  deactivateClientService,
  type ClientService,
} from "@/lib/features/client-service/clientServiceSlice"
import { API_CONFIG } from "@/lib/api/config"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Plus,
  Pencil,
  Trash2,
  Power,
  PowerOff,
  Search,
  Building2,
  MapPin,
  Phone,
  Mail,
  Clock,
  Calendar,
  ImageIcon,
  Globe,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  Music,
  Award,
  Upload,
  X,
  AlertCircle,
  Star,
  ShoppingCart,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { uploadHeroImages, getHeroImages, deleteHeroImage, setHeroImageAsPrimary, type HeroImageDTO } from "@/lib/api/hero-image"
import Image from "next/image"

export default function ClientServicePage() {
  const dispatch = useAppDispatch()
  const { items: services, loading, error } = useAppSelector((state) => state.clientService)
  const { toast } = useToast()

  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<ClientService | null>(null)
  const [serviceToDelete, setServiceToDelete] = useState<number | null>(null)
  const [isHeroImageDeleteDialogOpen, setIsHeroImageDeleteDialogOpen] = useState(false)
  const [heroImageToDelete, setHeroImageToDelete] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    companyName: "",
    companyNameAr: "",
    subtitle: "",
    subtitleAr: "",
    address: "",
    phone: "",
    email: "",
    workingDays: "",
    workingHours: "",
    logoUrl: "",
    logoAltText: "",
    experienceYears: "",
    experienceDescription: "",
    experienceDescriptionAr: "",
    facebookUrl: "",
    instagramUrl: "",
    twitterUrl: "",
    linkedinUrl: "",
    youtubeUrl: "",
    tiktokUrl: "",
    websiteUrl: "",
    showAddToCart: true,
    active: true,
  })

  const [uploadingImage, setUploadingImage] = useState(false)
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>("")
  
  // Hero image upload state
  const [selectedHeroFiles, setSelectedHeroFiles] = useState<File[]>([])
  const [heroPreviews, setHeroPreviews] = useState<string[]>([])
  const [heroImageUploading, setHeroImageUploading] = useState(false)
  const [existingHeroImages, setExistingHeroImages] = useState<HeroImageDTO[]>([])
  const [heroImageLoading, setHeroImageLoading] = useState(false)
  const [heroImageDeleting, setHeroImageDeleting] = useState<{ [key: number]: boolean }>({})

  // Fetch services on mount
  useEffect(() => {
    dispatch(fetchClientServices())
  }, [dispatch])

  // Debounce search query to avoid unnecessary filtering
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Show error toast if there's an error
  useEffect(() => {
    if (error) {
      toast({
        title: "Erreur",
        description: error,
        variant: "destructive",
      })
    }
  }, [error, toast])

  // Memoize filtered services to prevent unnecessary recalculations
  const filteredServices = useMemo(() => 
    services.filter((service) => {
      const query = debouncedSearchQuery.toLowerCase()
      return (
        service.companyName.toLowerCase().includes(query) ||
        service.email.toLowerCase().includes(query) ||
        service.phone.includes(debouncedSearchQuery)
      )
    }),
    [services, debouncedSearchQuery]
  )

  // Memoize active services count
  const activeServices = useMemo(() => 
    services.filter((s) => s.active).length,
    [services]
  )

  // Memoize loadHeroImages function
  const loadHeroImages = useCallback(async () => {
    setHeroImageLoading(true)
    try {
      const images = await getHeroImages()
      setExistingHeroImages(images)
    } catch (error: any) {
      setExistingHeroImages([])
    } finally {
      setHeroImageLoading(false)
    }
  }, [])

  const handleOpenDialog = useCallback((service?: ClientService) => {
    // Une seule entreprise autorisée : si une entreprise existe déjà et qu'on essaie d'en ajouter une nouvelle
    if (!service && services.length >= 1) {
      toast({
        title: "Action non autorisée",
        description: "Une seule entreprise est autorisée. Vous pouvez modifier l'entreprise existante.",
        variant: "destructive",
      })
      return
    }

    // Don't load hero images here - let the dialog onOpenChange handle it
    // This prevents blocking the UI and makes opening dialog instant

    if (service) {
      setEditingService(service)
      setFormData({
        companyName: service.companyName,
        companyNameAr: service.companyNameAr || "",
        subtitle: service.subtitle || "",
        subtitleAr: service.subtitleAr || "",
        address: service.address,
        phone: service.phone,
        email: service.email,
        workingDays: service.workingDays,
        workingHours: service.workingHours,
        logoUrl: service.logoUrl || "",
        logoAltText: service.logoAltText || "",
        experienceYears: service.experienceYears?.toString() || "",
        experienceDescription: service.experienceDescription || "",
        experienceDescriptionAr: service.experienceDescriptionAr || "",
        facebookUrl: service.facebookUrl || "",
        instagramUrl: service.instagramUrl || "",
        twitterUrl: service.twitterUrl || "",
        linkedinUrl: service.linkedinUrl || "",
        youtubeUrl: service.youtubeUrl || "",
        tiktokUrl: service.tiktokUrl || "",
        websiteUrl: service.websiteUrl || "",
        showAddToCart: service.showAddToCart !== false,
        active: service.active,
      })
      setImagePreviewUrl(service.logoUrl || "")
    } else {
      setEditingService(null)
      setFormData({
        companyName: "",
        companyNameAr: "",
        subtitle: "",
        subtitleAr: "",
        address: "",
        phone: "",
        email: "",
        workingDays: "",
        workingHours: "",
        logoUrl: "",
        logoAltText: "",
        experienceYears: "",
        experienceDescription: "",
        experienceDescriptionAr: "",
        facebookUrl: "",
        instagramUrl: "",
        twitterUrl: "",
        linkedinUrl: "",
        youtubeUrl: "",
        tiktokUrl: "",
        websiteUrl: "",
        showAddToCart: true,
        active: true,
      })
      setImagePreviewUrl("")
    }
    setSelectedImageFile(null)
    setSelectedHeroFiles([])
    setHeroPreviews([])
    setIsDialogOpen(true)
  }, [services, toast])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()

    if (!editingService && services.length >= 1) {
      toast({
        title: "Action impossible",
        description: "Une seule entreprise est autorisée. Vous pouvez modifier l'entreprise existante.",
        variant: "destructive",
      })
      return
    }

    try {
      let logoUrl = formData.logoUrl

      // Upload image if a new file was selected
      if (selectedImageFile) {
        setUploadingImage(true)
        
        try {
          const uploadFormData = new FormData()
          uploadFormData.append('file', selectedImageFile)

          const response = await fetch(`${API_CONFIG.BASE_URL}/api/upload/logo`, {
            method: 'POST',
            body: uploadFormData,
          })

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(errorData.error || 'Upload failed')
          }

          const data = await response.json()
          logoUrl = data.url
        } finally {
          setUploadingImage(false)
        }
      }

      const serviceData = {
        companyName: formData.companyName,
        companyNameAr: formData.companyNameAr || undefined,
        subtitle: formData.subtitle || undefined,
        subtitleAr: formData.subtitleAr || undefined,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        workingDays: formData.workingDays,
        workingHours: formData.workingHours,
        logoUrl: logoUrl || undefined,
        logoAltText: formData.logoAltText || undefined,
        experienceYears: formData.experienceYears ? parseInt(formData.experienceYears) : undefined,
        experienceDescription: formData.experienceDescription || undefined,
        experienceDescriptionAr: formData.experienceDescriptionAr || undefined,
        facebookUrl: formData.facebookUrl || undefined,
        instagramUrl: formData.instagramUrl || undefined,
        twitterUrl: formData.twitterUrl || undefined,
        linkedinUrl: formData.linkedinUrl || undefined,
        youtubeUrl: formData.youtubeUrl || undefined,
        tiktokUrl: formData.tiktokUrl || undefined,
        websiteUrl: formData.websiteUrl || undefined,
        showAddToCart: formData.showAddToCart,
        active: formData.active,
      }

      if (editingService) {
        await dispatch(updateClientService({ id: editingService.id, service: serviceData })).unwrap()
        toast({
          title: "Service client mis à jour",
          description: "Les informations ont été mises à jour avec succès.",
        })
        
        // Upload hero images if any were selected
        if (selectedHeroFiles.length > 0) {
          setHeroImageUploading(true)
          try {
            const setFirstAsPrimary = existingHeroImages.length === 0 // Set first as primary only if no existing images
            const response = await uploadHeroImages(selectedHeroFiles, setFirstAsPrimary)
            await loadHeroImages() // Reload hero images
            toast({
              title: "Images hero téléchargées",
              description: `${response.imageCount} image(s) hero téléchargée(s) avec succès.`,
            })
            setSelectedHeroFiles([])
            setHeroPreviews([])
          } catch (error: any) {
            toast({
              title: "Avertissement",
              description: error.message || "Le service a été mis à jour mais les images hero n'ont pas pu être téléchargées. Vous pouvez les télécharger depuis les paramètres.",
              variant: "destructive",
            })
          } finally {
            setHeroImageUploading(false)
          }
        }
      } else {
        await dispatch(createClientService(serviceData)).unwrap()
        toast({
          title: "Service client ajouté",
          description: "Le nouveau service client a été ajouté avec succès.",
        })
        
        // Upload hero images if any were selected
        if (selectedHeroFiles.length > 0) {
          setHeroImageUploading(true)
          try {
            const setFirstAsPrimary = true // Set first image as primary
            const response = await uploadHeroImages(selectedHeroFiles, setFirstAsPrimary)
            await loadHeroImages() // Reload hero images
            toast({
              title: "Images hero téléchargées",
              description: `${response.imageCount} image(s) hero téléchargée(s) avec succès.`,
            })
            setSelectedHeroFiles([])
            setHeroPreviews([])
          } catch (error: any) {
            toast({
              title: "Avertissement",
              description: error.message || "Le service a été créé mais les images hero n'ont pas pu être téléchargées. Vous pouvez les télécharger depuis les paramètres.",
              variant: "destructive",
            })
          } finally {
            setHeroImageUploading(false)
          }
        }
      }
      setIsDialogOpen(false)
      setSelectedImageFile(null)
      setImagePreviewUrl("")
      // Refresh services list
      dispatch(fetchClientServices())
    } catch (error: any) {
      setUploadingImage(false)
      toast({
        title: "Erreur",
        description: error.message || error || "Une erreur est survenue.",
        variant: "destructive",
      })
    }
  }, [formData, selectedImageFile, editingService, selectedHeroFiles, existingHeroImages, dispatch, loadHeroImages, toast])

  const handleDelete = useCallback(async () => {
    if (serviceToDelete) {
      try {
        await dispatch(deleteClientService(serviceToDelete)).unwrap()
        toast({
          title: "Service supprimé",
          description: "Le service client a été supprimé avec succès.",
          variant: "destructive",
        })
        setIsDeleteDialogOpen(false)
        setServiceToDelete(null)
        // Refresh services list
        dispatch(fetchClientServices())
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer le service.",
          variant: "destructive",
        })
      }
    }
  }, [serviceToDelete, dispatch, toast])

  const handleToggleStatus = useCallback(async (id: number, currentStatus: boolean) => {
    try {
      if (currentStatus) {
        await dispatch(deactivateClientService(id)).unwrap()
        toast({
          title: "Service désactivé",
          description: "Le service client a été désactivé.",
        })
      } else {
        await dispatch(activateClientService(id)).unwrap()
        toast({
          title: "Service activé",
          description: "Le service client a été activé.",
        })
      }
      // Refresh services list
      dispatch(fetchClientServices())
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de changer le statut.",
        variant: "destructive",
      })
    }
  }, [dispatch, toast])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un fichier image valide.",
        variant: "destructive",
      })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erreur",
        description: "L'image ne doit pas dépasser 5 Mo.",
        variant: "destructive",
      })
      return
    }

    // Store file and create preview
    setSelectedImageFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreviewUrl(reader.result as string)
    }
    reader.readAsDataURL(file)
    
    setFormData(prev => ({ 
      ...prev, 
      logoAltText: prev.logoAltText || file.name
    }))
  }

  const handleRemoveLogo = () => {
    setFormData({ ...formData, logoUrl: "" })
    setSelectedImageFile(null)
    setImagePreviewUrl("")
    toast({
      title: "Logo supprimé",
      description: "Le logo a été supprimé.",
    })
  }

  const handleHeroFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    // Validate files
    const validFiles: File[] = []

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
    }

    setSelectedHeroFiles(validFiles)
    
    // Load previews
    if (validFiles.length > 0) {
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

  const handleRemoveHeroImage = (index: number) => {
    const newFiles = selectedHeroFiles.filter((_, i) => i !== index)
    const newPreviews = heroPreviews.filter((_, i) => i !== index)
    setSelectedHeroFiles(newFiles)
    setHeroPreviews(newPreviews)
  }

  const handleDeleteExistingHeroImage = useCallback((id: number) => {
    setHeroImageToDelete(id)
    setIsHeroImageDeleteDialogOpen(true)
  }, [])

  const handleConfirmDeleteHeroImage = useCallback(async () => {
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
      setIsHeroImageDeleteDialogOpen(false)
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
  }, [heroImageToDelete, loadHeroImages, toast])

  const handleSetPrimaryHeroImage = useCallback(async (id: number) => {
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
  }, [loadHeroImages, toast])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-balance">Service Client</h1>
          <p className="text-muted-foreground mt-1">
            Gérez les informations de votre service client et entreprise
          </p>
        </div>
        <div className="flex items-center gap-3">
          {services.length >= 1 && (
            <p className="text-xs text-muted-foreground hidden sm:block">
              (1 entreprise autorisée au maximum)
            </p>
          )}
          <Dialog 
            open={isDialogOpen} 
            onOpenChange={(open) => {
              if (open && !editingService && services.length >= 1) {
                return
              }
              setIsDialogOpen(open)
              if (open) {
                // Load hero images only when dialog opens (lazy load)
                loadHeroImages().catch(() => {})
              } else {
                // Clear hero images when dialog closes
                setSelectedHeroFiles([])
                setHeroPreviews([])
                setExistingHeroImages([])
                setEditingService(null)
                setImagePreviewUrl("")
                setSelectedImageFile(null)
              }
            }}
          >
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()} 
                className="gap-2"
                disabled={services.length >= 1}
                title={services.length >= 1 ? "Une seule entreprise est autorisée. Vous pouvez modifier celle existante." : undefined}
              >
                <Plus className="h-4 w-4" />
                Nouveau Service
              </Button>
            </DialogTrigger>
          <DialogContent className="w-[95vw] sm:max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl font-bold">
                {editingService ? "Modifier le service client" : "Nouveau service client"}
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm">
                Remplissez les informations de votre service client
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Company Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Informations de l'entreprise
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Nom de l'entreprise (Français) *</Label>
                    <Input
                      id="companyName"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      required
                      placeholder="Amrane Meuble"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyNameAr">Nom de l'entreprise (Arabe) / اسم الشركة</Label>
                    <Input
                      id="companyNameAr"
                      dir="rtl"
                      value={formData.companyNameAr}
                      onChange={(e) => setFormData({ ...formData, companyNameAr: e.target.value })}
                      placeholder="عمران للأثاث"
                    />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="subtitle">Sous-titre (Français)</Label>
                    <Input
                      id="subtitle"
                      value={formData.subtitle}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      placeholder="Élégance et Confort"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subtitleAr">Sous-titre (Arabe) / العنوان الفرعي</Label>
                    <Input
                      id="subtitleAr"
                      dir="rtl"
                      value={formData.subtitleAr}
                      onChange={(e) => setFormData({ ...formData, subtitleAr: e.target.value })}
                      placeholder="الأناقة والراحة"
                    />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="experienceYears">Années d'expérience</Label>
                    <Input
                      id="experienceYears"
                      type="number"
                      value={formData.experienceYears}
                      onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                      placeholder="20"
                      min="0"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Adresse *</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                    placeholder="123 Rue Example, Alger 16000"
                    rows={2}
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="experienceDescription">Description de l'expérience (Français)</Label>
                    <Textarea
                      id="experienceDescription"
                      value={formData.experienceDescription}
                      onChange={(e) => setFormData({ ...formData, experienceDescription: e.target.value })}
                      placeholder="Décrivez votre expertise et expérience..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="experienceDescriptionAr">Description de l'expérience (Arabe) / وصف الخبرة</Label>
                    <Textarea
                      id="experienceDescriptionAr"
                      dir="rtl"
                      value={formData.experienceDescriptionAr}
                      onChange={(e) => setFormData({ ...formData, experienceDescriptionAr: e.target.value })}
                      placeholder="نقدم أرقى وأحدث التصاميم لراحتكم..."
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Coordonnées
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Téléphone *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                      placeholder="+213 555 123 456"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      placeholder="contact@example.com"
                    />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="workingDays">Jours de travail *</Label>
                    <Input
                      id="workingDays"
                      value={formData.workingDays}
                      onChange={(e) => setFormData({ ...formData, workingDays: e.target.value })}
                      required
                      placeholder="Lundi-Vendredi"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="workingHours">Heures de travail *</Label>
                    <Input
                      id="workingHours"
                      value={formData.workingHours}
                      onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                      required
                      placeholder="08:00-17:00"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Logo */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Logo
                </h3>
                
                {/* Image Upload */}
                <div className="space-y-2">
                  <Label htmlFor="logoUpload">Télécharger une image</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="logoUpload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="cursor-pointer"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => document.getElementById('logoUpload')?.click()}
                      disabled={uploadingImage}
                      title="Sélectionner une image"
                    >
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Formats acceptés: JPG, PNG, SVG, WebP (max 5 Mo)
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Ou</span>
                  </div>
                </div>

                {/* URL Input */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="logoUrl">URL du logo</Label>
                    <Input
                      id="logoUrl"
                      value={formData.logoUrl}
                      onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                      placeholder="https://example.com/logo.png"
                      disabled={uploadingImage}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="logoAltText">Texte alternatif</Label>
                    <Input
                      id="logoAltText"
                      value={formData.logoAltText}
                      onChange={(e) => setFormData({ ...formData, logoAltText: e.target.value })}
                      placeholder="Logo de l'entreprise"
                    />
                  </div>
                </div>

                {/* Logo Preview */}
                {(imagePreviewUrl || formData.logoUrl) && (
                  <div className="p-4 border rounded-lg bg-muted/50">
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-sm text-muted-foreground">Aperçu du logo:</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleRemoveLogo}
                        className="h-6 w-6"
                        title="Supprimer le logo"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-4">
                      <Image
                        src={imagePreviewUrl || formData.logoUrl || "/placeholder.svg"}
                        alt={formData.logoAltText || "Logo preview"}
                        width={80}
                        height={80}
                        className="w-20 h-20 object-cover rounded-full border-2 border-border"
                        unoptimized
                      />
                      <div className="text-sm text-muted-foreground">
                        <p className="font-medium text-foreground mb-1">Logo {selectedImageFile ? 'sélectionné' : 'chargé'}</p>
                        <p className="text-xs">
                          {selectedImageFile
                            ? `Fichier: ${selectedImageFile.name} (${(selectedImageFile.size / 1024).toFixed(0)} Ko)`
                            : formData.logoUrl.startsWith(API_CONFIG.BASE_URL) 
                            ? 'Image téléchargée sur le serveur' 
                            : formData.logoUrl.startsWith('data:')
                            ? 'Image en base64'
                            : 'Image depuis URL externe'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Social Media */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Réseaux sociaux
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="websiteUrl" className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Site web
                    </Label>
                    <Input
                      id="websiteUrl"
                      type="url"
                      value={formData.websiteUrl}
                      onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                      placeholder="https://www.example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="facebookUrl" className="flex items-center gap-2">
                      <Facebook className="h-4 w-4" />
                      Facebook
                    </Label>
                    <Input
                      id="facebookUrl"
                      type="url"
                      value={formData.facebookUrl}
                      onChange={(e) => setFormData({ ...formData, facebookUrl: e.target.value })}
                      placeholder="https://facebook.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagramUrl" className="flex items-center gap-2">
                      <Instagram className="h-4 w-4" />
                      Instagram
                    </Label>
                    <Input
                      id="instagramUrl"
                      type="url"
                      value={formData.instagramUrl}
                      onChange={(e) => setFormData({ ...formData, instagramUrl: e.target.value })}
                      placeholder="https://instagram.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitterUrl" className="flex items-center gap-2">
                      <Twitter className="h-4 w-4" />
                      Twitter
                    </Label>
                    <Input
                      id="twitterUrl"
                      type="url"
                      value={formData.twitterUrl}
                      onChange={(e) => setFormData({ ...formData, twitterUrl: e.target.value })}
                      placeholder="https://twitter.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedinUrl" className="flex items-center gap-2">
                      <Linkedin className="h-4 w-4" />
                      LinkedIn
                    </Label>
                    <Input
                      id="linkedinUrl"
                      type="url"
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                      placeholder="https://linkedin.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="youtubeUrl" className="flex items-center gap-2">
                      <Youtube className="h-4 w-4" />
                      YouTube
                    </Label>
                    <Input
                      id="youtubeUrl"
                      type="url"
                      value={formData.youtubeUrl}
                      onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                      placeholder="https://youtube.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tiktokUrl" className="flex items-center gap-2">
                      <Music className="h-4 w-4" />
                      TikTok
                    </Label>
                    <Input
                      id="tiktokUrl"
                      type="url"
                      value={formData.tiktokUrl}
                      onChange={(e) => setFormData({ ...formData, tiktokUrl: e.target.value })}
                      placeholder="https://tiktok.com/@..."
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  💡 Chaque réseau social doit avoir son propre champ. Ne mettez qu'une seule URL par champ.
                </p>
              </div>

              <Separator />

              {/* Hero Images */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Images Hero (Page d'accueil)
                </h3>
                <p className="text-sm text-muted-foreground">
                  {editingService 
                    ? "Gérez les images hero de la page d'accueil" 
                    : "Optionnel : Téléchargez des images pour la section hero de la page d'accueil"}
                </p>

                {/* Existing Hero Images */}
                {heroImageLoading ? (
                  <div className="flex items-center justify-center h-32 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <div className="text-sm text-muted-foreground">Chargement...</div>
                  </div>
                ) : existingHeroImages.length > 0 ? (
                  <div className="space-y-3">
                    <Label>Images hero existantes ({existingHeroImages.length})</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {existingHeroImages.map((image) => (
                        <div key={image.id} className="relative group">
                          <div className={`relative aspect-video rounded-lg overflow-hidden border-2 ${
                            image.isPrimary 
                              ? 'border-yellow-500 dark:border-yellow-400' 
                              : 'border-slate-200 dark:border-slate-700'
                          } bg-slate-100 dark:bg-slate-800`}>
                            <Image
                              src={image.imageUrl}
                              alt={`Hero Image ${image.id}`}
                              width={300}
                              height={200}
                              className="w-full h-full object-cover"
                              loading="lazy"
                              unoptimized
                            />
                            {image.isPrimary && (
                              <div className="absolute top-2 left-2 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded">
                                Principale
                              </div>
                            )}
                            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              {!image.isPrimary && (
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleSetPrimaryHeroImage(image.id)}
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
                                onClick={() => handleDeleteExistingHeroImage(image.id)}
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
                  </div>
                ) : null}

                {/* Upload Hero Images */}
                <div className="space-y-2">
                  <Label htmlFor="heroImages">Télécharger de nouvelles images hero (multiple)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="heroImages"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleHeroFilesSelect}
                      disabled={heroImageUploading || uploadingImage}
                      className="cursor-pointer"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Formats acceptés: JPG, PNG, GIF, WebP, SVG. Taille maximum: 5MB par image.
                    Vous pouvez sélectionner plusieurs images à la fois.
                  </p>
                </div>

                {/* New Hero Image Previews */}
                {heroPreviews.length > 0 && (
                  <div className="space-y-2">
                    <Label>Aperçu des nouvelles images sélectionnées ({heroPreviews.length})</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {heroPreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-blue-300 dark:border-blue-600 bg-slate-100 dark:bg-slate-800">
                            <Image
                              src={preview}
                              alt={`Hero preview ${index + 1}`}
                              width={300}
                              height={200}
                              className="w-full h-full object-cover"
                              loading="lazy"
                              unoptimized
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveHeroImage(index)}
                              className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Supprimer cette image"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                          {index === 0 && existingHeroImages.length === 0 && (
                            <p className="text-xs text-muted-foreground mt-1 text-center">
                              Sera définie comme principale
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Status */}
              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="active" className="flex flex-col gap-1">
                  <span>Statut</span>
                  <span className="text-sm text-muted-foreground font-normal">
                    Activer ce service client pour l'afficher sur le site
                  </span>
                </Label>
                <Switch
                  id="active"
                  checked={formData.active}
                  onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
                />
              </div>

              <Separator />

              {/* Show / Hide Add to Cart */}
              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="showAddToCart" className="flex flex-col gap-1">
                  <span className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4 text-amber-600" />
                    Bouton « Ajouter au panier »
                  </span>
                  <span className="text-sm text-muted-foreground font-normal">
                    Afficher ou masquer le bouton Ajouter au panier sur tous les produits et packs
                  </span>
                </Label>
                <Switch
                  id="showAddToCart"
                  checked={formData.showAddToCart !== false}
                  onCheckedChange={(checked) => setFormData({ ...formData, showAddToCart: checked })}
                />
              </div>

              <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={loading || uploadingImage || heroImageUploading}>
                  {loading || uploadingImage || heroImageUploading
                    ? "En cours..."
                    : editingService
                    ? "Mettre à jour"
                    : "Créer"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="overflow-hidden border-blue-100 hover:border-blue-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Services</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {services.length}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <Building2 className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-green-100 hover:border-green-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Services Actifs</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {activeServices}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <Power className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-orange-100 hover:border-orange-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-orange-500 to-red-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Services Inactifs</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  {services.length - activeServices}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <PowerOff className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, email ou téléphone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Services Table */}
      <Card className="border-none shadow-xl bg-gradient-to-br from-background via-background to-primary/5">
        <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-primary/10 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Services Client
              </CardTitle>
              <CardDescription className="mt-1 text-xs text-muted-foreground/70">
                Liste complète de vos services client
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/20">
              <span className="font-bold text-primary text-lg">{services.length}</span>
              <span className="text-sm text-muted-foreground">services</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 bg-gradient-to-b from-transparent to-muted/20">
          <div className="overflow-x-auto bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/20 dark:to-indigo-950/30 backdrop-blur-sm rounded-lg">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-yellow-400 via-yellow-200 to-white hover:from-yellow-500 hover:via-yellow-300 hover:to-yellow-50 border-0 shadow-lg">
                  <TableHead className="font-bold text-slate-900 h-12">Entreprise</TableHead>
                  <TableHead className="font-bold text-slate-900">Contact</TableHead>
                  <TableHead className="font-bold text-slate-900">Horaires</TableHead>
                  <TableHead className="font-bold text-slate-900">Expérience</TableHead>
                  <TableHead className="font-bold text-slate-900">Statut</TableHead>
                  <TableHead className="text-right font-bold text-slate-900">Actions</TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground h-32">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : filteredServices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground h-32">
                    Aucun service trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredServices.map((service, index) => (
                  <TableRow 
                    key={service.id}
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
                      <div className="flex items-center gap-3">
                        {service.logoUrl ? (
                          <div className="h-12 w-12 rounded-xl overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex-shrink-0 shadow-sm ring-2 ring-slate-200 dark:ring-slate-700 group-hover:ring-blue-400 dark:group-hover:ring-blue-600 transition-all">
                            <Image
                              src={service.logoUrl || "/placeholder.svg"}
                              alt={service.logoAltText || service.companyName}
                              width={48}
                              height={48}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              loading="lazy"
                              unoptimized
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center shadow-sm ring-2 ring-blue-200 dark:ring-blue-800">
                            <Building2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-foreground group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                            {service.companyName}
                            {service.companyNameAr && (
                              <span className="ms-2 text-xs font-normal text-muted-foreground">({service.companyNameAr})</span>
                            )}
                          </div>
                          {(service.subtitle || service.subtitleAr) && (
                            <div className="text-xs font-medium text-amber-600 dark:text-amber-400">
                              {service.subtitle}
                              {service.subtitleAr && <span className="ms-1.5 opacity-80">| {service.subtitleAr}</span>}
                            </div>
                          )}
                          <div className="text-sm text-slate-600 dark:text-slate-400">{service.address}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="space-y-1.5 text-sm">
                        <div className="flex items-center gap-2 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                          <Phone className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                          <span className="font-medium text-slate-700 dark:text-slate-300">{service.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                          <Mail className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                          <span className="font-medium text-slate-700 dark:text-slate-300">{service.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="space-y-1.5 text-sm">
                        <div className="flex items-center gap-2 px-2 py-1 bg-amber-100 dark:bg-amber-900/30 rounded-md">
                          <Calendar className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                          <span className="font-medium text-amber-700 dark:text-amber-300">{service.workingDays}</span>
                        </div>
                        <div className="flex items-center gap-2 px-2 py-1 bg-amber-100 dark:bg-amber-900/30 rounded-md">
                          <Clock className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                          <span className="font-medium text-amber-700 dark:text-amber-300">{service.workingHours}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      {service.experienceYears && (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30 rounded-lg border border-purple-200 dark:border-purple-800 shadow-sm">
                          <Award className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                          <span className="font-bold text-purple-700 dark:text-purple-300">{service.experienceYears} ans</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge 
                        variant={service.active ? "default" : "secondary"} 
                        className={service.active ? "font-bold shadow-md px-3 py-1 bg-gradient-to-r from-green-600 to-emerald-600" : "font-bold shadow-md px-3 py-1 bg-gradient-to-r from-slate-500 to-slate-600 text-white"}
                      >
                        {service.active ? "Actif" : "Inactif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleStatus(service.id, service.active)}
                          title={service.active ? "Désactiver" : "Activer"}
                          className="h-9 w-9 rounded-lg hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950 dark:hover:text-amber-400 transition-all"
                        >
                          {service.active ? (
                            <PowerOff className="h-4 w-4" />
                          ) : (
                            <Power className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(service)}
                          className="h-9 w-9 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 transition-all"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setServiceToDelete(service.id)
                            setIsDeleteDialogOpen(true)
                          }}
                          className="h-9 w-9 rounded-lg hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400 transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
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
              Cette action est irréversible. Le service client sera définitivement supprimé.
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

      {/* Hero Image Delete Confirmation Dialog */}
      <AlertDialog 
        open={isHeroImageDeleteDialogOpen} 
        onOpenChange={(open) => {
          setIsHeroImageDeleteDialogOpen(open)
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
                setIsHeroImageDeleteDialogOpen(false)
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

