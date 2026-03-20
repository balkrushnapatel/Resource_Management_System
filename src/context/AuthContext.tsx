"use client";

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'user' | 'approver' | 'maintenance';
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    updateUser: (userData: User) => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    login: async () => ({ success: false }),
    logout: () => { },
    updateUser: () => { },
    isAuthenticated: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();

    // Load user from local storage on mount
    useEffect(() => {
        const storedUser = localStorage.getItem('rms_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const login = async (email: string, password?: string): Promise<{ success: boolean; error?: string }> => {
        try {
            // If password IS provided (from Register/Login form), try real API
            if (password && password.length > 0) {
                try {
                    const res = await fetch('/api/auth/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, password }),
                    });

                    const data = await res.json();

                    if (res.ok) {
                        // Normalize role to lowercase for frontend logic
                        const normalizedUser = { ...data, role: data.role.toLowerCase() };
                        setUser(normalizedUser);
                        localStorage.setItem('rms_user', JSON.stringify(normalizedUser));
                        router.push('/dashboard');
                        return { success: true };
                    } else {
                        return { success: false, error: data.error || 'Login failed' };
                    }
                } catch (e) {
                    console.warn("API Login failed, falling back to mock if applicable", e);
                    return { success: false, error: 'Server unavailable or connection failed' };
                }
            }

            // If API fails or password incorrect, do NOT fallback to mock role unless explicit debug mode
            // For this final version, we remove the "magical" mock role assignment that confused the user.
            // But we can keep a very basic fallback for "admin@rms.com" if the API is down, just so they can test if they haven't set up DB.
            if (!password) {
                return { success: false, error: 'Password required' };
            }

            // Temporary Fallback manual check for demo if DB is down
            if (email === 'admin@rms.com' && password === 'admin123') {
                const newUser: User = { id: 'admin-mock', name: 'Admin User', email, role: 'admin' };
                setUser(newUser);
                localStorage.setItem('rms_user', JSON.stringify(newUser));
                router.push('/dashboard');
                return { success: true };
            }
            if (email === 'student@rms.com' && password === 'student123') {
                const newUser: User = { id: 'student-mock', name: 'Student User', email, role: 'user' };
                setUser(newUser);
                localStorage.setItem('rms_user', JSON.stringify(newUser));
                router.push('/dashboard');
                return { success: true };
            }

            return { success: false, error: 'Invalid credentials' };

        } catch (error) {
            console.error("Auth Error", error);
            return { success: false, error: 'Unexpected error occurred' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('rms_user');
        router.push('/login');
    };

    const updateUser = (userData: User) => {
        setUser(userData);
        localStorage.setItem('rms_user', JSON.stringify(userData));
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, updateUser, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
