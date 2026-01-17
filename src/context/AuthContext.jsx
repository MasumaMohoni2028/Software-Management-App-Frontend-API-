// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(false);
    const [authError, setAuthError] = useState(null);
    // ADD THIS FUNCTION inside AuthProvider

    const register = async (formData) => {
        try {
            setLoading(true);
            setAuthError(null);

            const res = await axiosClient.post('/auth/register/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            return { success: true, data: res.data };
        } catch (err) {
            console.error('REGISTER ERROR:', err);
            setAuthError(err.response?.data?.error || 'Registration failed');
            return { success: false };
        } finally {
            setLoading(false);
        }
    };

    // 🔹 LOGIN
    const normalizeRole = (user) => {
        if (!user?.role) return null;

        const role = user.role.toLowerCase();

        if (role === 'admin') return 'ADMIN';
        if (role === 'projectmanager' || role === 'pm') return 'PROJECT_MANAGER';
        return 'DEVELOPER';
    };

    const login = async (username, password) => {
        try {
            setLoading(true);
            setAuthError(null);

            const res = await axiosClient.post('/login/', {
                username,
                password
            });

            // ✅ TOKEN SAVE (IMPORTANT)
            localStorage.setItem('access_token', res.data.access);
            localStorage.setItem('refresh_token', res.data.refresh);

            // ✅ GET CURRENT USER
            const me = await axiosClient.get('/auth/me/');
            setUser({
                ...me.data,
                roleKey: normalizeRole(me.data)
            });

            setIsAuthenticated(true);

            return { success: true };
        } catch (err) {
            console.error('LOGIN ERROR:', err);
            setAuthError('Invalid username or password');
            setIsAuthenticated(false);
            return { success: false };
        } finally {
            setLoading(false);
        }
    };

    // 🔹 LOGOUT
    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
        setIsAuthenticated(false);
    };

    // 🔹 LOAD USER ON REFRESH
    useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    axiosClient
        .get('/auth/me/')
        .then((res) => {
            setUser({
                ...res.data,
                roleKey: normalizeRole(res.data),
            });
            setIsAuthenticated(true);
        })
        .catch(() => {
            logout();
        });
}, []);


    return (
        <AuthContext.Provider
            value={{ user, isAuthenticated, login, register, logout, loading, authError }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
