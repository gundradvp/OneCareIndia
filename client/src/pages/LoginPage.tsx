import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  User,
  Lock,
  AlertCircle,
  CheckCircle2,
  Building2,
  Briefcase,
  Handshake,
} from 'lucide-react';
import { useAuth, type PartnerOrAgentRole } from '../lib/AuthContext';

type PortalTab = 'patient' | 'hospital' | 'partner' | 'agent' | 'admin';

const PARTNER_ROLE_OPTIONS: Array<{ value: PartnerOrAgentRole; label: string }> = [
  { value: 'accommodation_partner', label: 'Hotel / Serviced Apartment Partner' },
  { value: 'transport_partner', label: 'Airport & Local Transport Partner' },
  { value: 'homecare_provider', label: 'Nursing & Home Healthcare Provider' },
  { value: 'pharmacy_partner', label: 'Licensed Pharmacy Partner' },
  { value: 'interpreter', label: 'Medical Interpreter' },
];

export function LoginPage() {
  const { signInWithPassword, signUpOneCare, applyPartnerOrAgent, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [portal, setPortal] = useState<PortalTab>('patient');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [orgName, setOrgName] = useState('');
  const [cityName, setCityName] = useState('Chennai');
  const [licenseNo, setLicenseNo] = useState('');
  const [hospitalRole, setHospitalRole] = useState<'hospital_admin' | 'doctor'>('hospital_admin');
  const [partnerRole, setPartnerRole] = useState<PartnerOrAgentRole>('accommodation_partner');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  function routeForRoles(roles: string[]) {
    if (roles.some((r) => ['super_admin', 'city_ops_manager', 'patient_coordinator', 'medical_coordinator'].includes(r))) {
      return '/ops';
    }
    if (roles.includes('referral_agent')) return '/agent';
    if (roles.some((r) => ['hospital_admin', 'doctor', 'accommodation_partner', 'transport_partner', 'homecare_provider', 'pharmacy_partner', 'interpreter'].includes(r))) {
      return '/partner';
    }
    return '/';
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const { roles } = await signInWithPassword(email, password);
        navigate(routeForRoles(roles));
      } else if (portal === 'patient' || portal === 'admin') {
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
      } else {
        const requestedRole: PartnerOrAgentRole =
          portal === 'hospital' ? hospitalRole : portal === 'agent' ? 'referral_agent' : partnerRole;
        const res = await applyPartnerOrAgent({
          email,
          password,
          fullName,
          organizationName: orgName,
          cityName,
          requestedRole,
          licenseNumber: licenseNo,
        });
        setInfo(
          res.needsEmailConfirm
            ? 'Verification email sent! Confirm your email; an Admin will review and approve your portal access.'
            : 'Application submitted! An OneCare Admin will approve your organization in /ops before you can sign in.'
        );
        setMode('signin');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  const tabs: Array<{ id: PortalTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'patient', label: 'Patient', icon: User },
    { id: 'hospital', label: 'Hospital', icon: Building2 },
    { id: 'partner', label: 'Partner', icon: Handshake },
    { id: 'agent', label: 'Agent', icon: Briefcase },
    { id: 'admin', label: 'Admin', icon: ShieldCheck },
  ];

  const isOrgApplication = mode === 'signup' && (portal === 'hospital' || portal === 'partner' || portal === 'agent');

  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
      <div className="text-center space-y-1">
        <div className="w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center mx-auto">
          OC
        </div>
        <h1 className="text-lg font-bold text-slate-900">OneCare India (Sandhya) Sign In</h1>
        <p className="text-xs text-slate-500">
          Role-scoped portals on isolated <code className="bg-slate-100 px-1 rounded">onecare</code> schema
        </p>
      </div>

      {!isConfigured && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          Supabase env vars are not configured in this preview. Add <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> to enable live multi-role login.
        </div>
      )}

      {/* 5-Portal Switch */}
      <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-100">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setPortal(id);
              setError(null);
              setInfo(null);
            }}
            className={`py-2 px-1 rounded-lg text-[11px] font-semibold flex flex-col items-center justify-center gap-1 transition ${
              portal === id ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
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

        {isOrgApplication && (
          <>
            {portal === 'hospital' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Hospital Role *</label>
                <select
                  value={hospitalRole}
                  onChange={(e) => setHospitalRole(e.target.value as 'hospital_admin' | 'doctor')}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="hospital_admin">Hospital Administrator / International Desk</option>
                  <option value="doctor">Doctor / Specialist</option>
                </select>
              </div>
            )}

            {portal === 'partner' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Partner Category *</label>
                <select
                  value={partnerRole}
                  onChange={(e) => setPartnerRole(e.target.value as PartnerOrAgentRole)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {PARTNER_ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {portal === 'agent' ? 'Agency / Travel Firm *' : 'Organization / Hospital Name *'}
                </label>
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
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Registration / License Number (Optional)
              </label>
              <input
                type="text"
                value={licenseNo}
                onChange={(e) => setLicenseNo(e.target.value)}
                placeholder="e.g. NABH / Medical Council / GSTIN"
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
            ? `Sign In (${portal.toUpperCase()})`
            : isOrgApplication
            ? `Apply for ${portal.toUpperCase()} Access`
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
            ? `Need an account? ${portal === 'hospital' || portal === 'partner' || portal === 'agent' ? `Apply as ${portal}` : `Register as ${portal}`}`
            : 'Already registered? Sign in'}
        </button>
      </div>
    </div>
  );
}
