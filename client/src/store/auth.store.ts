import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '../types/entities';

interface AuthState {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
    isLoggedIn: () => boolean;
    getRole: () => UserRole | null;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            setAuth: (user, token) => set({ user, token }),
            logout: () => set({ user: null, token: null }),
            isLoggedIn: () => !!get().token,
            getRole: () => get().user?.role ?? null,
        }),
        { name: 'refcamp-auth' }
    )
);
