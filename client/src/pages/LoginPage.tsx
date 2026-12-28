import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

export function LoginPage() {
  const { signInWithPassword, signUpOneCare, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [portal, setPortal] = useState<'patient' | 'admin'>('patient');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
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
        await signInWithPassword(email, password);
        navigate(portal === 'admin' ? '/ops' : '/');
      } else {
        const res = await signUpOneCare({
          email,
          password,
          fullName,
          role: portal === 'admin' ? 'super_admin' : 'patient',
          adminCode: portal === 'admin' ? adminCode : '',
        });
        if (res.needsEmailConfirm) {
          setInfo('Verification email sent! Confirm your email, then sign in.');
          setMode('signin');
        } else {
          navigate(portal === 'admin' ? '/ops' : '/');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
      <div className="text-center space-y-1">
        <div className="w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center mx-auto">
          OC
        </div>
        <h1 className="text-lg font-bold text-slate-900">OneCare India (Sandhya) Sign In</h1>
        <p className="text-xs text-slate-500">
          Isolated <code className="bg-slate-100 px-1 rounded">onecare</code> schema authentication
        </p>
      </div>

      {!isConfigured && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          Supabase env vars are not configured in this preview. Add <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> to enable live login.
        </div>
      )}

      {/* Portal Switch: Patient vs Admin */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
        <button
          type="button"
          onClick={() => setPortal('patient')}
          className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
            portal === 'patient' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          Patient / User
        </button>
        <button
          type="button"
          onClick={() => setPortal('admin')}
          className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
            portal === 'admin' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Admin / Ops
        </button>
      </div>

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

        {mode === 'signup' && portal === 'admin' && (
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
            ? `Sign In as ${portal === 'admin' ? 'Admin' : 'Patient'}`
            : `Create ${portal === 'admin' ? 'Admin' : 'Patient'} Account`}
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
            ? `New to OneCare India (Sandhya)? Create ${portal === 'admin' ? 'Admin' : 'Patient'} account`
            : 'Already registered? Sign in'}
        </button>
      </div>
    </div>
  );
}
