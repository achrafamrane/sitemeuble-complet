import { apiClient } from './client';

export interface MetaPixelDTO {
  id: number;
  pixelId: string;
  label: string;
  maskedAccessToken: string;
  testEventCode?: string | null;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateMetaPixelInput {
  pixelId: string;
  accessToken: string;
  label: string;
  testEventCode?: string;
  isActive?: boolean;
  isDefault?: boolean;
}

export interface UpdateMetaPixelInput {
  label?: string;
  accessToken?: string;
  testEventCode?: string;
  isActive?: boolean;
  isDefault?: boolean;
}

export async function fetchMetaPixels(): Promise<MetaPixelDTO[]> {
  return apiClient<MetaPixelDTO[]>('/api/meta-pixels');
}

export async function fetchMetaPixelById(id: number): Promise<MetaPixelDTO> {
  return apiClient<MetaPixelDTO>(`/api/meta-pixels/${id}`);
}

export async function createMetaPixel(input: CreateMetaPixelInput): Promise<MetaPixelDTO> {
  return apiClient<MetaPixelDTO>('/api/meta-pixels', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateMetaPixel(id: number, input: UpdateMetaPixelInput): Promise<MetaPixelDTO> {
  return apiClient<MetaPixelDTO>(`/api/meta-pixels/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function toggleMetaPixel(id: number): Promise<MetaPixelDTO> {
  return apiClient<MetaPixelDTO>(`/api/meta-pixels/${id}/toggle`, {
    method: 'PATCH',
  });
}

export async function toggleMetaPixelDefault(id: number): Promise<MetaPixelDTO> {
  return apiClient<MetaPixelDTO>(`/api/meta-pixels/${id}/toggle-default`, {
    method: 'PATCH',
  });
}

export async function deleteMetaPixel(id: number): Promise<{ success: boolean; message: string }> {
  return apiClient<{ success: boolean; message: string }>(`/api/meta-pixels/${id}`, {
    method: 'DELETE',
  });
}
