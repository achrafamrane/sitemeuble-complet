'use client';

import React, { useEffect, useState } from 'react';
import { useWilayas } from '../../hooks/useWilayas';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { LoadingSpinner } from './LoadingSpinner';

interface WilayaSelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  orderedByName?: boolean;
  disabled?: boolean;
}

export const WilayaSelect: React.FC<WilayaSelectProps> = ({
  value,
  onValueChange,
  placeholder = "Sélectionner une wilaya",
  className,
  orderedByName = false,
  disabled = false,
}) => {
  const { wilayas, loading, error, loadWilayas, loadWilayasOrderedByName } = useWilayas();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (orderedByName) {
      loadWilayasOrderedByName();
    } else {
      loadWilayas();
    }
  }, [loadWilayas, loadWilayasOrderedByName, orderedByName]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center p-4">
        <LoadingSpinner />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <LoadingSpinner />
        <span className="ml-2 text-sm text-gray-600">Chargement des wilayas...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-600">
        <p>Erreur lors du chargement des wilayas: {error}</p>
      </div>
    );
  }

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {wilayas.map((wilaya, index) => (
          <SelectItem key={`wilaya-select-${wilaya.id || 'unknown'}-${wilaya.code || 'unknown'}-${index}`} value={wilaya.code}>
            {wilaya.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default WilayaSelect;
