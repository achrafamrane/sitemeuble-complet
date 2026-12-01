import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { restoreAuth, refreshToken } from '@/lib/features/auth/authSlice';
import { isTokenExpired } from '@/lib/utils/auth';

export function useAuth() {
  const dispatch = useAppDispatch();
  const { accessToken, refreshToken: refresh, isAuthenticated, loading, error } = useAppSelector((state) => state.auth);

  // Restore auth state on mount
  useEffect(() => {
    dispatch(restoreAuth());
  }, [dispatch]);

  // Check token expiration and refresh if needed
  useEffect(() => {
    if (accessToken && isTokenExpired(accessToken) && refresh) {
      dispatch(refreshToken(refresh));
    }
  }, [accessToken, refresh, dispatch]);

  return {
    isAuthenticated,
    accessToken,
    refreshToken: refresh,
    loading,
    error,
  };
}