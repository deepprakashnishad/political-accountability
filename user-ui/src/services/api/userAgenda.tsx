import { apiClient } from './apiClient';
import type { UserAgenda } from '../../types/index';

export interface PaginationParams {
  page?: number;
  limit?: number;
  [key: string]: any;
}

/**
 * Create a new user agenda
 * POST /api/user-agendas
 */
export async function createUserAgenda(payload: Partial<UserAgenda>): Promise<UserAgenda> {
  try {
    console.log('🔵 Creating user agenda with payload:', payload);
    const data = await apiClient.post<UserAgenda>('/api/user-agendas', payload);
    return data;
  } catch (err: any) {
    // Log detailed error info for debugging
    console.error('🔴 Backend error:', {
      status: err?.response?.status,
      statusText: err?.response?.statusText,
      data: err?.response?.data,
      message: err?.message
    });
    // Bubble up the error so callers can handle it (UI toast, etc.)
    throw err;
  }
}

/**
 * Fetch a list of user agendas
 * GET /api/user-agendas
 * Accepts optional query params for pagination/filtering
 */
export async function getUserAgendas(params?: PaginationParams): Promise<UserAgenda[]> {
  try {
    // If params are provided, pass them as query params
    const config = params ? { params } : undefined;
    const data = await apiClient.get<UserAgenda[]>('/api/user-agendas', config);
    return data;
  } catch (err) {
    throw err;
  }
}

/**
 * Fetch a single user agenda by id
 * GET /api/user-agendas/:id
 */
export async function getUserAgenda(id: string | number): Promise<UserAgenda> {
  if (!id) throw new Error('id is required')
  try {
    const data = await apiClient.get<UserAgenda>(`/api/user-agendas/${id}`);
    return data;
  } catch (err) {
    throw err;
  }
}

/**
 * Update an existing user agenda
 * PUT /api/user-agendas/:id
 */
export async function updateUserAgenda(id: string | number, payload: Partial<UserAgenda>): Promise<UserAgenda> {
  if (!id) throw new Error('id is required')
  try {
    const data = await apiClient.put<UserAgenda>(`/api/user-agendas/${id}`, payload);
    return data;
  } catch (err) {
    throw err;
  }
}

/**
 * Delete a user agenda
 * DELETE /api/user-agendas/:id
 */
export async function deleteUserAgenda(id: string | number): Promise<void> {
  if (!id) throw new Error('id is required')
  try {
    await apiClient.delete<void>(`/api/user-agendas/${id}`);
  } catch (err) {
    throw err;
  }
}

export default {
  createUserAgenda,
  getUserAgendas,
  getUserAgenda,
  updateUserAgenda,
  deleteUserAgenda,
};
