import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  useAuth,
  pickPrimaryRole,
  getDefaultRouteForRole,
  type PartnerOrAgentRole,
} from '../lib/AuthContext';

type SignupKind = 'patient' | PartnerOrAgentRole | 'admin';

export function LoginPage() {
  const { signInWithPassword, signUpOneCare, applyPartnerOrAgent, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [signupKind, setSignupKind] = useState<SignupKind>('patient');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [orgName, setOrgName] = useState('');
  const [cityName, setCityName] = useState('Chennai');
  const [licenseNo, setLicenseNo] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const { roles } = await signInWithPassword(email, password);
        const primary = pickPrimaryRole(roles);
        navigate(getDefaultRouteForRole(primary));
      } else if (signupKind === 'patient' || signupKind === 'admin') {
        const res = await signUpOneCare({
          email,
          password,
          fullName,
          role: signupKind === 'admin' ? 'super_admin' : 'patient',
          adminCode: signupKind === 'admin' ? adminCode : '',
        });
        if (res.needsEmailConfirm) {
          setInfo('Verification email sent! Confirm your email, then sign in.');
          setMode('signin');
        } else {
          navigate(signupKind === 'admin' ? '/ops' : '/');
        }
      } else {
        const res = await applyPartnerOrAgent({
          email,
          password,
          fullName,
          organizationName: orgName,
          cityName,
          requestedRole: signupKind,
          licenseNumber: licenseNo,
        });
        setInfo(
          res.needsEmailConfirm
            ? 'Verification email sent! Confirm your email; an Admin will review and approve your access.'
            : 'Application submitted! An Admin will approve your organization in /ops before you can sign in.'
        );
        setMode('signin');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  const isOrgApplication = mode === 'signup' && signupKind !== 'patient' && signupKind !== 'admin';

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
      <div className="text-center space-y-1">
        <div className="w-11 h-11 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center mx-auto text-base">
          OC
        </div>
        <h1 className="text-lg font-bold text-slate-900">
          {mode === 'signin' ? 'Sign In to OneCare India (Sandhya)' : 'Create Your Account'}
        </h1>
        <p className="text-xs text-slate-500">
          {mode === 'signin'
            ? 'One unified login for Patients, Hospitals, Partners, Agents & Admins — your screens load automatically based on your assigned roles.'
            : 'Register as a Patient, or apply for Hospital, Partner, Agent, or Admin access.'}
        </p>
      </div>

      {!isConfigured && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          Supabase env vars are not configured in this preview. Add <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> to enable live multi-role login.
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {info && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{info}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'signup' && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Account Type *</label>
              <select
                value={signupKind}
                onChange={(e) => setSignupKind(e.target.value as SignupKind)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="patient">Patient / Family Member</option>
                <option value="hospital_admin">Hospital Administrator / Desk</option>
                <option value="doctor">Doctor / Specialist</option>
                <option value="referral_agent">Referral / Travel Agent</option>
                <option value="accommodation_partner">Accommodation / Hotel Partner</option>
                <option value="transport_partner">Transport / Fleet Partner</option>
                <option value="homecare_provider">Nursing / Home Healthcare</option>
                <option value="pharmacy_partner">Pharmacy Partner</option>
                <option value="admin">Admin / Coordinator (Setup Code)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
              <input
                required
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Dr. Ananya Rao"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </>
        )}

        {isOrgApplication && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Organization / Agency *</label>
                <input
                  required
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Organization Name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">City *</label>
                <select
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai', 'International'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">License / Registration No.</label>
              <input
                type="text"
                value={licenseNo}
                onChange={(e) => setLicenseNo(e.target.value)}
                placeholder="Optional (NABH / Medical Reg / GSTIN)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Password *</label>
          <input
            required
            minLength={6}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {mode === 'signup' && signupKind === 'admin' && (
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              OneCare Admin Setup Code *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                required
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Enter admin setup code"
                className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-60 transition"
        >
          {loading
            ? 'Please wait...'
            : mode === 'signin'
            ? 'Sign In'
            : isOrgApplication
            ? 'Submit Application'
            : 'Create Account'}
        </button>
      </form>

      <div className="text-center pt-1">
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin');
            setError(null);
            setInfo(null);
          }}
          className="text-xs font-medium text-brand-700 hover:underline"
        >
          {mode === 'signin'
            ? 'New to OneCare India (Sandhya)? Create an account'
            : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}
