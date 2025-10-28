"use client"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { setThemeMode, setAccentColor, setBackgroundTexture } from "@/lib/features/theme/themeSlice"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Sun, Moon, TreePine, Palette, Sparkles } from "lucide-react"
import { motion } from "framer-motion"

export function ThemeSettings() {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.theme)

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Paramètres du thème
          </CardTitle>
          <CardDescription>Personnalisez l'apparence de votre dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Theme Mode */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Mode d'affichage</Label>
            <RadioGroup
              value={theme.mode}
              onValueChange={(value) => dispatch(setThemeMode(value as any))}
              className="grid grid-cols-3 gap-4"
            >
              <div>
                <RadioGroupItem value="light" id="light" className="peer sr-only" />
                <Label
                  htmlFor="light"
                  className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-card p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer transition-all"
                >
                  <Sun className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">Clair</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                <Label
                  htmlFor="dark"
                  className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-card p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer transition-all"
                >
                  <Moon className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">Sombre</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="wood" id="wood" className="peer sr-only" />
                <Label
                  htmlFor="wood"
                  className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-card p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer transition-all"
                >
                  <TreePine className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">Bois</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Accent Color */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Couleur d'accent</Label>
            <div className="grid grid-cols-4 gap-3">
              {[
                { value: "brown", color: "bg-[#92400e]", label: "Marron" },
                { value: "gold", color: "bg-[#b8860b]", label: "Or" },
                { value: "blue", color: "bg-blue-600", label: "Bleu" },
                { value: "green", color: "bg-green-600", label: "Vert" },
              ].map((accent) => (
                <Button
                  key={accent.value}
                  variant={theme.accentColor === accent.value ? "default" : "outline"}
                  className="h-auto flex-col gap-2 p-3"
                  onClick={() => dispatch(setAccentColor(accent.value as any))}
                >
                  <div className={`h-8 w-8 rounded-full ${accent.color}`} />
                  <span className="text-xs">{accent.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Background Texture */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Texture de fond</Label>
            <RadioGroup
              value={theme.backgroundTexture}
              onValueChange={(value) => dispatch(setBackgroundTexture(value as any))}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { value: "solid", label: "Uni", icon: "▬" },
                { value: "gradient", label: "Dégradé", icon: "◐" },
                { value: "dots", label: "Points", icon: "⋮" },
                { value: "grid", label: "Grille", icon: "▦" },
              ].map((texture) => (
                <div key={texture.value}>
                  <RadioGroupItem value={texture.value} id={texture.value} className="peer sr-only" />
                  <Label
                    htmlFor={texture.value}
                    className="flex items-center gap-3 rounded-lg border-2 border-muted bg-card p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer transition-all"
                  >
                    <span className="text-2xl">{texture.icon}</span>
                    <span className="text-sm font-medium">{texture.label}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="pt-4 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4" />
              <span>Les préférences sont sauvegardées automatiquement</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
