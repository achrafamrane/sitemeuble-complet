"use client"

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { AppDispatch, RootState } from "@/lib/store"
import {
  fetchReviews,
  fetchPendingReviews,
  updateReview,
  approveReview,
  rejectReview,
  deleteReview,
  clearError,
} from "@/lib/features/reviews/reviewsSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Star,
  MessageSquare,
  CheckCircle,
  XCircle,
  Trash2,
  Edit,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import type { Review } from "@/lib/api/reviews"

export default function ReviewsPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { reviews, pendingReviews, loading, error, currentPage, totalPages, totalElements } =
    useSelector((state: RootState) => state.reviews)

  const [selectedReview, setSelectedReview] = useState<Review | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState<"all" | "approved" | "pending">("all")
  const [filterRating, setFilterRating] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [pageSize, setPageSize] = useState(10)

  // Form state for editing
  const [editForm, setEditForm] = useState({
    customerName: "",
    customerEmail: "",
    rating: 5,
    comment: "",
    approved: false,
    verified: false,
  })

  useEffect(() => {
    dispatch(fetchReviews({ page: currentPage, size: pageSize }))
    dispatch(fetchPendingReviews())
  }, [dispatch, currentPage, pageSize])

  useEffect(() => {
    if (error) {
      setTimeout(() => {
        dispatch(clearError())
      }, 5000)
    }
  }, [error, dispatch])

  const handleEditClick = (review: Review) => {
    setSelectedReview(review)
    setEditForm({
      customerName: review.customerName,
      customerEmail: review.customerEmail,
      rating: review.rating,
      comment: review.comment,
      approved: review.approved,
      verified: review.verified,
    })
    setEditDialogOpen(true)
  }

  const handleUpdateReview = async () => {
    if (!selectedReview) return

    try {
      await dispatch(
        updateReview({
          id: selectedReview.id,
          reviewData: editForm,
        })
      ).unwrap()
      setEditDialogOpen(false)
      setSelectedReview(null)
    } catch {
      // Silently handle error
    }
  }

  const handleApprove = async (review: Review) => {
    try {
      await dispatch(approveReview(review.id)).unwrap()
    } catch {
      // Silently handle error
    }
  }

  const handleReject = async (review: Review) => {
    try {
      await dispatch(rejectReview(review.id)).unwrap()
    } catch {
      // Silently handle error
    }
  }

  const handleDeleteClick = (review: Review) => {
    setSelectedReview(review)
    setDeleteDialogOpen(true)
  }

  const handleDeleteReview = async () => {
    if (!selectedReview) return

    try {
      await dispatch(deleteReview(selectedReview.id)).unwrap()
      setDeleteDialogOpen(false)
      setSelectedReview(null)
    } catch {
      // Silently handle error
    }
  }

  const handlePageChange = (newPage: number) => {
    dispatch(fetchReviews({ page: newPage, size: pageSize }))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getFilteredReviews = () => {
    let filtered = reviews

    // Filter by status
    if (filterStatus === "approved") {
      filtered = filtered.filter((r) => r.approved)
    } else if (filterStatus === "pending") {
      filtered = filtered.filter((r) => !r.approved)
    }

    // Filter by rating
    if (filterRating !== "all") {
      filtered = filtered.filter((r) => r.rating === parseInt(filterRating))
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (r) =>
          r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.comment.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return filtered
  }

  const filteredReviews = getFilteredReviews()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Avis</h1>
          <p className="text-gray-500 mt-1">Gérez et modérez les avis clients</p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="overflow-hidden border-blue-100 hover:border-blue-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Avis</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{totalElements}</h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <MessageSquare className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-green-100 hover:border-green-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Approuvés</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {reviews.filter((r) => r.approved).length}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-orange-100 hover:border-orange-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-orange-500 to-red-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">En Attente</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">{pendingReviews.length}</h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <Clock className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-yellow-100 hover:border-yellow-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-yellow-500 to-orange-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Note Moyenne</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                  {reviews.length > 0
                    ? (
                        reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
                      ).toFixed(1)
                    : "0.0"}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <Star className="h-4 w-4 text-white fill-current" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
              <Filter className="h-4 w-4 text-white" />
            </div>
            Filtres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Rechercher</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Nom, email, produit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="approved">Approuvés</SelectItem>
                  <SelectItem value="pending">En Attente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rating">Note</Label>
              <Select value={filterRating} onValueChange={setFilterRating}>
                <SelectTrigger id="rating">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes</SelectItem>
                  <SelectItem value="5">5 étoiles</SelectItem>
                  <SelectItem value="4">4 étoiles</SelectItem>
                  <SelectItem value="3">3 étoiles</SelectItem>
                  <SelectItem value="2">2 étoiles</SelectItem>
                  <SelectItem value="1">1 étoile</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pageSize">Par page</Label>
              <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(Number(value))}>
                <SelectTrigger id="pageSize">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reviews List */}
      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="pb-4 border-b bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-600">
                  <MessageSquare className="h-4 w-4 text-white" />
                </div>
                Avis Clients
              </CardTitle>
              <CardDescription className="mt-1 font-medium">
                {filteredReviews.length} avis trouvé{filteredReviews.length > 1 ? "s" : ""}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {loading && filteredReviews.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucun avis trouvé</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((review) => (
                <Card key={review.id} className="border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 group">
                  <CardContent className="pt-4 pb-4">
                    <div className="space-y-3">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-base text-gray-900 group-hover:text-blue-600 transition-colors">{review.customerName}</h3>
                            {review.verified && (
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 text-xs font-medium">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Vérifié
                              </Badge>
                            )}
                            {review.approved ? (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300 text-xs font-medium">
                                <ThumbsUp className="h-3 w-3 mr-1" />
                                Approuvé
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300 text-xs font-medium animate-pulse">
                                <Clock className="h-3 w-3 mr-1" />
                                En Attente
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 font-medium">{review.customerEmail}</p>
                          <p className="text-xs text-gray-600">
                            <span className="font-semibold text-gray-700">{review.productName}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 ml-4 bg-gradient-to-br from-yellow-50 to-orange-50 px-2 py-1 rounded-lg border border-yellow-200">
                          {/* Rating */}
                          <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 transition-all ${
                                  i < review.rating
                                    ? "text-yellow-500 fill-current drop-shadow-sm"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-bold text-gray-900 ml-1">{review.rating}</span>
                        </div>
                      </div>

                      {/* Comment */}
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-3 border border-gray-200">
                        <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed">{review.comment}</p>
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                        <p className="text-xs text-gray-500 font-medium">{formatDate(review.createdAt)}</p>

                        <div className="flex items-center gap-1.5">
                          {!review.approved && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-600 border-green-600 hover:bg-green-50 hover:border-green-700 h-7 px-2 text-xs font-medium transition-all"
                                onClick={() => handleApprove(review)}
                                disabled={loading}
                              >
                                <ThumbsUp className="h-3 w-3 mr-1" />
                                Approuver
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-orange-600 border-orange-600 hover:bg-orange-50 hover:border-orange-700 h-7 px-2 text-xs font-medium transition-all"
                                onClick={() => handleReject(review)}
                                disabled={loading}
                              >
                                <ThumbsDown className="h-3 w-3 mr-1" />
                                Rejeter
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs font-medium hover:bg-blue-50 hover:border-blue-600 hover:text-blue-600 transition-all"
                            onClick={() => handleEditClick(review)}
                            disabled={loading}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Modifier
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 border-red-600 hover:bg-red-50 hover:border-red-700 h-7 px-2 text-xs font-medium transition-all"
                            onClick={() => handleDeleteClick(review)}
                            disabled={loading}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-6 border-t">
              <p className="text-sm text-gray-500">
                Page {currentPage + 1} sur {totalPages} ({totalElements} avis au total)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 0 || loading}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1 || loading}
                >
                  Suivant
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">Modifier l&apos;Avis</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Modifiez les détails de l&apos;avis client
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-customerName">Nom du Client</Label>
                <Input
                  id="edit-customerName"
                  value={editForm.customerName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, customerName: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-customerEmail">Email</Label>
                <Input
                  id="edit-customerEmail"
                  type="email"
                  value={editForm.customerEmail}
                  onChange={(e) =>
                    setEditForm({ ...editForm, customerEmail: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-rating">Note</Label>
              <Select
                value={editForm.rating.toString()}
                onValueChange={(value) =>
                  setEditForm({ ...editForm, rating: parseInt(value) })
                }
              >
                <SelectTrigger id="edit-rating">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 étoiles</SelectItem>
                  <SelectItem value="4">4 étoiles</SelectItem>
                  <SelectItem value="3">3 étoiles</SelectItem>
                  <SelectItem value="2">2 étoiles</SelectItem>
                  <SelectItem value="1">1 étoile</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-comment">Commentaire</Label>
              <Textarea
                id="edit-comment"
                value={editForm.comment}
                onChange={(e) =>
                  setEditForm({ ...editForm, comment: e.target.value })
                }
                rows={4}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit-approved"
                  checked={editForm.approved}
                  onChange={(e) =>
                    setEditForm({ ...editForm, approved: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <Label htmlFor="edit-approved" className="cursor-pointer">
                  Approuvé
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit-verified"
                  checked={editForm.verified}
                  onChange={(e) =>
                    setEditForm({ ...editForm, verified: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <Label htmlFor="edit-verified" className="cursor-pointer">
                  Vérifié
                </Label>
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleUpdateReview} disabled={loading}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="w-[95vw] sm:max-w-md p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">Confirmer la Suppression</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Êtes-vous sûr de vouloir supprimer cet avis ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>

          {selectedReview && (
            <div className="bg-gray-50 dark:bg-slate-800 rounded-lg p-3 sm:p-4 my-3 sm:my-4">
              <p className="font-semibold text-sm sm:text-base">{selectedReview.customerName}</p>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">{selectedReview.productName}</p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2">{selectedReview.comment}</p>
            </div>
          )}

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteReview}
              disabled={loading}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

