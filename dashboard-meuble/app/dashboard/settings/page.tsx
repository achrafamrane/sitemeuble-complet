"use client"

import type React from "react"
import { useState } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { updateSettings, type Settings } from "@/lib/features/settings/settingsSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Store, MapPin, Phone, Mail, ImageIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function SettingsPage() {
  const dispatch = useAppDispatch()
  const settings = useAppSelector((state) => state.settings.data)
  const { toast } = useToast()

  const [formData, setFormData] = useState<Settings>(settings)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(updateSettings(formData))
    toast({
      title: "Paramètres mis à jour",
      description: "Les paramètres de la boutique ont été mis à jour avec succès.",
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-balance">Paramètres</h1>
        <p className="text-muted-foreground mt-1">Gérez les informations de votre boutique</p>
      </div>

      {/* Settings Form */}
      <Card>
        <CardHeader>
          <CardTitle>Informations de la boutique</CardTitle>
          <CardDescription>Mettez à jour les informations générales de votre boutique</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Store Name */}
            <div className="space-y-2">
              <Label htmlFor="storeName" className="flex items-center gap-2">
                <Store className="h-4 w-4" />
                Nom de la boutique
              </Label>
              <Input
                id="storeName"
                value={formData.storeName}
                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                required
              />
            </div>

            <Separator />

            {/* Logo */}
            <div className="space-y-2">
              <Label htmlFor="logo" className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                URL du logo
              </Label>
              <Input
                id="logo"
                value={formData.logo}
                onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                placeholder="/logo.png"
              />
              <p className="text-xs text-muted-foreground">URL de l'image du logo de votre boutique</p>
            </div>

            <Separator />

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Adresse
              </Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
              />
            </div>

            <Separator />

            {/* Contact Information */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Téléphone
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <Separator />

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button type="submit" size="lg">
                Enregistrer les modifications
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Preview Card */}
      <Card>
        <CardHeader>
          <CardTitle>Aperçu</CardTitle>
          <CardDescription>Aperçu des informations de votre boutique</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-muted rounded-lg flex items-center justify-center">
                <Store className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-serif font-semibold">{formData.storeName}</h3>
                <p className="text-sm text-muted-foreground">{formData.address}</p>
              </div>
            </div>
            <Separator />
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formData.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formData.email}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
