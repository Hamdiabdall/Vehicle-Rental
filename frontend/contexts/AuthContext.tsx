'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginDto, RegisterDto, VerifyOtpDto, AuthResponse } from '@/types';
import api from '@/lib/api';
import { setTokens, getUser, setUser, clearTokens, clearUser } from '@/lib/auth';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (credentials: LoginDto) => Promise<void>;
    register: (data: RegisterDto) => Promise<{ verificationCode?: string }>;
    verifyOtp: (data: VerifyOtpDto) => Promise<void>;
    resendOtp: (email: string) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUserState] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Load user from localStorage on mount
    useEffect(() => {
        const loadUser = async () => {
            const savedUser = getUser();
            if (savedUser) {
                setUserState(savedUser);
                // Refresh user data from server
                try {
                    const response = await api.get('/auth/profile');
                    setUserState(response.data);
                    setUser(response.data);
                } catch (error) {
                    // Token might be invalid, clear it
                    clearTokens();
                    clearUser();
                    setUserState(null);
                }
            }
            setLoading(false);
        };

        loadUser();
    }, []);

    const login = async (credentials: LoginDto) => {
        const response = await api.post<AuthResponse>('/auth/login', credentials);
        const { accessToken, refreshToken, user: userData } = response.data;

        setTokens(accessToken, refreshToken);
        setUser(userData);
        setUserState(userData);
    };

    const register = async (data: RegisterDto) => {
        const response = await api.post('/auth/register', data);
        return response.data;
    };

    const verifyOtp = async (data: VerifyOtpDto) => {
        await api.post('/auth/verify-otp', data);
    };

    const resendOtp = async (email: string) => {
        await api.post('/auth/resend-otp', { email });
    };

    const logout = () => {
        clearTokens();
        clearUser();
        setUserState(null);
        window.location.href = '/login';
    };

    const refreshUser = async () => {
        try {
            const response = await api.get('/auth/profile');
            setUserState(response.data);
            setUser(response.data);
        } catch (error) {
            console.error('Failed to refresh user:', error);
        }
    };

    const value: AuthContextType = {
        user,
        loading,
        login,
        register,
        verifyOtp,
        resendOtp,
        logout,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
