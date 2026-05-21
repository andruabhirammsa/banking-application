import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loginTime, setLoginTime] = useState(null);

    const api = React.useMemo(() => {
        const instance = axios.create({
            baseURL: '/api'
        });

        instance.interceptors.request.use(config => {
            const token = localStorage.getItem('token');
            if (token) config.headers.Authorization = `Bearer ${token}`;
            return config;
        });

        instance.interceptors.response.use(
            (response) => response,
            (error) => {
                console.error("API Error:", error);

                // Auth routes handle their own error toasts in the component – skip global toast
                const url = error.config?.url || '';
                const isAuthRoute = url.includes('/auth/login') ||
                    url.includes('/auth/register') ||
                    url.includes('/auth/verify-login-otp') ||
                    url.includes('/auth/request-otp-login');

                if (error.response) {
                    const data = error.response.data;
                    if (error.response.status === 401) {
                        toast.error("Session expired or unauthorized. Please log in.");
                        // Standard logout logic here if needed, but avoid circular deps
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        localStorage.removeItem('loginTime');
                        setUser(null);
                        setLoginTime(null);
                    } else if (!isAuthRoute) {
                        if (data && data.message) {
                            toast.error(data.message);
                        } else if (data && data.error) {
                            toast.error(`Server Error: ${data.error}`);
                        } else {
                            toast.error(`Error ${error.response.status}: An unexpected error occurred.`);
                        }
                    }
                } else if (error.request) {
                    if (!isAuthRoute) toast.error("No response from server. Please check your connection.");
                } else {
                    if (!isAuthRoute) toast.error(`Request Error: ${error.message}`);
                }
                return Promise.reject(error);
            }
        );

        return instance;
    }, []);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const storedTime = localStorage.getItem('loginTime');

        if (storedUser && storedUser !== "undefined") {
            try {
                setUser(JSON.parse(storedUser));
                if (storedTime) setLoginTime(parseInt(storedTime, 10));
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
                localStorage.removeItem('user');
                localStorage.removeItem('loginTime');
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const res = await api.post('/auth/login', { email, password });
        // Handle OTP step
        if (res.data?.message === 'OTP_REQUIRED') {
            return { message: 'OTP_REQUIRED', email };
        }

        // Fallback for non-OTP login (legacy support if any)
        const now = Date.now();
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        localStorage.setItem('loginTime', now.toString());
        setUser(res.data.user);
        setLoginTime(now);
        return res.data;
    };

    const requestOtpLogin = async (email) => {
        const res = await api.post('/auth/request-otp-login', { email });
        if (res.data?.message === 'OTP_SENT_SUCCESSFULLY') {
            return { message: 'OTP_SENT_SUCCESSFULLY', email };
        }
        return res.data;
    };

    const verifyLoginOtp = async (email, otp) => {
        const res = await api.post('/auth/verify-login-otp', { email, otp });
        const now = Date.now();
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        localStorage.setItem('loginTime', now.toString());
        setUser(res.data.user);
        setLoginTime(now);
        return res.data;
    };

    const register = async (userData) => {
        const res = await api.post('/auth/register', userData);
        return res.data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('loginTime');
        setUser(null);
        setLoginTime(null);
    };

    useEffect(() => {
        if (!user || !loginTime) return;

        const checkSession = () => {
            const now = Date.now();
            const elapsed = now - loginTime;
            const fifteenMins = 15 * 60 * 1000;

            if (elapsed >= fifteenMins) {
                toast.error("Session expired. Automatically logged out after 15 minutes.");
                logout();
            }
        };

        const interval = setInterval(checkSession, 1000); // Check every second
        return () => clearInterval(interval);
    }, [user, loginTime]);

    return (
        <AuthContext.Provider value={{ user, login, requestOtpLogin, verifyLoginOtp, register, logout, loading, api, loginTime }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
