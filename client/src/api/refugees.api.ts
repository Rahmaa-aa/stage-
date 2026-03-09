import api from './axios';
import type { Refugee } from '../types/entities';

export const getRefugees = async (): Promise<Refugee[]> => (await api.get('/refugees')).data;
export const getRefugeesByTent = async (tentId: string): Promise<Refugee[]> => (await api.get(`/refugees?tent=${tentId}`)).data;
export const createRefugee = async (data: Partial<Refugee>): Promise<Refugee> => (await api.post('/refugees', data)).data;
export const updateRefugee = async (id: string, data: Partial<Refugee>): Promise<Refugee> => (await api.patch(`/refugees/${id}`, data)).data;
export const deleteRefugee = async (id: string): Promise<void> => { await api.delete(`/refugees/${id}`); };
