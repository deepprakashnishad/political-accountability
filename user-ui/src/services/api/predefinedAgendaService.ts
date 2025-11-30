import { apiClient } from './apiClient';
import type { PredefinedAgenda } from '../../types/index';

/**
 * Fetch all predefined agendas
 * GET /api/predefined-agendas
 */
export async function getPredefinedAgendas(): Promise<PredefinedAgenda[]> {
  try {
    console.log('🔵 Fetching predefined agendas...');
    const data = await apiClient.get<PredefinedAgenda[]>('/api/predefined-agendas');
    console.log('✅ Predefined agendas fetched:', data);
    return data;
  } catch (err: any) {
    console.error('🔴 Error fetching predefined agendas:', {
      status: err?.response?.status,
      message: err?.message,
      data: err?.response?.data
    });
    throw err;
  }
}

/**
 * Fetch a single predefined agenda by id
 * GET /api/predefined-agendas/:id
 */
export async function getPredefinedAgenda(id: string | number): Promise<PredefinedAgenda> {
  if (!id) throw new Error('id is required');
  try {
    const data = await apiClient.get<PredefinedAgenda>(`/api/predefined-agendas/${id}`);
    return data;
  } catch (err: any) {
    console.error('🔴 Error fetching predefined agenda:', {
      status: err?.response?.status,
      message: err?.message
    });
    throw err;
  }
}

export default {
  getPredefinedAgendas,
  getPredefinedAgenda,
};
