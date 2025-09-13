import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './useAppSelector';
import {
  fetchWilayas,
  fetchWilayasOrderedByName,
  fetchWilayaByCode,
  fetchCommunesByWilayaCode,
  searchWilayasByName,
  selectWilayas,
  selectWilayasLoading,
  selectWilayasError,
  selectWilayaByCode,
  selectWilayaByName,
  selectCommunesByWilayaCode,
  Wilaya
} from '../store/slices/wilayasSlice';

export const useWilayas = () => {
  const dispatch = useAppDispatch();
  const wilayas = useAppSelector(selectWilayas);
  const loading = useAppSelector(selectWilayasLoading);
  const error = useAppSelector(selectWilayasError);


  // Actions
  const loadWilayas = useCallback(() => {
    dispatch(fetchWilayas());
  }, [dispatch]);

  const loadWilayasOrderedByName = useCallback(() => {
    dispatch(fetchWilayasOrderedByName());
  }, [dispatch]);

  const loadWilayaByCode = useCallback((code: string) => {
    dispatch(fetchWilayaByCode(code));
  }, [dispatch]);

  const loadCommunesByWilayaCode = useCallback((code: string) => {
    dispatch(fetchCommunesByWilayaCode(code));
  }, [dispatch]);

  const searchWilayas = useCallback((name: string) => {
    dispatch(searchWilayasByName(name));
  }, [dispatch]);

  // Get wilaya by code from the current wilayas array
  const getWilayaByCode = useCallback((code: string) => {
    return wilayas.find(wilaya => wilaya.code === code);
  }, [wilayas]);

  // Get wilaya by name from the current wilayas array
  const getWilayaByName = useCallback((name: string) => {
    return wilayas.find(wilaya => wilaya.name === name);
  }, [wilayas]);

  // Get communes by wilaya code from the current wilayas array
  const getCommunesByWilayaCode = useCallback((code: string) => {
    const wilaya = wilayas.find(w => w.code === code);
    return wilaya ? wilaya.communes : [];
  }, [wilayas]);

  // Helper functions
  const getWilayaOptions = useCallback(() => {
    return wilayas.map(wilaya => ({
      value: wilaya.code,
      label: wilaya.name,
      code: wilaya.code,
      name: wilaya.name
    }));
  }, [wilayas]);

  const getCommuneOptions = useCallback((wilayaCode: string) => {
    const wilaya = wilayas.find(w => w.code === wilayaCode);
    if (!wilaya) return [];
    
    return wilaya.communes.map(commune => ({
      value: commune,
      label: commune
    }));
  }, [wilayas]);

  const findWilayaByCode = useCallback((code: string): Wilaya | undefined => {
    return wilayas.find(wilaya => wilaya.code === code);
  }, [wilayas]);

  const findWilayaByName = useCallback((name: string): Wilaya | undefined => {
    return wilayas.find(wilaya => wilaya.name === name);
  }, [wilayas]);

  const getWilayaName = useCallback((code: string): string => {
    const wilaya = findWilayaByCode(code);
    return wilaya ? wilaya.name : '';
  }, [findWilayaByCode]);

  const getCommuneList = useCallback((wilayaCode: string): string[] => {
    const wilaya = findWilayaByCode(wilayaCode);
    return wilaya ? wilaya.communes : [];
  }, [findWilayaByCode]);

  return {
    // State
    wilayas,
    loading,
    error,
    
    // Actions
    loadWilayas,
    loadWilayasOrderedByName,
    loadWilayaByCode,
    loadCommunesByWilayaCode,
    searchWilayas,
    
    // Selectors
    getWilayaByCode,
    getWilayaByName,
    getCommunesByWilayaCode,
    
    // Helper functions
    getWilayaOptions,
    getCommuneOptions,
    findWilayaByCode,
    findWilayaByName,
    getWilayaName,
    getCommuneList,
  };
};
