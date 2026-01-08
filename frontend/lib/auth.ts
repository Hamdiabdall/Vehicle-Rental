import { User, UserRole } from '@/types';

import Cookies from 'js-cookie';

// Token management
export const setTokens = (accessToken: string, refreshToken: string) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);

        // Sync to cookies for middleware
        Cookies.set('accessToken', accessToken, { expires: 1 }); // Expires in 1 day
        Cookies.set('refreshToken', refreshToken, { expires: 7 }); // Expires in 7 days
    }
};

export const getAccessToken = (): string | null => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('accessToken');
    }
    return null;
};

export const getRefreshToken = (): string | null => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('refreshToken');
    }
    return null;
};

export const clearTokens = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');

        // Clear cookies
        Cookies.remove('accessToken');
        Cookies.remove('refreshToken');
    }
};

// User management
export const setUser = (user: User) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(user));
    }
};

export const getUser = (): User | null => {
    if (typeof window !== 'undefined') {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch {
                return null;
            }
        }
    }
    return null;
};

export const clearUser = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('user');
    }
};

// Role checking utilities
export const hasRole = (user: User | null, roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
};

export const isClient = (user: User | null): boolean => {
    return hasRole(user, [UserRole.CLIENT]);
};

export const isEmployee = (user: User | null): boolean => {
    return hasRole(user, [UserRole.EMPLOYEE]);
};

export const isAdmin = (user: User | null): boolean => {
    return hasRole(user, [UserRole.ADMIN]);
};

export const isStaff = (user: User | null): boolean => {
    return hasRole(user, [UserRole.EMPLOYEE, UserRole.ADMIN]);
};

// Logout
export const logout = () => {
    clearTokens();
    clearUser();
    window.location.href = '/login';
};
