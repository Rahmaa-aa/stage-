import api from './axios';
import type { Team } from '../types/entities';

export const getTeams = async (): Promise<Team[]> => (await api.get('/teams')).data;
export const createTeam = async (data: Partial<Team>): Promise<Team> => (await api.post('/teams', data)).data;
export const updateTeam = async (id: string, data: Partial<Team>): Promise<Team> => (await api.patch(`/teams/${id}`, data)).data;
export const deleteTeam = async (id: string): Promise<void> => { await api.delete(`/teams/${id}`); };
