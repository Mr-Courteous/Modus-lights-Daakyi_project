import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionId, setSessionId] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Check for session from URL fragment (Emergent Auth pattern)
        const urlHash = window.location.hash;
        if (urlHash.includes('session_id=')) {
            const sessionIdMatch = urlHash.match(/session_id=([^&]+)/);
            if (sessionIdMatch) {
                const extractedSessionId = sessionIdMatch[1];
                handleEmergentAuth(extractedSessionId);
                // Clean up URL
                window.history.replaceState({}, document.title, window.location.pathname);
                return;
            }
        }

        // Check if user is logged in from localStorage
        const savedUser = localStorage.getItem('daakyi_user');
        const savedSessionId = localStorage.getItem('daakyi_session_id');
        if (savedUser && savedSessionId) {
            try {
                setUser(JSON.parse(savedUser));
                setSessionId(savedSessionId);
                // Verify session is still valid with backend
                verifySession(savedSessionId);
            } catch (err) {
                console.error('Error loading saved session:', err);
                logout();
            }
        }
        setLoading(false);
    }, []);

    const verifySession = async (token) => {
        try {
            const response = await authAPI.getCurrentUser();
            if (response.data) {
                // Backend may return either { user: {...}, organization: {...} }
                // or a flat user object. Normalize to set `user` consistently.
                const returned = response.data;
                const normalizedUser = returned.user ? returned.user : returned;
                setUser(normalizedUser);
            }
        } catch (err) {
            console.warn('Session verification failed:', err);
            logout();
        }
    };

    const handleEmergentAuth = async (sessionId) => {
        try {
            setError(null);
            // Call backend to validate Emergent auth session
            const response = await authAPI.validateEmergentSession(sessionId);
            const { user: authUser, session_token } = response.data;

            setUser(authUser);
            setSessionId(session_token);
            localStorage.setItem('daakyi_user', JSON.stringify(authUser));
            localStorage.setItem('daakyi_session_id', session_token);
            setLoading(false);
        } catch (error) {
            console.error('Emergent auth error:', error);
            setError('Authentication failed. Please try again.');
            setLoading(false);
        }
    };

    const loginWithEmergent = () => {
        // Redirect to Emergent auth with current URL as redirect
        const currentUrl = window.location.origin + window.location.pathname;
        const emergentAuthUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(currentUrl)}`;
        window.location.href = emergentAuthUrl;
    };

    const login = async (email, password) => {
        if (!email?.trim() || !password?.trim()) {
            return { success: false, error: 'Please enter both email and password' };
        }

        setError(null);
        try {
            console.log('Logging in with:', email);
            const response = await authAPI.login(email, password);
            const { user: authUser, session_token } = response.data;

            // Set user and session from backend response
            setUser(authUser);
            setSessionId(session_token);

            // Store in localStorage
            localStorage.setItem('daakyi_user', JSON.stringify(authUser));
            localStorage.setItem('daakyi_session_id', session_token);

            return { success: true, user: authUser };
        } catch (err) {
            const errorMsg =
                err.response?.data?.detail ||
                err.message ||
                'Login failed. Please check your credentials.';
            setError(errorMsg);
            console.error('Login error:', err);
            return { success: false, error: errorMsg };
        }
    };

    const logout = async () => {
        try {
            // Attempt to call logout endpoint on backend
            await authAPI.logout();
        } catch (err) {
            console.warn('Logout API call failed:', err);
        } finally {
            setUser(null);
            setSessionId(null);
            localStorage.removeItem('daakyi_user');
            localStorage.removeItem('daakyi_session_id');
            setError(null);
        }
    };

    const value = {
        user,
        sessionId,
        loading,
        error,
        loginWithEmergent,
        login,
        logout,
        isAuthenticated: !!user
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};