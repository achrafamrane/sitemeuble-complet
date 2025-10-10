'use client';

import React, { useEffect, useState } from 'react';
import { useWilayas } from '../../hooks/useWilayas';
import { useTranslation } from '../../hooks/useTranslation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { LoadingSpinner } from './LoadingSpinner';

interface CommuneSelectProps {
  wilayaCode?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const CommuneSelect: React.FC<CommuneSelectProps> = ({
  wilayaCode,
  value,
  onValueChange,
  placeholder = "Sélectionner une commune",
  className,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const { wilayas, loading, loadCommunesByWilayaCode } = useWilayas();
  const [mounted, setMounted] = useState(false);
  const [communes, setCommunes] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (wilayaCode && mounted) {
      // First try to get communes from the already loaded wilayas
      const wilaya = wilayas.find(w => w.code === wilayaCode);
      if (wilaya && wilaya.communes && wilaya.communes.length > 0) {
        setCommunes(wilaya.communes);
      } else {
        // If not found, fetch communes from API
        loadCommunesByWilayaCode(wilayaCode);
      }
    } else {
      setCommunes([]);
    }
  }, [wilayaCode, wilayas, loadCommunesByWilayaCode, mounted]);

  // Update communes when wilayas data changes
  useEffect(() => {
    if (wilayaCode) {
      const wilaya = wilayas.find(w => w.code === wilayaCode);
      if (wilaya && wilaya.communes) {
        setCommunes(wilaya.communes);
      }
    }
  }, [wilayas, wilayaCode]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center p-4">
        <LoadingSpinner />
      </div>
    );
  }

  if (!wilayaCode) {
    return (
      <Select disabled>
        <SelectTrigger className={className}>
          <SelectValue placeholder={t("common.selectWilayaFirst") as string} />
        </SelectTrigger>
      </Select>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <LoadingSpinner />
        <span className="ml-2 text-sm text-gray-600">Chargement des communes...</span>
      </div>
    );
  }

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled || communes.length === 0}>
      <SelectTrigger className={className}>
        <SelectValue placeholder={communes.length === 0 ? (t("common.noCommunesAvailable") as string) : placeholder} />
      </SelectTrigger>
      <SelectContent>
        {communes.map((commune, index) => (
          <SelectItem key={`commune-select-${wilayaCode}-${commune}-${index}`} value={commune}>
            {commune}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default CommuneSelect;
