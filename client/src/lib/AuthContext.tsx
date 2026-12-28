import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseClientConfigured } from './supabase';

export interface OneCareProfile {
  user_id: string;
  full_name: string;
  email: string;
  roles: string[];
}

export type PartnerOrAgentRole =
  | 'hospital_admin'
  | 'doctor'
  | 'accommodation_partner'
  | 'transport_partner'
  | 'homecare_provider'
  | 'pharmacy_partner'
  | 'interpreter'
  | 'referral_agent';

const STAFF_ROLES = new Set([
  'patient_coordinator',
  'medical_coordinator',
  'finance_user',
  'support_user',
  'city_ops_manager',
  'super_admin',
]);

const PARTNER_ROLES = new Set([
  'hospital_admin',
  'doctor',
  'accommodation_partner',
  'transport_partner',
  'homecare_provider',
  'pharmacy_partner',
  'interpreter',
]);

export function getDefaultRouteForRole(role: string): string {
  if (STAFF_ROLES.has(role)) return '/ops';
  if (role === 'referral_agent') return '/agent';
  if (PARTNER_ROLES.has(role)) return '/partner';
  return '/';
}

export function pickPrimaryRole(roles: string[]): string {
  if (roles.includes('super_admin')) return 'super_admin';
  const staff = roles.find((r) => STAFF_ROLES.has(r));
  if (staff) return staff;
  if (roles.includes('referral_agent')) return 'referral_agent';
  const partner = roles.find((r) => PARTNER_ROLES.has(r));
  if (partner) return partner;
  return roles[0] ?? 'patient';
}

interface AuthState {
  session: Session | null;
  profile: OneCareProfile | null;
  roles: string[];
  activeRole: string;
  setActiveRole: (role: string) => void;
  loading: boolean;
  isConfigured: boolean;
  isStaff: boolean;
  isPartner: boolean;
  isHospital: boolean;
  isAgent: boolean;
  signInWithPassword: (email: string, password: string) => Promise<{ roles: string[] }>;
  signUpOneCare: (params: {
    email: string;
    password: string;
    fullName: string;
    role: 'patient' | 'super_admin' | 'patient_coordinator';
    adminCode?: string;
  }) => Promise<{ needsEmailConfirm: boolean }>;
  applyPartnerOrAgent: (params: {
    email: string;
    password: string;
    fullName: string;
    organizationName: string;
    cityName: string;
    requestedRole: PartnerOrAgentRole;
    licenseNumber?: string;
  }) => Promise<{ needsEmailConfirm: boolean }>;
  signInWithOtp: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<OneCareProfile | null>(null);
  const [activeRole, setActiveRoleState] = useState<string>('patient');
  const [loading, setLoading] = useState<boolean>(isSupabaseClientConfigured);

  const loadProfile = useCallback(async (activeSession: Session | null) => {
    if (!supabase || !activeSession) {
      setProfile(null);
      setActiveRoleState('patient');
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.rpc('get_my_onecare_profile');
    if (!error && data && data.user_id) {
      const prof = data as OneCareProfile;
      setProfile(prof);
      const savedRole = window.localStorage.getItem('onecare_active_role');
      if (savedRole && prof.roles.includes(savedRole)) {
        setActiveRoleState(savedRole);
      } else {
        setActiveRoleState(pickPrimaryRole(prof.roles));
      }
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

  function setActiveRole(role: string) {
    setActiveRoleState(role);
    window.localStorage.setItem('onecare_active_role', role);
  }

  async function signInWithPassword(email: string, password: string): Promise<{ roles: string[] }> {
    if (!supabase) throw new Error('Supabase is not configured');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const { data: prof, error: profErr } = await supabase.rpc('get_my_onecare_profile');
    if (!profErr && prof?.user_id && Array.isArray(prof.roles) && prof.roles.length > 0) {
      const typedProf = prof as OneCareProfile;
      setProfile(typedProf);
      setActiveRole(pickPrimaryRole(typedProf.roles));
      return { roles: typedProf.roles };
    }

    const { data: pendingApp } = await supabase
      .from('partner_applications')
      .select('status, requested_role')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (pendingApp) {
      await supabase.auth.signOut();
      if (pendingApp.status === 'pending') {
        throw new Error(`Your ${pendingApp.requested_role.replace(/_/g, ' ')} application is pending Admin approval.`);
      }
      if (pendingApp.status === 'rejected') {
        throw new Error('Your partner/agent application was not approved. Contact support.');
      }
    }

    const meta = data.user?.user_metadata as
      | { full_name?: string; requested_role?: string; admin_code?: string }
      | undefined;

    if (meta?.requested_role && ['patient', 'super_admin', 'patient_coordinator'].includes(meta.requested_role)) {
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
      return { roles: [meta.requested_role] };
    }

    await supabase.auth.signOut();
    throw new Error('This account is not registered on OneCare India (Sandhya). Please sign up first.');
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

  async function applyPartnerOrAgent(params: {
    email: string;
    password: string;
    fullName: string;
    organizationName: string;
    cityName: string;
    requestedRole: PartnerOrAgentRole;
    licenseNumber?: string;
  }): Promise<{ needsEmailConfirm: boolean }> {
    if (!supabase) throw new Error('Supabase is not configured');

    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          app: 'onecare_india',
          full_name: params.fullName,
          requested_role: params.requestedRole,
        },
      },
    });
    if (error) throw error;
    if (!data.session) {
      return { needsEmailConfirm: true };
    }

    const { error: appErr } = await supabase.rpc('submit_partner_application', {
      p_full_name: params.fullName,
      p_organization_name: params.organizationName,
      p_city_name: params.cityName,
      p_requested_role: params.requestedRole,
      p_license_number: params.licenseNumber ?? '',
    });
    if (appErr) throw appErr;

    await supabase.auth.signOut();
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
    window.localStorage.removeItem('onecare_active_role');
  }

  const roles = profile?.roles ?? [];
  const isStaff = !isSupabaseClientConfigured ? true : roles.some((r) => STAFF_ROLES.has(r));
  const isPartner = !isSupabaseClientConfigured ? true : roles.some((r) => PARTNER_ROLES.has(r));
  const isHospital = !isSupabaseClientConfigured ? true : roles.some((r) => r === 'hospital_admin' || r === 'doctor');
  const isAgent = !isSupabaseClientConfigured ? true : roles.includes('referral_agent');

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        roles,
        activeRole,
        setActiveRole,
        loading,
        isConfigured: isSupabaseClientConfigured,
        isStaff,
        isPartner,
        isHospital,
        isAgent,
        signInWithPassword,
        signUpOneCare,
        applyPartnerOrAgent,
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
