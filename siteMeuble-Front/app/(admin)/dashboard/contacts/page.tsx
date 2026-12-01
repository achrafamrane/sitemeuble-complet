"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { fetchContactsNoPagination, markAsRead, deleteContact, fetchContactStatistics } from "@/lib/features/contacts/contactsSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, Eye, Trash2, Mail, MailOpen, Bell, AlertCircle, Loader2, Phone } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ContactStatus } from "@/lib/api/contacts"

export default function ContactsPage() {
  const dispatch = useAppDispatch()
  const { items: contacts, loading, error, statistics } = useAppSelector((state) => state.contacts)
  const { toast } = useToast()

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedContact, setSelectedContact] = useState<number | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [contactToDelete, setContactToDelete] = useState<number | null>(null)

  // Fetch contacts on mount
  useEffect(() => {
    dispatch(fetchContactsNoPagination())
    dispatch(fetchContactStatistics())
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

  const filteredContacts = contacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (contact.subject && contact.subject.toLowerCase().includes(searchQuery.toLowerCase())) ||
      contact.message.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const unreadCount = statistics?.unread ?? contacts.filter((c) => c.status === ContactStatus.UNREAD).length

  const handleViewContact = async (id: number) => {
    try {
      // Mark as read if unread
      const contact = contacts.find((c) => c.id === id)
      if (contact && contact.status === ContactStatus.UNREAD) {
        await dispatch(markAsRead(id)).unwrap()
      }
      setSelectedContact(id)
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de marquer le message comme lu.",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (contactToDelete) {
      try {
        await dispatch(deleteContact(contactToDelete)).unwrap()
        toast({
          title: "Message supprimé",
          description: "Le message a été supprimé avec succès.",
        })
        setIsDeleteDialogOpen(false)
        setContactToDelete(null)
        // Refresh statistics
        dispatch(fetchContactStatistics())
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer le message.",
          variant: "destructive",
        })
      }
    }
  }

  const selectedContactData = contacts.find((c) => c.id === selectedContact)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-balance">Messages de contact</h1>
        <p className="text-muted-foreground mt-1">Gérez les messages de vos clients</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="overflow-hidden border-blue-100 hover:border-blue-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Messages</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {statistics?.total ?? contacts.length}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <Mail className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-amber-100 hover:border-amber-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-amber-500 to-orange-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Messages Non Lus</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  {unreadCount}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <Bell className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Messages List */}
      <Card className="border-none shadow-xl bg-gradient-to-br from-background via-background to-primary/5">
        <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-primary/10 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Liste des messages
              </CardTitle>
              <CardDescription className="mt-1 text-xs text-muted-foreground/70">
                Consultez et gérez les messages
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/20">
              <span className="font-bold text-primary text-lg">{contacts.length}</span>
              <span className="text-sm text-muted-foreground">messages</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 bg-gradient-to-b from-transparent to-muted/20">
          <div className="p-6">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un message..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="overflow-x-auto bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/20 dark:to-indigo-950/30 backdrop-blur-sm rounded-lg">
              <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-yellow-400 via-yellow-200 to-white hover:from-yellow-500 hover:via-yellow-300 hover:to-yellow-50 border-0 shadow-lg">
                  <TableHead className="font-bold text-slate-900 h-12">Statut</TableHead>
                  <TableHead className="font-bold text-slate-900">Nom</TableHead>
                  <TableHead className="font-bold text-slate-900">Email</TableHead>
                  <TableHead className="font-bold text-slate-900">Sujet</TableHead>
                  <TableHead className="font-bold text-slate-900">Message</TableHead>
                  <TableHead className="font-bold text-slate-900">Date</TableHead>
                  <TableHead className="text-right font-bold text-slate-900">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground h-32">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Chargement...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredContacts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground h-32">
                      Aucun message trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredContacts.map((contact, index) => (
                    <TableRow 
                      key={contact.id} 
                      className={`
                        hover:bg-gradient-to-r hover:from-blue-50 hover:via-indigo-50/50 hover:to-purple-50/30 
                        dark:hover:from-blue-950/30 dark:hover:via-indigo-950/20 dark:hover:to-purple-950/10
                        transition-all duration-300 group 
                        border-b border-slate-200/60 dark:border-slate-700/60
                        hover:border-blue-300 dark:hover:border-blue-700
                        hover:shadow-md hover:shadow-blue-100/50 dark:hover:shadow-blue-900/20
                        ${contact.status === ContactStatus.UNREAD ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800' : index % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-900/50'}
                      `}
                    >
                      <TableCell className="py-4">
                        {contact.status === ContactStatus.UNREAD ? (
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/30 dark:to-yellow-900/30 rounded-lg border border-amber-200 dark:border-amber-800 shadow-sm">
                            <Mail className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                            <span className="font-bold text-amber-700 dark:text-amber-300 text-xs">Non lu</span>
                          </div>
                        ) : contact.status === ContactStatus.REPLIED ? (
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg border border-green-200 dark:border-green-800 shadow-sm">
                            <MailOpen className="h-4 w-4 text-green-600 dark:text-green-400" />
                            <span className="font-bold text-green-700 dark:text-green-300 text-xs">Répondu</span>
                          </div>
                        ) : contact.status === ContactStatus.ARCHIVED ? (
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                            <MailOpen className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            <span className="font-medium text-slate-600 dark:text-slate-400 text-xs">Archivé</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                            <MailOpen className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            <span className="font-medium text-slate-600 dark:text-slate-400 text-xs">Lu</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-bold text-foreground py-4">{contact.name}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400 py-4">
                        <div className="flex flex-col gap-1">
                          <span>{contact.email}</span>
                          {contact.phone && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {contact.phone}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400 py-4">
                        {contact.subject || <span className="text-muted-foreground italic">Aucun sujet</span>}
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-slate-700 dark:text-slate-300 py-4">{contact.message}</TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className="font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm">
                          {new Date(contact.createdAt).toLocaleDateString("fr-FR", {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right py-4">
                        <div className="flex justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleViewContact(contact.id)}
                            disabled={loading}
                            className="h-9 w-9 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 transition-all"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setContactToDelete(contact.id)
                              setIsDeleteDialogOpen(true)
                            }}
                            disabled={loading}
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
          </div>
        </CardContent>
      </Card>

      {/* View Contact Dialog */}
      <Dialog open={!!selectedContact} onOpenChange={() => setSelectedContact(null)}>
        <DialogContent className="w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">Détails du message</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Informations complètes du message de contact</DialogDescription>
          </DialogHeader>
          {selectedContactData && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Nom</Label>
                <p className="text-sm mt-1">{selectedContactData.name}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Email</Label>
                <p className="text-sm mt-1">{selectedContactData.email}</p>
              </div>
              {selectedContactData.phone && (
                <div>
                  <Label className="text-sm font-medium">Téléphone</Label>
                  <p className="text-sm mt-1 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {selectedContactData.phone}
                  </p>
                </div>
              )}
              {selectedContactData.subject && (
                <div>
                  <Label className="text-sm font-medium">Sujet</Label>
                  <p className="text-sm mt-1">{selectedContactData.subject}</p>
                </div>
              )}
              <div>
                <Label className="text-sm font-medium">Statut</Label>
                <p className="text-sm mt-1">
                  {selectedContactData.status === ContactStatus.UNREAD && "Non lu"}
                  {selectedContactData.status === ContactStatus.READ && "Lu"}
                  {selectedContactData.status === ContactStatus.REPLIED && "Répondu"}
                  {selectedContactData.status === ContactStatus.ARCHIVED && "Archivé"}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium">Date</Label>
                <p className="text-sm mt-1">{new Date(selectedContactData.createdAt).toLocaleString("fr-FR")}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Message</Label>
                <p className="text-sm mt-1 whitespace-pre-wrap bg-muted p-3 rounded-lg">{selectedContactData.message}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-[450px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. Le message sera définitivement supprimé.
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
