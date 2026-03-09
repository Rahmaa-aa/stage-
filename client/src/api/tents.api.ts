import api from './axios';
import type { Tent } from '../types/entities';

export const getTents = async (): Promise<Tent[]> => (await api.get('/tents')).data;
export const getTentsByWorker = async (workerId: string): Promise<Tent[]> => (await api.get(`/tents?worker=${workerId}`)).data;
export const getTent = async (id: string): Promise<Tent> => (await api.get(`/tents/${id}`)).data;
export const createTent = async (data: Partial<Tent>): Promise<Tent> => (await api.post('/tents', data)).data;
export const updateTent = async (id: string, data: Partial<Tent>): Promise<Tent> => (await api.patch(`/tents/${id}`, data)).data;
export const deleteTent = async (id: string): Promise<void> => { await api.delete(`/tents/${id}`); };
