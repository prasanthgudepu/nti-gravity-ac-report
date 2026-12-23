import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        // 1. Get initial session with a 3-second timeout fallback
        const timeoutId = setTimeout(() => {
            if (!isMounted) return;
            setLoading(false);
            console.warn("Supabase connection timed out. Check your antivirus or network.");
        }, 3000);

        supabase.auth.getSession().then(({ data: { session } }) => {
            clearTimeout(timeoutId);
            if (!isMounted) return;
            setUser(session?.user ?? null);
            setLoading(false);
        }).catch((err) => {
            clearTimeout(timeoutId);
            if (!isMounted) return;
            console.error("Session error:", err);
            setLoading(false);
        });

        // 2. Listen for changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!isMounted) return;
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => {
            isMounted = false;
            clearTimeout(timeoutId);
            subscription.unsubscribe();
        };
    }, []);

    const login = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        if (error) return { success: false, error: error.message };
        return { success: true };
    };

    const signup = async (email, password) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password
        });
        if (error) return { success: false, error: error.message };
        return { success: true };
    };

    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) console.error("Error signing out:", error);
    };

    const updateProfile = async (data) => {
        // For now, we'll just update user metadata or a 'profiles' table later.
        // This is a placeholder to keep the API consistent with the previous local version.
        const { error } = await supabase.auth.updateUser({
            data: { ...data, profileComplete: true }
        });

        if (error) console.error("Error updating profile:", error);
    };

    // Derived state for legacy compatibility
    const augmentedUser = user ? {
        ...user,
        id: user.id,
        email: user.email,
        profileComplete: user.user_metadata?.profileComplete || false,
        name: user.user_metadata?.name || '',
        ...user.user_metadata
    } : null;

    return (
        <AuthContext.Provider value={{ user: augmentedUser, login, signup, updateProfile, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
