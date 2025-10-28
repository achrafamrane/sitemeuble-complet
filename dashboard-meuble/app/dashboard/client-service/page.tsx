"use client"

import type React from "react"
import { useState, useEffect } from "react"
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
  Award,
  Upload,
  X,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function ClientServicePage() {
  const dispatch = useAppDispatch()
  const { items: services, loading, error } = useAppSelector((state) => state.clientService)
  const { toast } = useToast()

  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<ClientService | null>(null)
  const [serviceToDelete, setServiceToDelete] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    companyName: "",
    address: "",
    phone: "",
    email: "",
    workingDays: "",
    workingHours: "",
    logoUrl: "",
    logoAltText: "",
    experienceYears: "",
    experienceDescription: "",
    facebookUrl: "",
    instagramUrl: "",
    twitterUrl: "",
    linkedinUrl: "",
    youtubeUrl: "",
    websiteUrl: "",
    active: true,
  })

  const [uploadingImage, setUploadingImage] = useState(false)
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>("")

  // Fetch services on mount
  useEffect(() => {
    dispatch(fetchClientServices())
  }, [dispatch])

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

  const filteredServices = services.filter((service) =>
    service.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.phone.includes(searchQuery)
  )

  const activeServices = services.filter((s) => s.active).length

  const handleOpenDialog = (service?: ClientService) => {
    if (service) {
      setEditingService(service)
      setFormData({
        companyName: service.companyName,
        address: service.address,
        phone: service.phone,
        email: service.email,
        workingDays: service.workingDays,
        workingHours: service.workingHours,
        logoUrl: service.logoUrl || "",
        logoAltText: service.logoAltText || "",
        experienceYears: service.experienceYears?.toString() || "",
        experienceDescription: service.experienceDescription || "",
        facebookUrl: service.facebookUrl || "",
        instagramUrl: service.instagramUrl || "",
        twitterUrl: service.twitterUrl || "",
        linkedinUrl: service.linkedinUrl || "",
        youtubeUrl: service.youtubeUrl || "",
        websiteUrl: service.websiteUrl || "",
        active: service.active,
      })
      setImagePreviewUrl(service.logoUrl || "")
    } else {
      setEditingService(null)
      setFormData({
        companyName: "",
        address: "",
        phone: "",
        email: "",
        workingDays: "",
        workingHours: "",
        logoUrl: "",
        logoAltText: "",
        experienceYears: "",
        experienceDescription: "",
        facebookUrl: "",
        instagramUrl: "",
        twitterUrl: "",
        linkedinUrl: "",
        youtubeUrl: "",
        websiteUrl: "",
        active: true,
      })
      setImagePreviewUrl("")
    }
    setSelectedImageFile(null)
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      let logoUrl = formData.logoUrl

      // Upload image if a new file was selected
      if (selectedImageFile) {
        setUploadingImage(true)
        
        const uploadFormData = new FormData()
        uploadFormData.append('file', selectedImageFile)

        const response = await fetch('http://localhost:8089/api/upload/logo', {
          method: 'POST',
          body: uploadFormData,
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Upload failed')
        }

        const data = await response.json()
        logoUrl = data.url
        
        setUploadingImage(false)
      }

      const serviceData = {
        companyName: formData.companyName,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        workingDays: formData.workingDays,
        workingHours: formData.workingHours,
        logoUrl: logoUrl || undefined,
        logoAltText: formData.logoAltText || undefined,
        experienceYears: formData.experienceYears ? parseInt(formData.experienceYears) : undefined,
        experienceDescription: formData.experienceDescription || undefined,
        facebookUrl: formData.facebookUrl || undefined,
        instagramUrl: formData.instagramUrl || undefined,
        twitterUrl: formData.twitterUrl || undefined,
        linkedinUrl: formData.linkedinUrl || undefined,
        youtubeUrl: formData.youtubeUrl || undefined,
        websiteUrl: formData.websiteUrl || undefined,
        active: formData.active,
      }

      if (editingService) {
        await dispatch(updateClientService({ id: editingService.id, service: serviceData })).unwrap()
        toast({
          title: "Service client mis à jour",
          description: "Les informations ont été mises à jour avec succès.",
        })
      } else {
        await dispatch(createClientService(serviceData)).unwrap()
        toast({
          title: "Service client ajouté",
          description: "Le nouveau service client a été ajouté avec succès.",
        })
      }
      setIsDialogOpen(false)
      setSelectedImageFile(null)
      setImagePreviewUrl("")
    } catch (error: any) {
      setUploadingImage(false)
      toast({
        title: "Erreur",
        description: error.message || error || "Une erreur est survenue.",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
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
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer le service.",
          variant: "destructive",
        })
      }
    }
  }

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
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
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de changer le statut.",
        variant: "destructive",
      })
    }
  }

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
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              Nouveau Service
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingService ? "Modifier le service client" : "Nouveau service client"}
              </DialogTitle>
              <DialogDescription>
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
                    <Label htmlFor="companyName">Nom de l'entreprise *</Label>
                    <Input
                      id="companyName"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      required
                      placeholder="Amrane Meuble"
                    />
                  </div>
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
                <div className="space-y-2">
                  <Label htmlFor="experienceDescription">Description de l'expérience</Label>
                  <Textarea
                    id="experienceDescription"
                    value={formData.experienceDescription}
                    onChange={(e) => setFormData({ ...formData, experienceDescription: e.target.value })}
                    placeholder="Décrivez votre expertise et expérience..."
                    rows={3}
                  />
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
                      <img
                        src={imagePreviewUrl || formData.logoUrl}
                        alt={formData.logoAltText || "Logo preview"}
                        className="w-20 h-20 object-cover rounded-full border-2 border-border"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg"
                        }}
                      />
                      <div className="text-sm text-muted-foreground">
                        <p className="font-medium text-foreground mb-1">Logo {selectedImageFile ? 'sélectionné' : 'chargé'}</p>
                        <p className="text-xs">
                          {selectedImageFile
                            ? `Fichier: ${selectedImageFile.name} (${(selectedImageFile.size / 1024).toFixed(0)} Ko)`
                            : formData.logoUrl.startsWith('http://localhost:8089') 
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
                </div>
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

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={loading}>
                  {editingService ? "Mettre à jour" : "Créer"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Services</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{services.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Services Actifs</CardTitle>
            <Power className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeServices}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Services Inactifs</CardTitle>
            <PowerOff className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{services.length - activeServices}</div>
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
      <Card>
        <CardHeader>
          <CardTitle>Services Client</CardTitle>
          <CardDescription>
            Liste complète de vos services client et informations d'entreprise
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entreprise</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Horaires</TableHead>
                <TableHead>Expérience</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : filteredServices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    Aucun service trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredServices.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {service.logoUrl ? (
                          <img
                            src={service.logoUrl}
                            alt={service.logoAltText || service.companyName}
                            className="w-10 h-10 rounded-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = "/placeholder.svg"
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                        )}
                        <div>
                          <div className="font-medium">{service.companyName}</div>
                          <div className="text-sm text-muted-foreground">{service.address}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          {service.phone}
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          {service.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {service.workingDays}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          {service.workingHours}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {service.experienceYears && (
                        <div className="flex items-center gap-2 text-sm">
                          <Award className="h-4 w-4 text-muted-foreground" />
                          {service.experienceYears} ans
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={service.active ? "default" : "secondary"}>
                        {service.active ? "Actif" : "Inactif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleStatus(service.id, service.active)}
                          title={service.active ? "Désactiver" : "Activer"}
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
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le service client sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

