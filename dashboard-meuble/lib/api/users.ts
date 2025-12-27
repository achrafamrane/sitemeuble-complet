import { API_CONFIG } from './config'
import { apiClientGet, apiClientPost, apiClientPut, apiClientDelete } from './client'

export interface User {
  id?: number
  username: string
  email: string
  password?: string
  firstName?: string
  lastName?: string
  active?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface UsersPageResponse {
  content: User[]
  pageable: {
    pageNumber: number
    pageSize: number
    sort: string
  }
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  numberOfElements: number
  size: number
  number: number
  empty: boolean
}

export interface UsersQueryParams {
  page?: number
  size?: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}

// Get all users with pagination
export async function getAllUsersPaginated(params: UsersQueryParams = {}): Promise<UsersPageResponse> {
  const queryParams = new URLSearchParams()
  
  // Always include page and size with defaults if not provided
  queryParams.append('page', (params.page ?? 0).toString())
  queryParams.append('size', (params.size ?? 10).toString())
  
  // Handle sorting - Spring Data REST uses 'sort' parameter with format 'field,direction'
  if (params.sortBy) {
    const sortValue = params.sortDir ? `${params.sortBy},${params.sortDir}` : params.sortBy;
    queryParams.append('sort', sortValue)
  }

  const endpoint = `${API_CONFIG.ENDPOINTS.USERS}/page?${queryParams.toString()}`
  return apiClientGet<UsersPageResponse>(endpoint)
}

// Get all users
export async function getAllUsers(): Promise<User[]> {
  return apiClientGet<User[]>(`${API_CONFIG.ENDPOINTS.USERS}`)
}

// Search users with pagination
export interface SearchUsersParams {
  q: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export async function searchUsersPaginated(params: SearchUsersParams): Promise<UsersPageResponse> {
  const queryParams = new URLSearchParams();
  
  queryParams.append('q', params.q);
  queryParams.append('page', (params.page ?? 0).toString());
  queryParams.append('size', (params.size ?? 10).toString());
  
  if (params.sortBy) {
    const sortValue = params.sortDir ? `${params.sortBy},${params.sortDir}` : params.sortBy;
    queryParams.append('sort', sortValue);
  }

  const endpoint = `${API_CONFIG.ENDPOINTS.USERS}/search?${queryParams.toString()}`;
  return apiClientGet<UsersPageResponse>(endpoint);
}

// Search all users (without pagination)
export async function searchAllUsers(query: string): Promise<User[]> {
  const endpoint = `${API_CONFIG.ENDPOINTS.USERS}/search-all?q=${encodeURIComponent(query)}`;
  return apiClientGet<User[]>(endpoint);
}

// Get user by ID
export async function getUserById(id: number): Promise<User> {
  return apiClientGet<User>(`${API_CONFIG.ENDPOINTS.USERS}/${id}`)
}

// Create a new user
export async function createUser(userData: User): Promise<User> {
  return apiClientPost<User>(`${API_CONFIG.ENDPOINTS.USERS}`, userData)
}

// Update user
export async function updateUser(id: number, userData: User): Promise<User> {
  return apiClientPut<User>(`${API_CONFIG.ENDPOINTS.USERS}/${id}`, userData)
}

// Delete user
export async function deleteUser(id: number): Promise<void> {
  return apiClientDelete(`${API_CONFIG.ENDPOINTS.USERS}/${id}`)
}