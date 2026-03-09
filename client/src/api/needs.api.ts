import api from './axios';
import type { Need } from '../types/entities';

export const getNeeds = async (): Promise<Need[]> => (await api.get('/needs')).data;
export const createNeed = async (data: Partial<Need>): Promise<Need> => (await api.post('/needs', data)).data;
export const updateNeed = async (id: string, data: Partial<Need>): Promise<Need> => (await api.patch(`/needs/${id}`, data)).data;
export const deleteNeed = async (id: string): Promise<void> => { await api.delete(`/needs/${id}`); };
