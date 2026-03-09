import api from './axios';
import type { Service } from '../types/entities';

export const getServices = async (): Promise<Service[]> => (await api.get('/services')).data;
export const createService = async (data: Partial<Service>): Promise<Service> => (await api.post('/services', data)).data;
export const updateService = async (id: string, data: Partial<Service>): Promise<Service> => (await api.patch(`/services/${id}`, data)).data;
export const deleteService = async (id: string): Promise<void> => { await api.delete(`/services/${id}`); };
