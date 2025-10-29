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
import { Store, MapPin, Phone, Mail, ImageIcon, Settings as SettingsIcon, Save } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { moduleColors } from "@/lib/moduleColors"

export default function SettingsPage() {
  const dispatch = useAppDispatch()
  const settings = useAppSelector((state) => state.settings.companySettings)
  const { toast } = useToast()

  const [formData, setFormData] = useState<CompanySettings>({
    id: 0,
    companyName: "",
    companyEmail: "",
    companyPhone: "",
    companyAddress: "",
    companyDescription: "",
    experienceYears: 0,
    supportHours: "",
    isActive: true,
  })

  useEffect(() => {
    dispatch(fetchActiveSettings())
  }, [dispatch])

  useEffect(() => {
    if (settings) {
      setFormData(settings)
    }
  }, [settings])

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
            {/* Store Name */}
            <div className="space-y-3">
              <Label htmlFor="storeName" className="flex items-center gap-2 text-sm font-semibold">
                <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                  <Store className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                </div>
                Nom de la boutique
              </Label>
              <Input
                id="storeName"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                className="h-12 rounded-xl border-2"
                required
              />
            </div>

            <Separator className="my-6" />

            {/* Logo */}
            <div className="space-y-3">
              <Label htmlFor="logo" className="flex items-center gap-2 text-sm font-semibold">
                <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700">
                  <ImageIcon className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                </div>
                Description
              </Label>
              <Input
                id="logo"
                value={formData.companyDescription || ""}
                onChange={(e) => setFormData({ ...formData, companyDescription: e.target.value })}
                placeholder="Description de l'entreprise"
                className="h-12 rounded-xl border-2"
              />
              <p className="text-xs text-muted-foreground ml-8">Description de votre entreprise</p>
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
    </div>
  )
}
