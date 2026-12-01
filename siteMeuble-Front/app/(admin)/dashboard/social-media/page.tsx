"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { fetchSocialMedia, updateSocialMediaUrl, clearError } from "@/lib/features/social-media/socialMediaSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Pencil, Facebook, Instagram, Twitter, Linkedin, Youtube, Share2, Eye, Globe, Music, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { SocialMedia } from "@/lib/features/social-media/socialMediaSlice"

export default function SocialMediaPage() {
  const dispatch = useAppDispatch()
  const { items: socialMedia, loading, error, clientServiceId } = useAppSelector((state) => state.socialMedia)
  const { toast } = useToast()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingMedia, setEditingMedia] = useState<SocialMedia | null>(null)

  const [formData, setFormData] = useState({
    platform: "",
    url: "",
  })

  useEffect(() => {
    dispatch(fetchSocialMedia())
  }, [dispatch])

  useEffect(() => {
    if (error) {
      toast({
        title: "Erreur",
        description: error,
        variant: "destructive",
      })
      dispatch(clearError())
    }
  }, [error, toast, dispatch])

  const visibleCount = socialMedia.filter((s) => s.url && s.url.trim() !== "").length

  const handleOpenDialog = (media: SocialMedia) => {
    setEditingMedia(media)
    setFormData({
      platform: media.platform,
      url: media.url || "",
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (editingMedia && clientServiceId) {
      try {
        await dispatch(updateSocialMediaUrl({
          id: editingMedia.id,
          url: formData.url,
          fieldName: editingMedia.fieldName,
          clientServiceId: clientServiceId,
        })).unwrap()
        
        toast({
          title: "Réseau social mis à jour",
          description: "Les informations ont été mises à jour avec succès.",
        })
        setIsDialogOpen(false)
        // Refresh the list
        dispatch(fetchSocialMedia())
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de mettre à jour le réseau social.",
          variant: "destructive",
        })
      }
    } else if (!clientServiceId) {
      toast({
        title: "Erreur",
        description: "Aucun service client trouvé. Veuillez d'abord configurer le service client.",
        variant: "destructive",
      })
    }
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "website":
        return <Globe className="h-6 w-6" />
      case "facebook":
        return <Facebook className="h-6 w-6" />
      case "instagram":
        return <Instagram className="h-6 w-6" />
      case "twitter":
        return <Twitter className="h-6 w-6" />
      case "linkedin":
        return <Linkedin className="h-6 w-6" />
      case "youtube":
        return <Youtube className="h-6 w-6" />
      case "tiktok":
        return <Music className="h-6 w-6" />
      default:
        return <Globe className="h-6 w-6" />
    }
  }

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "website":
        return "bg-gray-600"
      case "facebook":
        return "bg-blue-600"
      case "instagram":
        return "bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500"
      case "twitter":
        return "bg-sky-500"
      case "linkedin":
        return "bg-blue-700"
      case "youtube":
        return "bg-red-600"
      case "tiktok":
        return "bg-black"
      default:
        return "bg-gray-600"
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-balance">Réseaux sociaux</h1>
        <p className="text-muted-foreground mt-1">Gérez vos liens de réseaux sociaux</p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Error State */}
      {!loading && !clientServiceId && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <p className="text-sm text-yellow-800">
              Aucun service client trouvé. Veuillez d'abord configurer le service client dans la section "Service Client".
            </p>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      {!loading && clientServiceId && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="overflow-hidden border-blue-100 hover:border-blue-300 transition-all hover:shadow-lg group">
              <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Réseaux</p>
                    <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      {socialMedia.length}
                    </h3>
                  </div>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                    <Share2 className="h-4 w-4 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden border-green-100 hover:border-green-300 transition-all hover:shadow-lg group">
              <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Réseaux Configurés</p>
                    <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                      {visibleCount}
                    </h3>
                  </div>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                    <Eye className="h-4 w-4 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Social Media Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {socialMedia.map((media) => {
              const hasUrl = media.url && media.url.trim() !== ""
              return (
                <Card key={media.id} className="overflow-hidden">
                  <div className={`h-2 ${getPlatformColor(media.platform)}`} />
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl flex items-center gap-3">
                          <div className={`${getPlatformColor(media.platform)} text-white p-2 rounded-lg flex items-center justify-center`}>
                            {getPlatformIcon(media.platform)}
                          </div>
                          {media.platform}
                        </CardTitle>
                        <CardDescription className="mt-1 text-xs text-muted-foreground/70 truncate">
                          {hasUrl ? media.url : "Non configuré"}
                        </CardDescription>
                      </div>
                      {hasUrl ? (
                        <Badge className="bg-green-600">Configuré</Badge>
                      ) : (
                        <Badge variant="secondary">Vide</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardFooter>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full bg-transparent"
                      onClick={() => handleOpenDialog(media)}
                    >
                      <Pencil className="h-4 w-4 mr-2" />
                      {hasUrl ? "Modifier" : "Ajouter"}
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95vw] sm:max-w-lg p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">
              {editingMedia?.url ? "Modifier le réseau social" : "Ajouter un réseau social"}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {editingMedia?.url 
                ? "Modifiez l'URL du réseau social" 
                : `Configurez l'URL pour ${editingMedia?.platform}`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="platform">Plateforme</Label>
              <Input id="platform" value={formData.platform} disabled />
            </div>

            <div className="space-y-2">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                type="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder={`https://${editingMedia?.platform.toLowerCase()}.com/...`}
              />
              <p className="text-xs text-muted-foreground">
                Laissez vide pour supprimer l'URL. Les réseaux sociaux sans URL ne seront pas affichés sur le site.
              </p>
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    En cours...
                  </>
                ) : (
                  editingMedia?.url ? "Mettre à jour" : "Ajouter"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
