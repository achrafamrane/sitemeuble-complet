'use client';

import React, { useState, useEffect } from 'react';
import { useWilayas } from '../../hooks/useWilayas';
import WilayaSelect from '../ui/WilayaSelect';
import CommuneSelect from '../ui/CommuneSelect';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';

export const WilayaExample: React.FC = () => {
  const { 
    wilayas, 
    loading, 
    error, 
    loadWilayas, 
    searchWilayas,
    getWilayaName,
    getCommuneList,
    findWilayaByCode 
  } = useWilayas();

  const [selectedWilayaCode, setSelectedWilayaCode] = useState<string>('');
  const [selectedCommune, setSelectedCommune] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    loadWilayas();
  }, [loadWilayas]);

  const handleWilayaChange = (wilayaCode: string) => {
    setSelectedWilayaCode(wilayaCode);
    setSelectedCommune(''); // Reset commune when wilaya changes
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      searchWilayas(searchTerm.trim());
    } else {
      loadWilayas();
    }
  };

  const selectedWilaya = findWilayaByCode(selectedWilayaCode);
  const communes = getCommuneList(selectedWilayaCode);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Exemple d'utilisation des Wilayas</CardTitle>
          <CardDescription>
            Démonstration du système de gestion des wilayas et communes algériennes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Search Section */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="search">Rechercher une wilaya</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="search"
                  placeholder={t("common.searchWilaya")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch} variant="outline">
                  Rechercher
                </Button>
                <Button onClick={() => { setSearchTerm(''); loadWilayas(); }} variant="ghost">
                  Effacer
                </Button>
              </div>
            </div>
          </div>

          {/* Selection Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="wilaya-select">Wilaya</Label>
              <WilayaSelect
                value={selectedWilayaCode}
                onValueChange={handleWilayaChange}
                placeholder={t("common.selectWilaya")}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="commune-select">Commune</Label>
              <CommuneSelect
                wilayaCode={selectedWilayaCode}
                value={selectedCommune}
                onValueChange={setSelectedCommune}
                placeholder={t("common.selectCommune")}
                className="w-full"
              />
            </div>
          </div>

          {/* Selected Information */}
          {selectedWilaya && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Informations sélectionnées</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <strong>Wilaya:</strong> {selectedWilaya.name} ({selectedWilaya.code})
                </div>
                {selectedCommune && (
                  <div>
                    <strong>Commune:</strong> {selectedCommune}
                  </div>
                )}
                <div>
                  <strong>Nombre de communes:</strong> {communes.length}
                </div>
                {communes.length > 0 && (
                  <div>
                    <strong>Communes disponibles:</strong>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {communes.slice(0, 10).map((commune, index) => (
                        <Badge 
                          key={`commune-badge-${selectedWilayaCode || 'none'}-${commune}-${index}`} 
                          variant={commune === selectedCommune ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {commune}
                        </Badge>
                      ))}
                      {communes.length > 10 && (
                        <Badge variant="outline" className="text-xs">
                          +{communes.length - 10} autres...
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Statistiques</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{wilayas.length}</div>
                  <div className="text-sm text-gray-600">Wilayas</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {wilayas.reduce((total, wilaya) => total + wilaya.communes.length, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Communes totales</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {wilayas.length > 0 ? Math.round(wilayas.reduce((total, wilaya) => total + wilaya.communes.length, 0) / wilayas.length) : 0}
                  </div>
                  <div className="text-sm text-gray-600">Moyenne par wilaya</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {loading ? '...' : '✓'}
                  </div>
                  <div className="text-sm text-gray-600">Statut</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Error Display */}
          {error && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="pt-6">
                <div className="text-red-600">
                  <strong>Erreur:</strong> {error}
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WilayaExample;
