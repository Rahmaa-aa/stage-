import api from './axios';
import type { User, UserRole } from '../types/entities';

export const getUsers = async (role?: UserRole): Promise<User[]> => {
    const url = role ? `/users?role=${role}` : '/users';
    return (await api.get(url)).data;
};
