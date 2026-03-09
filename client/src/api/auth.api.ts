import api from './axios';
import type { AuthResponse, LoginDto, RegisterDto } from '../types/entities';

export const login = async (data: LoginDto): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/login', data);
    return res.data;
};

export const register = async (data: RegisterDto): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/register', data);
    return res.data;
};
