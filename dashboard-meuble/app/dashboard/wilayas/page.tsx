"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import {
    fetchWilayas,
    createWilaya,
    updateWilaya,
    deleteWilaya,
    fetchRegions,
    type Wilaya,
} from "@/lib/features/wilayas/wilayasSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Loader2, MapPin, AlertCircle, Search } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function WilayasPage() {
    const dispatch = useAppDispatch()
    const { items: wilayas, loading, error, regions } = useAppSelector((state) => state.wilayas)
    const { toast } = useToast()

    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [editingWilaya, setEditingWilaya] = useState<Wilaya | null>(null)
    const [wilayaToDelete, setWilayaToDelete] = useState<number | null>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(10)

    const [formData, setFormData] = useState({
        code: "",
        name: "",
        communes: "",
        region: "",
    })

    // Fetch wilayas and regions on mount
    useEffect(() => {
        dispatch(fetchWilayas())
        dispatch(fetchRegions())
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

    // Filter wilayas based on search
    const filteredWilayas = wilayas.filter(w =>
        w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.code.includes(searchQuery) ||
        w.region.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // Paginate filtered wilayas
    const paginatedWilayas = filteredWilayas.slice(page * size, (page + 1) * size)
    const totalPages = Math.ceil(filteredWilayas.length / size)

    const handleOpenDialog = (wilaya?: Wilaya) => {
        if (wilaya) {
            setEditingWilaya(wilaya)
            setFormData({
                code: wilaya.code,
                name: wilaya.name,
                communes: wilaya.communes.join(", "),
                region: wilaya.region,
            })
        } else {
            setEditingWilaya(null)
            setFormData({
                code: "",
                name: "",
                communes: "",
                region: "",
            })
        }
        setIsDialogOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const communesList = formData.communes
                .split(",")
                .map((c) => c.trim())
                .filter((c) => c.length > 0)

            const wilayaData = {
                code: formData.code,
                name: formData.name,
                communes: communesList,
                region: formData.region,
            }

            if (editingWilaya) {
                await dispatch(updateWilaya({ id: editingWilaya.id, wilaya: wilayaData })).unwrap()
                toast({
                    title: "Wilaya mise à jour",
                    description: "La wilaya a été mise à jour avec succès.",
                })
            } else {
                await dispatch(createWilaya(wilayaData)).unwrap()
                toast({
                    title: "Wilaya ajoutée",
                    description: "La nouvelle wilaya a été ajoutée avec succès.",
                })
            }
            setIsDialogOpen(false)
        } catch (error: any) {
            toast({
                title: "Erreur",
                description: error || "Une erreur est survenue",
                variant: "destructive",
            })
        }
    }

    const handleDelete = async () => {
        if (wilayaToDelete) {
            try {
                await dispatch(deleteWilaya(wilayaToDelete)).unwrap()
                toast({
                    title: "Wilaya supprimée",
                    description: "La wilaya a été supprimée avec succès.",
                })
                setIsDeleteDialogOpen(false)
                setWilayaToDelete(null)
            } catch (error: any) {
                toast({
                    title: "Erreur",
                    description: error || "Impossible de supprimer la wilaya",
                    variant: "destructive",
                })
            }
        }
    }

    const handlePageChange = (newPage: number) => {
        setPage(newPage)
    }

    const handlePageSizeChange = (newSize: number) => {
        setSize(newSize)
        setPage(0)
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-serif font-bold bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text text-transparent">
                        Wilayas
                    </h1>
                    <p className="text-muted-foreground mt-2 flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Gérez les wilayas et leurs communes
                    </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button
                            onClick={() => handleOpenDialog()}
                            disabled={loading}
                            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 transition-all duration-300 hover:scale-105 font-semibold"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Ajouter une wilaya
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto border-2 border-green-200 dark:border-green-800 shadow-2xl">
                        <DialogHeader className="border-b border-green-100 dark:border-green-900 pb-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 -mx-6 -mt-6 px-6 pt-6 mb-4">
                            <DialogTitle className="text-2xl font-serif bg-gradient-to-r from-green-700 via-emerald-700 to-green-600 dark:from-green-400 dark:via-emerald-400 dark:to-green-300 bg-clip-text text-transparent">
                                {editingWilaya ? "Modifier la wilaya" : "Ajouter une wilaya"}
                            </DialogTitle>
                            <DialogDescription className="text-base">
                                {editingWilaya ? "Modifiez les informations de la wilaya" : "Ajoutez une nouvelle wilaya"}
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="code">Code (Matricule) *</Label>
                                    <Input
                                        id="code"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        required
                                        maxLength={2}
                                        placeholder="Ex: 16"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nom de la wilaya *</Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        placeholder="Ex: Alger"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="region">Région *</Label>
                                <Select
                                    value={formData.region}
                                    onValueChange={(value) => setFormData({ ...formData, region: value })}
                                    required
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionner une région" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {regions.map((region) => (
                                            <SelectItem key={region} value={region}>
                                                {region}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="communes">Communes (séparées par des virgules)</Label>
                                <Textarea
                                    id="communes"
                                    value={formData.communes}
                                    onChange={(e) => setFormData({ ...formData, communes: e.target.value })}
                                    rows={5}
                                    placeholder="Ex: Alger Centre, Bab El Oued, Casbah..."
                                />
                                <p className="text-xs text-muted-foreground">
                                    Séparez les noms des communes par des virgules.
                                </p>
                            </div>

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsDialogOpen(false)}
                                    className="border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-300"
                                >
                                    Annuler
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 transition-all duration-300 font-semibold"
                                >
                                    {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                    {editingWilaya ? "Mettre à jour" : "Ajouter"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Rechercher par code, nom ou région..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 border-green-200 dark:border-green-800 focus:ring-green-400"
                />
            </div>

            {/* Wilayas Table */}
            <Card className="border-none shadow-xl bg-gradient-to-br from-background via-background to-green-500/5">
                <CardHeader className="bg-gradient-to-r from-green-500/10 via-green-500/5 to-transparent border-b border-green-500/10 backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text text-transparent">
                                Liste des wilayas
                            </CardTitle>
                            <CardDescription className="mt-1 text-xs text-muted-foreground/70">
                                {filteredWilayas.length} wilaya{filteredWilayas.length !== 1 ? 's' : ''} trouvée{filteredWilayas.length !== 1 ? 's' : ''}
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/5 rounded-full border border-green-500/20">
                            <span className="font-bold text-green-600 dark:text-green-400 text-lg">{filteredWilayas.length}</span>
                            <span className="text-sm text-muted-foreground">wilayas</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading && wilayas.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 space-y-4">
                            <Loader2 className="h-12 w-12 animate-spin text-green-600" />
                            <p className="text-sm text-muted-foreground">Chargement des wilayas...</p>
                        </div>
                    ) : filteredWilayas.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 space-y-4">
                            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                                <MapPin className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <div className="text-center">
                                <p className="font-medium">Aucune wilaya trouvée</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                    {searchQuery ? "Aucun résultat pour votre recherche" : "Commencez par ajouter votre première wilaya"}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-green-50/50 dark:bg-green-950/20 hover:bg-green-50 dark:hover:bg-green-950/30">
                                        <TableHead className="font-bold text-green-700 dark:text-green-300">Code</TableHead>
                                        <TableHead className="font-bold text-green-700 dark:text-green-300">Nom</TableHead>
                                        <TableHead className="font-bold text-green-700 dark:text-green-300">Région</TableHead>
                                        <TableHead className="font-bold text-green-700 dark:text-green-300">Communes</TableHead>
                                        <TableHead className="text-right font-bold text-green-700 dark:text-green-300">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedWilayas.map((wilaya) => (
                                        <TableRow key={wilaya.id} className="hover:bg-green-50/50 dark:hover:bg-green-950/20 transition-colors">
                                            <TableCell className="font-mono font-bold text-green-700 dark:text-green-300">
                                                <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700">
                                                    {wilaya.code}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="font-semibold">{wilaya.name}</TableCell>
                                            <TableCell>
                                                <Badge variant="secondary" className="text-xs">
                                                    {wilaya.region}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="max-w-md">
                                                <div className="text-sm text-muted-foreground truncate">
                                                    {wilaya.communes.length} commune{wilaya.communes.length !== 1 ? 's' : ''}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-950/50"
                                                        onClick={() => handleOpenDialog(wilaya)}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
                                                        onClick={() => {
                                                            setWilayaToDelete(wilaya.id)
                                                            setIsDeleteDialogOpen(true)
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* Pagination Controls */}
                            <div className="border-t border-green-500/10 bg-gradient-to-br from-slate-50 via-green-50/30 to-emerald-50/20 dark:from-slate-900 dark:via-green-950/30 dark:to-emerald-950/20 backdrop-blur-sm px-6 py-5">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-2 text-sm">
                                        <span className="text-muted-foreground">Affichage</span>
                                        <div className="px-3 py-1.5 bg-gradient-to-r from-green-100 to-green-50 dark:from-green-900/50 dark:to-green-800/50 rounded-full border border-green-200 dark:border-green-800 shadow-sm">
                                            <span className="font-bold text-green-700 dark:text-green-300">
                                                {page * size + 1} - {Math.min((page + 1) * size, filteredWilayas.length)}
                                            </span>
                                        </div>
                                        <span className="text-muted-foreground">sur</span>
                                        <div className="px-3 py-1.5 bg-gradient-to-r from-green-100 to-green-50 dark:from-green-900/50 dark:to-green-800/50 rounded-full border border-green-200 dark:border-green-800 shadow-sm">
                                            <span className="font-bold text-green-700 dark:text-green-300">{filteredWilayas.length}</span>
                                        </div>
                                        <span className="text-muted-foreground">wilayas</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-3 py-1.5 border border-slate-200 dark:border-slate-700 shadow-sm">
                                            <span className="text-sm text-muted-foreground whitespace-nowrap">Par page:</span>
                                            <Select value={size.toString()} onValueChange={(value) => handlePageSizeChange(Number(value))}>
                                                <SelectTrigger className="w-[75px] h-8 border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 hover:from-green-100 hover:to-green-200 dark:hover:from-green-900 dark:hover:to-green-800 transition-all shadow-sm hover:shadow-md font-medium text-green-700 dark:text-green-300">
                                                    <SelectValue placeholder="Par page" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="5">5</SelectItem>
                                                    <SelectItem value="10">10</SelectItem>
                                                    <SelectItem value="20">20</SelectItem>
                                                    <SelectItem value="50">50</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-2 py-1.5 border border-slate-200 dark:border-slate-700 shadow-md">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handlePageChange(page - 1)}
                                                disabled={page === 0 || loading}
                                                className="h-9 px-5 font-semibold bg-gradient-to-r from-green-400 to-green-300 hover:from-green-500 hover:to-green-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
                                            >
                                                Précédent
                                            </Button>
                                            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-green-100 via-green-50 to-white dark:from-green-900/60 dark:via-green-800/40 dark:to-green-900/60 rounded-lg border-2 border-green-300 dark:border-green-700 shadow-sm">
                                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Page</span>
                                                <span className="text-lg font-bold text-green-700 dark:text-green-300 min-w-[24px] text-center">{page + 1}</span>
                                                <span className="text-sm font-medium text-slate-400 dark:text-slate-500">/</span>
                                                <span className="text-lg font-semibold text-slate-700 dark:text-slate-300">{totalPages || 1}</span>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handlePageChange(page + 1)}
                                                disabled={page >= totalPages - 1 || loading}
                                                className="h-9 px-5 font-semibold bg-gradient-to-r from-green-400 to-green-300 hover:from-green-500 hover:to-green-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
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
                <AlertDialogContent className="bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
                            <AlertCircle className="h-5 w-5" />
                            Confirmer la suppression
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-base text-gray-700 dark:text-gray-300">
                            Cette action est irréversible. La wilaya sera définitivement supprimée.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800">Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
                        >
                            Supprimer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
