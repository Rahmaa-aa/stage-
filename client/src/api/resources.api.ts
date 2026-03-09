import api from './axios';
import type { Resource } from '../types/entities';

export const getResources = async (): Promise<Resource[]> => (await api.get('/resources')).data;
export const createResource = async (data: Partial<Resource>): Promise<Resource> => (await api.post('/resources', data)).data;
export const updateResource = async (id: string, data: Partial<Resource>): Promise<Resource> => (await api.patch(`/resources/${id}`, data)).data;
export const deleteResource = async (id: string): Promise<void> => { await api.delete(`/resources/${id}`); };
