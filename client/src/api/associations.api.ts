import api from './axios';
import type { Association } from '../types/entities';

export const getAssociations = async (): Promise<Association[]> => (await api.get('/associations')).data;
export const createAssociation = async (data: Partial<Association>): Promise<Association> => (await api.post('/associations', data)).data;
export const updateAssociation = async (id: string, data: Partial<Association>): Promise<Association> => (await api.patch(`/associations/${id}`, data)).data;
export const deleteAssociation = async (id: string): Promise<void> => { await api.delete(`/associations/${id}`); };
