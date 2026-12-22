import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured, assertSupabase } from '../services/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId) => {
    if (!supabase || !userId) {
      setProfile(null);
      return null;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Failed to load profile:', error.message);
      setProfile(null);
      return null;
    }
    setProfile(data);
    return data;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let isMounted = true;

    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      if (!isMounted) return;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        await fetchProfile(currentSession.user.id);
      }
      if (isMounted) setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, newSession) => {
        if (!isMounted) return;
        setSession(newSession);
        setUser(newSession?.user ?? null);
        if (newSession?.user) {
          await fetchProfile(newSession.user.id);
        } else {
          setProfile(null);
        }
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signIn = async (email, password) => {
    const client = assertSupabase();
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;

    const userProfile = await fetchProfile(data.user.id);
    if (!userProfile) {
      await client.auth.signOut();
      throw new Error('Your account profile could not be loaded. Please contact the association office.');
    }
    if (!userProfile.is_active || userProfile.verification_status === 'suspended') {
      await client.auth.signOut();
      throw new Error('Your account has been deactivated or suspended. Please contact the administrator.');
    }
    return { session: data.session, user: data.user, profile: userProfile };
  };

  // SECURITY: Public registration NEVER passes a role. The database trigger ALWAYS enforces 'resident'.
  const signUpResident = async ({ fullName, email, phone, houseNumber, street, password }) => {
    const client = assertSupabase();
    const { data, error } = await client.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
          house_number: houseNumber.trim(),
          street: street.trim(),
        },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  const sendPasswordReset = async (email) => {
    const client = assertSupabase();
    const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  };

  const updatePassword = async (newPassword) => {
    const client = assertSupabase();
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) throw error;
  };

  const updateOwnProfile = async (updates) => {
    const client = assertSupabase();
    if (!user) throw new Error('Not authenticated');
    // Only permitted profile fields are sent; DB trigger also enforces immutability of role/verification_status.
    const allowed = {
      full_name: updates.full_name?.trim(),
      phone: updates.phone?.trim(),
      house_number: updates.house_number?.trim(),
      street: updates.street?.trim(),
    };
    const { data, error } = await client
      .from('profiles')
      .update(allowed)
      .eq('id', user.id)
      .select()
      .single();
    if (error) throw error;
    setProfile(data);
    return data;
  };

  const refreshProfile = async () => {
    if (user?.id) return fetchProfile(user.id);
    return null;
  };

  const value = {
    session,
    user,
    profile,
    role: profile?.role ?? null,
    loading,
    isSupabaseConfigured,
    signIn,
    signUpResident,
    signOut,
    sendPasswordReset,
    updatePassword,
    updateOwnProfile,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
