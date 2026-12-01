"use client"

import type React from "react"
import { useState } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { toggleDay, updateDayNote } from "@/lib/features/delivery-days/deliveryDaysSlice"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Pencil } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function DeliveryDaysPage() {
  const dispatch = useAppDispatch()
  const deliveryDays = useAppSelector((state) => state.deliveryDays.items)
  const { toast } = useToast()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingDay, setEditingDay] = useState<string | null>(null)
  const [noteInput, setNoteInput] = useState("")

  const activeDays = deliveryDays.filter((d) => d.active).length

  const handleToggle = (id: string) => {
    dispatch(toggleDay(id))
    toast({
      title: "Jour mis à jour",
      description: "Le statut du jour de livraison a été modifié.",
    })
  }

  const handleOpenDialog = (id: string, currentNote: string) => {
    setEditingDay(id)
    setNoteInput(currentNote)
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingDay) {
      dispatch(updateDayNote({ id: editingDay, note: noteInput }))
      toast({
        title: "Note mise à jour",
        description: "La note du jour a été mise à jour.",
      })
      setIsDialogOpen(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-balance">Jours de livraison</h1>
        <p className="text-muted-foreground mt-1">Configurez vos jours de livraison disponibles</p>
      </div>

      {/* Stats */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Jours Actifs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeDays} / 7</div>
        </CardContent>
      </Card>

      {/* Days List */}
      <div className="grid gap-4">
        {deliveryDays.map((day) => (
          <Card key={day.id}>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5 sm:mt-0 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <h3 className="text-base sm:text-lg font-semibold">{day.weekday}</h3>
                      {day.active ? (
                        <Badge className="bg-green-600 text-xs">Actif</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">Inactif</Badge>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">{day.note}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/50">
                  <Button variant="outline" size="sm" onClick={() => handleOpenDialog(day.id, day.note)}>
                    <Pencil className="h-4 w-4 mr-1.5 sm:mr-2" />
                    Modifier
                  </Button>
                  <Switch checked={day.active} onCheckedChange={() => handleToggle(day.id)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95vw] sm:max-w-lg p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">Modifier la note</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Modifiez la note pour ce jour de livraison</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="note">Note</Label>
              <Input
                id="note"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Ex: Livraisons normales"
              />
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
              <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" className="w-full sm:w-auto">Mettre à jour</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
