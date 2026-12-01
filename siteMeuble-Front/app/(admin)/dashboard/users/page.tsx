"use client"

import { useState, useEffect, useMemo } from "react"
import { useAppDispatch, useAppSelector } from "@/lib/hooks"
import { fetchUsersPaginated, createUser, updateUser, deleteUser, setCurrentPage, setPageSize } from "@/lib/features/users/usersSlice"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { User, Plus, Edit, Trash2, Check, X, AlertCircle, Search, RefreshCw, Loader2 } from "lucide-react"
import { ModuleHeader } from "@/components/ui/modern-card"
import { moduleColors } from "@/lib/moduleColors"

export default function UsersPage() {
  const dispatch = useAppDispatch()
  const { 
    items: users = [], 
    loading = false, 
    error = null,
    currentPage = 0,
    totalPages = 0,
    totalElements = 0,
    pageSize = 10
  } = useAppSelector((state) => state.users || {})
  const { toast } = useToast()
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<number | null>(null)
  const [editingUser, setEditingUser] = useState<any>(null)
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    active: true
  })
  
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  
  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery)
      // Reset to first page when search changes
      dispatch(setCurrentPage(0))
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery, dispatch])
  
  // Fetch users with pagination
  useEffect(() => {
    dispatch(fetchUsersPaginated({ 
      page: currentPage, 
      size: pageSize 
    }))
  }, [dispatch, currentPage, pageSize])
  
  // Memoize statistics
  const statistics = useMemo(() => {
    const total = totalElements
    // We would need to fetch all users to get exact active/inactive counts
    // For now, we'll just show total
    return { total, active: 0, inactive: 0 }
  }, [totalElements])
  
  const handleCreateUser = () => {
    setEditingUser(null)
    setFormData({
      username: "",
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      active: true
    })
    setIsDialogOpen(true)
  }
  
  const handleEditUser = (user: any) => {
    setEditingUser(user)
    setFormData({
      username: user.username,
      email: user.email,
      password: "",
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      active: user.active !== undefined ? user.active : true
    })
    setIsDialogOpen(true)
  }
  
  const handleDeleteUser = (id: number) => {
    setUserToDelete(id)
    setIsDeleteDialogOpen(true)
  }
  
  const confirmDeleteUser = () => {
    if (userToDelete) {
      dispatch(deleteUser(userToDelete))
        .unwrap()
        .then(() => {
          toast({
            title: "Succès",
            description: "Utilisateur supprimé avec succès",
          })
          setIsDeleteDialogOpen(false)
          setUserToDelete(null)
        })
        .catch((error) => {
          toast({
            title: "Erreur",
            description: error || "Échec de la suppression de l'utilisateur",
            variant: "destructive",
          })
          setIsDeleteDialogOpen(false)
          setUserToDelete(null)
        })
    }
  }
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (editingUser) {
      // Update existing user
      dispatch(updateUser({ id: editingUser.id, userData: formData }))
        .unwrap()
        .then(() => {
          setIsDialogOpen(false)
          // Refresh the current page
          dispatch(fetchUsersPaginated({ 
            page: currentPage, 
            size: pageSize 
          }))
          toast({
            title: "Succès",
            description: "Utilisateur mis à jour avec succès",
          })
        })
        .catch((error) => {
          toast({
            title: "Erreur",
            description: error || "Échec de la mise à jour de l'utilisateur",
            variant: "destructive",
          })
        })
    } else {
      // Create new user
      dispatch(createUser(formData))
        .unwrap()
        .then(() => {
          setIsDialogOpen(false)
          // Refresh the current page
          dispatch(fetchUsersPaginated({ 
            page: currentPage, 
            size: pageSize 
          }))
          toast({
            title: "Succès",
            description: "Utilisateur créé avec succès",
          })
        })
        .catch((error) => {
          toast({
            title: "Erreur",
            description: error || "Échec de la création de l'utilisateur",
            variant: "destructive",
          })
        })
    }
  }
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    })
  }
  
  const handleRefresh = () => {
    dispatch(fetchUsersPaginated({ 
      page: currentPage, 
      size: pageSize 
    }))
    toast({
      title: "Actualisation",
      description: "La liste des utilisateurs a été actualisée.",
    })
  }
  
  const handlePageChange = (newPage: number) => {
    dispatch(setCurrentPage(newPage))
  }
  
  const handlePageSizeChange = (newSize: number) => {
    dispatch(setPageSize(newSize))
    dispatch(setCurrentPage(0)) // Reset to first page when changing page size
  }
  
  return (
    <div className="space-y-4 sm:space-y-6">
      <ModuleHeader
        title="Gestion des Utilisateurs"
        description="Gérer les utilisateurs du système"
        icon={User}
        gradient={moduleColors.settings.bg}
      />
      
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <Card className="p-3 sm:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 pb-1.5 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Total</CardTitle>
            <User className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg sm:text-2xl font-bold">{totalElements}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Tous les utilisateurs</p>
          </CardContent>
        </Card>
        <Card className="p-3 sm:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 pb-1.5 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Actifs</CardTitle>
            <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg sm:text-2xl font-bold text-emerald-600">
              {users.filter(u => u.active).length}
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Utilisateurs actifs</p>
          </CardContent>
        </Card>
        <Card className="p-3 sm:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 pb-1.5 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Inactifs</CardTitle>
            <X className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-600" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg sm:text-2xl font-bold text-rose-600">
              {users.filter(u => !u.active).length}
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Utilisateurs inactifs</p>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
            <div>
              <CardTitle className="text-xl sm:text-2xl">Liste des Utilisateurs</CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Gérer les comptes utilisateurs du système
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom, email..."
                  className="pl-8 text-xs sm:text-sm h-9 sm:h-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[110px] sm:w-32 text-xs sm:text-sm h-9 sm:h-10">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="active">Actif</SelectItem>
                    <SelectItem value="inactive">Inactif</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="icon" onClick={handleRefresh} className="h-9 w-9 sm:h-10 sm:w-10">
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={handleCreateUser} className="flex-1 sm:flex-initial h-9 sm:h-10 text-xs sm:text-sm">
                      <Plus className="mr-1.5 sm:mr-2 h-4 w-4" />
                      Ajouter
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="w-[95vw] sm:max-w-[425px] max-h-[90vh] overflow-y-auto p-4 sm:p-6">
                    <DialogHeader>
                      <DialogTitle className="text-lg sm:text-xl">
                        {editingUser ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}
                      </DialogTitle>
                      <DialogDescription className="text-xs sm:text-sm">
                        {editingUser 
                          ? "Modifiez les informations de l'utilisateur ci-dessous." 
                          : "Remplissez les informations pour créer un nouvel utilisateur."}
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                      <div className="space-y-1.5 sm:space-y-2">
                        <Label htmlFor="username" className="text-xs sm:text-sm">Nom d'utilisateur</Label>
                        <Input
                          id="username"
                          name="username"
                          value={formData.username}
                          onChange={handleInputChange}
                          required
                          className="h-9 text-xs sm:text-sm"
                        />
                      </div>
                      <div className="space-y-1.5 sm:space-y-2">
                        <Label htmlFor="email" className="text-xs sm:text-sm">Email</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                          className="h-9 text-xs sm:text-sm"
                        />
                      </div>
                      <div className="space-y-1.5 sm:space-y-2">
                        <Label htmlFor="password" className="text-xs sm:text-sm">
                          {editingUser ? "Nouveau mot de passe (optionnel)" : "Mot de passe"}
                        </Label>
                        <Input
                          id="password"
                          name="password"
                          type="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          required={!editingUser}
                          className="h-9 text-xs sm:text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        <div className="space-y-1.5 sm:space-y-2">
                          <Label htmlFor="firstName" className="text-xs sm:text-sm">Prénom</Label>
                          <Input
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="h-9 text-xs sm:text-sm"
                          />
                        </div>
                        <div className="space-y-1.5 sm:space-y-2">
                          <Label htmlFor="lastName" className="text-xs sm:text-sm">Nom</Label>
                          <Input
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="h-9 text-xs sm:text-sm"
                          />
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 pt-1">
                        <input
                          id="active"
                          name="active"
                          type="checkbox"
                          checked={formData.active}
                          onChange={handleInputChange}
                          className="h-4 w-4 rounded border-gray-300 text-primary"
                        />
                        <Label htmlFor="active" className="text-xs sm:text-sm cursor-pointer">Utilisateur actif</Label>
                      </div>
                      <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full sm:w-auto"
                          onClick={() => setIsDialogOpen(false)}
                        >
                          Annuler
                        </Button>
                        <Button type="submit" className="w-full sm:w-auto">
                          {editingUser ? "Mettre à jour" : "Créer"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-3.5 sm:p-6 pt-0">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="text-red-500 text-center py-4">
              <p className="text-sm">Erreur: {error}</p>
              <Button variant="outline" className="mt-2" onClick={handleRefresh}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Réessayer
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile Card List */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {users.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <User className="mx-auto h-10 w-10 opacity-50" />
                    <p className="mt-2 text-sm font-medium">Aucun utilisateur trouvé</p>
                  </div>
                ) : (
                  users.map((user) => (
                    <div
                      key={`mobile-user-${user.id}`}
                      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm uppercase">
                            {user.username ? user.username.substring(0, 2) : "U"}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{user.username}</p>
                            <p className="text-xs text-muted-foreground">
                              {user.firstName || user.lastName ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : "-"}
                            </p>
                          </div>
                        </div>
                        <Badge variant={user.active ? "default" : "secondary"} className="text-[11px]">
                          {user.active ? "Actif" : "Inactif"}
                        </Badge>
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg">
                        <span className="text-muted-foreground">Email: </span>
                        <a href={`mailto:${user.email}`} className="font-mono text-primary hover:underline">
                          {user.email}
                        </a>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs flex-1 gap-1"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit className="h-3.5 w-3.5" />
                          Modifier
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-2.5 text-xs text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-950"
                          onClick={() => handleDeleteUser(user.id!)}
                          title="Supprimer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom d'utilisateur</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Prénom</TableHead>
                      <TableHead>Nom</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          <User className="mx-auto h-12 w-12 opacity-50" />
                          <p className="mt-2">Aucun utilisateur trouvé</p>
                          <p className="text-sm mt-1">
                            {debouncedSearchQuery || filterStatus !== "all" 
                              ? "Aucun utilisateur ne correspond à vos critères de recherche" 
                              : "Commencez par ajouter un utilisateur"}
                          </p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.username}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.firstName || "-"}</TableCell>
                          <TableCell>{user.lastName || "-"}</TableCell>
                          <TableCell>
                            <Badge variant={user.active ? "default" : "secondary"}>
                              {user.active ? "Actif" : "Inactif"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditUser(user)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteUser(user.id!)}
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
              
              {/* Pagination Controls */}
              <div className="border-t border-primary/10 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-900 dark:via-blue-950/30 dark:to-indigo-950/20 backdrop-blur-sm p-3.5 sm:px-6 sm:py-5 mt-4 rounded-lg">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2 text-xs sm:text-sm">
                    <span className="text-muted-foreground">Affichage</span>
                    <div className="px-2.5 sm:px-3 py-1 bg-gradient-to-r from-yellow-100 to-yellow-50 dark:from-yellow-900/50 dark:to-yellow-800/50 rounded-full border border-yellow-200 dark:border-yellow-800 shadow-sm">
                      <span className="font-bold text-yellow-700 dark:text-yellow-300">
                        {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, totalElements)}
                      </span>
                    </div>
                    <span className="text-muted-foreground">sur</span>
                    <div className="px-2.5 sm:px-3 py-1 bg-gradient-to-r from-yellow-100 to-yellow-50 dark:from-yellow-900/50 dark:to-yellow-800/50 rounded-full border border-yellow-200 dark:border-yellow-800 shadow-sm">
                      <span className="font-bold text-yellow-700 dark:text-yellow-300">{totalElements}</span>
                    </div>
                    <span className="text-muted-foreground">utilisateurs</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
                    <div className="flex items-center gap-1.5 sm:gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-2.5 sm:px-3 py-1.5 border border-slate-200 dark:border-slate-700 shadow-sm">
                      <span className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">Par page:</span>
                      <Select value={pageSize.toString()} onValueChange={(value) => handlePageSizeChange(Number(value))}>
                        <SelectTrigger className="w-[68px] sm:w-[75px] h-8 text-xs sm:text-sm border-yellow-200 dark:border-yellow-800 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900 hover:from-yellow-100 hover:to-yellow-200 dark:hover:from-yellow-900 dark:hover:to-yellow-800 transition-all shadow-sm font-medium text-yellow-700 dark:text-yellow-300">
                          <SelectValue placeholder="Par page" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5</SelectItem>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="20">20</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                          <SelectItem value="100">100</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-2 py-1.5 border border-slate-200 dark:border-slate-700 shadow-md">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 0 || loading}
                        className="h-8 sm:h-9 px-3 sm:px-5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                      >
                        Précédent
                      </Button>
                      <div className="flex items-center gap-1.5 px-2.5 sm:px-4 py-1 sm:py-2 bg-gradient-to-br from-yellow-100 via-yellow-50 to-white dark:from-yellow-900/60 dark:via-yellow-800/40 dark:to-yellow-900/60 rounded-lg border-2 border-yellow-300 dark:border-yellow-700 shadow-sm text-xs sm:text-sm">
                        <span className="font-medium text-slate-600 dark:text-slate-400">Page</span>
                        <span className="text-sm sm:text-lg font-bold text-yellow-700 dark:text-yellow-300 min-w-[18px] text-center">{currentPage + 1}</span>
                        <span className="font-medium text-slate-400 dark:text-slate-500">/</span>
                        <span className="text-sm sm:text-lg font-semibold text-slate-700 dark:text-slate-300">{totalPages || 1}</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages - 1 || loading}
                        className="h-8 sm:h-9 px-3 sm:px-5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                      >
                        Suivant
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-[425px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. L'utilisateur sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
            <AlertDialogCancel className="w-full sm:w-auto border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800">
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteUser}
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