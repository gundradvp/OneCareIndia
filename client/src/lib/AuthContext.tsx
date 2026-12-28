import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseClientConfigured } from './supabase';

export interface OneCareProfile {
  user_id: string;
  full_name: string;
  email: string;
  roles: string[];
}

interface AuthState {
  session: Session | null;
  profile: OneCareProfile | null;
  loading: boolean;
  isConfigured: boolean;
  isStaff: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUpOneCare: (params: {
    email: string;
    password: string;
    fullName: string;
    role: 'patient' | 'super_admin' | 'patient_coordinator';
    adminCode?: string;
  }) => Promise<{ needsEmailConfirm: boolean }>;
  signInWithOtp: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

const STAFF_ROLES = new Set([
  'patient_coordinator',
  'medical_coordinator',
  'finance_user',
  'support_user',
  'city_ops_manager',
  'super_admin',
]);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<OneCareProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseClientConfigured);

  const loadProfile = useCallback(async (activeSession: Session | null) => {
    if (!supabase || !activeSession) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.rpc('get_my_onecare_profile');
    if (!error && data && data.user_id) {
      setProfile(data as OneCareProfile);
    } else {
      setProfile(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      loadProfile(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      loadProfile(nextSession);
    });
    return () => listener.subscription.unsubscribe();
  }, [loadProfile]);

  async function signInWithPassword(email: string, password: string) {
    if (!supabase) throw new Error('Supabase is not configured');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    // Verify user belongs to OneCare India schema
    const { data: prof, error: profErr } = await supabase.rpc('get_my_onecare_profile');
    if (profErr || !prof?.user_id || !Array.isArray(prof.roles) || prof.roles.length === 0) {
      // Check if user registered with pending metadata
      const meta = data.user?.user_metadata as { full_name?: string; requested_role?: string; admin_code?: string } | undefined;
      if (meta?.requested_role) {
        const { error: provErr } = await supabase.rpc('provision_onecare_user', {
          p_full_name: meta.full_name ?? '',
          p_requested_role: meta.requested_role,
          p_admin_code: meta.admin_code ?? '',
        });
        if (provErr) {
          await supabase.auth.signOut();
          throw provErr;
        }
        await loadProfile(data.session);
        return;
      }
      await supabase.auth.signOut();
      throw new Error('This account is not registered on OneCare India (Sandhya). Please sign up first.');
    }
    setProfile(prof as OneCareProfile);
  }

  async function signUpOneCare(params: {
    email: string;
    password: string;
    fullName: string;
    role: 'patient' | 'super_admin' | 'patient_coordinator';
    adminCode?: string;
  }): Promise<{ needsEmailConfirm: boolean }> {
    if (!supabase) throw new Error('Supabase is not configured');

    if (params.role !== 'patient' && params.adminCode !== 'ONECARE-ADMIN-2026') {
      throw new Error('Invalid OneCare Admin Setup Code');
    }

    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          app: 'onecare_india',
          full_name: params.fullName,
          requested_role: params.role,
          admin_code: params.adminCode ?? '',
        },
      },
    });
    if (error) throw error;

    if (!data.session) {
      return { needsEmailConfirm: true };
    }

    const { error: provErr } = await supabase.rpc('provision_onecare_user', {
      p_full_name: params.fullName,
      p_requested_role: params.role,
      p_admin_code: params.adminCode ?? '',
    });
    if (provErr) throw provErr;

    await loadProfile(data.session);
    return { needsEmailConfirm: false };
  }

  async function signInWithOtp(email: string) {
    if (!supabase) throw new Error('Supabase is not configured');
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) throw error;
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
  }

  const isStaff = !isSupabaseClientConfigured
    ? true
    : Boolean(profile?.roles?.some((r) => STAFF_ROLES.has(r)));

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        loading,
        isConfigured: isSupabaseClientConfigured,
        isStaff,
        signInWithPassword,
        signUpOneCare,
        signInWithOtp,
        signOut,
        refreshProfile: () => loadProfile(session),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
