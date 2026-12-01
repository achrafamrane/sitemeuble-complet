"use client";

import { useState, useEffect } from "react";
import {
  fetchMetaPixels,
  createMetaPixel,
  updateMetaPixel,
  toggleMetaPixel,
  toggleMetaPixelDefault,
  deleteMetaPixel,
  type MetaPixelDTO,
} from "@/lib/api/meta-pixels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, Edit2, Trash2, ShieldCheck, RefreshCw, Loader2, KeyRound } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MetaPixelsPage() {
  const [pixels, setPixels] = useState<MetaPixelDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPixel, setEditingPixel] = useState<MetaPixelDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [pixelId, setPixelId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [label, setLabel] = useState("");
  const [testEventCode, setTestEventCode] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isDefault, setIsDefault] = useState(false);

  const { toast } = useToast();

  const loadPixels = async () => {
    try {
      setLoading(true);
      const data = await fetchMetaPixels();
      setPixels(data || []);
    } catch (err: any) {
      toast({
        title: "Erreur",
        description: err.message || "Impossible de charger les pixels Meta",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPixels();
  }, []);

  const openCreateModal = () => {
    setEditingPixel(null);
    setPixelId("");
    setAccessToken("");
    setLabel("");
    setTestEventCode("");
    setIsActive(true);
    setIsDefault(false);
    setIsModalOpen(true);
  };

  const openEditModal = (p: MetaPixelDTO) => {
    setEditingPixel(p);
    setPixelId(p.pixelId);
    setAccessToken(""); // Leave empty unless modifying
    setLabel(p.label);
    setTestEventCode(p.testEventCode || "");
    setIsActive(p.isActive);
    setIsDefault(Boolean(p.isDefault));
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingPixel && (!pixelId.trim() || !/^\d{10,25}$/.test(pixelId.trim()))) {
      toast({
        title: "Pixel ID invalide",
        description: "Le Pixel ID doit être une chaîne numérique (10 à 25 chiffres).",
        variant: "destructive",
      });
      return;
    }

    if (!editingPixel && !accessToken.trim()) {
      toast({
        title: "Token requis",
        description: "Veuillez renseigner le token d'accès Meta Graph API.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      if (editingPixel) {
        await updateMetaPixel(editingPixel.id, {
          label: label.trim(),
          testEventCode: testEventCode.trim() || undefined,
          isActive,
          isDefault,
          ...(accessToken.trim() ? { accessToken: accessToken.trim() } : {}),
        });
        toast({
          title: "Succès",
          description: "Pixel Meta mis à jour avec succès.",
        });
      } else {
        await createMetaPixel({
          pixelId: pixelId.trim(),
          accessToken: accessToken.trim(),
          label: label.trim(),
          testEventCode: testEventCode.trim() || undefined,
          isActive,
          isDefault,
        });
        toast({
          title: "Succès",
          description: "Pixel Meta enregistré et chiffré (AES-256-GCM).",
        });
      }

      setIsModalOpen(false);
      loadPixels();
    } catch (err: any) {
      toast({
        title: "Erreur",
        description: err.message || "Erreur lors de l'enregistrement",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await toggleMetaPixel(id);
      loadPixels();
      toast({
        title: "Statut modifié",
        description: "L'état du pixel a été mis à jour.",
      });
    } catch (err: any) {
      toast({
        title: "Erreur",
        description: err.message || "Impossible de changer le statut",
        variant: "destructive",
      });
    }
  };

  const handleToggleDefault = async (id: number) => {
    try {
      await toggleMetaPixelDefault(id);
      loadPixels();
      toast({
        title: "Pixel par défaut mis à jour",
        description: "Le pixel par défaut a été configuré avec succès.",
      });
    } catch (err: any) {
      toast({
        title: "Erreur",
        description: err.message || "Impossible de définir le pixel par défaut",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number, pId: string) => {
    if (!confirm(`Supprimer définitivement la configuration du Pixel ${pId} ?`)) {
      return;
    }
    try {
      await deleteMetaPixel(id);
      loadPixels();
      toast({
        title: "Pixel supprimé",
        description: `Le pixel ${pId} a été supprimé.`,
      });
    } catch (err: any) {
      toast({
        title: "Erreur",
        description: err.message || "Impossible de supprimer",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-blue-600" />
            Meta Pixels & Conversions API (CAPI)
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Gérez vos pixels Facebook et leurs clés d'accès chiffrées au repos (AES-256-GCM).
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={loadPixels} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
          <Button onClick={openCreateModal} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un Pixel
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Pixels configurés</CardTitle>
          <CardDescription>
            Trafic ad URL:{" "}
            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-blue-600 font-mono">
              https://amranemeuble.com/?pixel=PIXEL_ID
            </code>
            . Lorsqu'un internaute achète, le serveur déclenche automatiquement CAPI avec le token correspondant.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : pixels.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              Aucun pixel Meta configuré. Cliquez sur <strong>"Ajouter un Pixel"</strong> pour commencer.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Label</TableHead>
                    <TableHead>Pixel ID</TableHead>
                    <TableHead>Token (Masqué)</TableHead>
                    <TableHead>Code Test CAPI</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Par défaut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pixels.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                        {p.label}
                      </TableCell>
                      <TableCell>
                        <code className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-xs font-mono font-semibold">
                          {p.pixelId}
                        </code>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1.5 text-xs font-mono text-slate-600 dark:text-slate-400">
                          <KeyRound className="h-3.5 w-3.5 text-emerald-600" />
                          {p.maskedAccessToken}
                        </span>
                      </TableCell>
                      <TableCell>
                        {p.testEventCode ? (
                          <Badge variant="outline" className="font-mono text-xs border-amber-300 bg-amber-50 text-amber-800">
                            {p.testEventCode}
                          </Badge>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggle(p.id)}
                          className="p-0 h-auto"
                        >
                          {p.isActive ? (
                            <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer">
                              Actif
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="cursor-pointer">
                              Inactif
                            </Badge>
                          )}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleDefault(p.id)}
                          className="p-0 h-auto"
                          title="Cliquer pour définir/retirer comme pixel par défaut"
                        >
                          {p.isDefault ? (
                            <Badge className="bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer">
                              Par défaut
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-slate-400 hover:text-slate-700 cursor-pointer">
                              Non
                            </Badge>
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditModal(p)}
                            title="Modifier"
                          >
                            <Edit2 className="h-4 w-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(p.id, p.pixelId)}
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Dialog for Add / Edit */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="w-[95vw] sm:max-w-md max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">
              {editingPixel ? `Modifier Pixel ${editingPixel.pixelId}` : "Enregistrer un nouveau Pixel Meta"}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Le token d'accès sera chiffré en base de données avec AES-256-GCM et ne sera jamais exposé au front-end.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div>
              <Label htmlFor="label">Nom / Label de campagne *</Label>
              <Input
                id="label"
                placeholder="Ex: Campagne Meubles Salon"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="pixelId">Pixel ID Meta *</Label>
              <Input
                id="pixelId"
                placeholder="Ex: 123456789012345"
                value={pixelId}
                onChange={(e) => setPixelId(e.target.value)}
                disabled={!!editingPixel}
                required
              />
              <p className="text-xs text-slate-500 mt-1">Identifiant numérique fourni par Meta Events Manager.</p>
            </div>

            <div>
              <Label htmlFor="accessToken">
                Access Token Meta CAPI {editingPixel ? "(Laisser vide pour conserver)" : "*"}
              </Label>
              <Input
                id="accessToken"
                type="password"
                placeholder={editingPixel ? "••••••••••••••••••••••••" : "EAAG..."}
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                required={!editingPixel}
              />
              <p className="text-xs text-slate-500 mt-1">
                Généré dans Meta Events Manager &gt; Paramètres &gt; API Conversions &gt; Générer un token.
              </p>
            </div>

            <div>
              <Label htmlFor="testEventCode">Code Test Event (Optionnel)</Label>
              <Input
                id="testEventCode"
                placeholder="Ex: TEST12345"
                value={testEventCode}
                onChange={(e) => setTestEventCode(e.target.value)}
              />
              <p className="text-xs text-slate-500 mt-1">
                Utile uniquement pour visualiser les événements dans l'onglet "Tester les événements" de Meta.
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Label htmlFor="activeToggle" className="cursor-pointer">
                Pixel Actif pour le tracking
              </Label>
              <Switch
                id="activeToggle"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <Label htmlFor="defaultToggle" className="cursor-pointer">
                  Pixel par défaut
                </Label>
                <p className="text-xs text-slate-500">
                  Activé automatiquement si aucun pixel n'est présent dans l'URL. (Un seul pixel par défaut)
                </p>
              </div>
              <Switch
                id="defaultToggle"
                checked={isDefault}
                onCheckedChange={setIsDefault}
              />
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-3 sm:pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700 text-white">
                {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingPixel ? "Enregistrer" : "Créer le Pixel"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
