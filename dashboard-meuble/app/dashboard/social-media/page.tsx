"use client"

import type React from "react"
import { useState } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { updateSocialMedia, type SocialMedia } from "@/lib/features/social-media/socialMediaSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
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
import { Pencil, Facebook, Instagram, Twitter, Linkedin, Youtube } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function SocialMediaPage() {
  const dispatch = useAppDispatch()
  const socialMedia = useAppSelector((state) => state.socialMedia.items)
  const { toast } = useToast()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingMedia, setEditingMedia] = useState<SocialMedia | null>(null)

  const [formData, setFormData] = useState({
    platform: "",
    url: "",
    visible: true,
  })

  const visibleCount = socialMedia.filter((s) => s.visible).length

  const handleOpenDialog = (media: SocialMedia) => {
    setEditingMedia(media)
    setFormData({
      platform: media.platform,
      url: media.url,
      visible: media.visible,
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingMedia) {
      const mediaData: SocialMedia = {
        id: editingMedia.id,
        platform: formData.platform,
        url: formData.url,
        visible: formData.visible,
      }

      dispatch(updateSocialMedia(mediaData))
      toast({
        title: "Réseau social mis à jour",
        description: "Les informations ont été mises à jour avec succès.",
      })
      setIsDialogOpen(false)
    }
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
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
      default:
        return null
    }
  }

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "facebook":
        return "bg-blue-600"
      case "instagram":
        return "bg-pink-600"
      case "twitter":
        return "bg-sky-500"
      case "linkedin":
        return "bg-blue-700"
      case "youtube":
        return "bg-red-600"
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

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Réseaux</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{socialMedia.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Réseaux Visibles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visibleCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Social Media Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {socialMedia.map((media) => (
          <Card key={media.id} className="overflow-hidden">
            <div className={`h-2 ${getPlatformColor(media.platform)}`} />
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl flex items-center gap-3">
                    <div className={`${getPlatformColor(media.platform)} text-white p-2 rounded-lg`}>
                      {getPlatformIcon(media.platform)}
                    </div>
                    {media.platform}
                  </CardTitle>
                  <CardDescription className="mt-2 truncate">{media.url}</CardDescription>
                </div>
                {media.visible ? (
                  <Badge className="bg-green-600">Visible</Badge>
                ) : (
                  <Badge variant="secondary">Masqué</Badge>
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
                Modifier
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le réseau social</DialogTitle>
            <DialogDescription>Modifiez les informations du réseau social</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="platform">Plateforme</Label>
              <Input id="platform" value={formData.platform} disabled />
            </div>

            <div className="space-y-2">
              <Label htmlFor="url">URL *</Label>
              <Input
                id="url"
                type="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                required
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="visible">Visible sur le site</Label>
              <Switch
                id="visible"
                checked={formData.visible}
                onCheckedChange={(checked) => setFormData({ ...formData, visible: checked })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">Mettre à jour</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
