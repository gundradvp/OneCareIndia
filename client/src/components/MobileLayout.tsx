import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Route,
  Building2,
  FileText,
  LifeBuoy,
  ShieldAlert,
  LayoutGrid,
  LogIn,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

interface MobileLayoutProps {
  children: React.ReactNode;
}

const MOBILE_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/hospitals', label: 'Hospitals', icon: Building2 },
  { to: '/journey', label: 'Journey', icon: Route },
  { to: '/documents', label: 'Vault', icon: FileText },
  { to: '/enquiry', label: 'Enquiry', icon: LifeBuoy },
];

const DESKTOP_NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/hospitals', label: 'Hospitals' },
  { to: '/journey', label: 'My Journey' },
  { to: '/services', label: 'Travel & Stay' },
  { to: '/documents', label: 'Documents' },
  { to: '/payments', label: 'Invoices' },
  { to: '/enquiry', label: 'Tele-Consultation' },
];

export function MobileLayout({ children }: MobileLayoutProps) {
  const location = useLocation();
  const isOps = location.pathname.startsWith('/ops');
  const { session, profile, isStaff, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-brand-600 text-white font-bold flex items-center justify-center text-sm">
              OC
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 leading-tight">OneCare India (Sandhya)</p>
              <p className="text-[11px] text-slate-500 leading-tight">
                {profile
                  ? `${profile.full_name} (${profile.roles[0] ?? 'patient'})`
                  : isOps
                  ? 'Operations Portal'
                  : 'Medical Travel Partner'}
              </p>
            </div>
          </Link>

          {/* Desktop Horizontal Navigation */}
          <nav aria-label="Desktop Navigation" className="hidden lg:flex items-center gap-5">
            {DESKTOP_NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `text-xs font-semibold py-1 border-b-2 transition ${
                    isActive
                      ? 'text-lime-600 border-lime-500'
                      : 'text-slate-700 border-transparent hover:text-sky-600'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {isStaff && (
              <Link
                to={isOps ? '/' : '/ops'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                {isOps ? 'Patient App' : 'Ops Portal'}
              </Link>
            )}

            {session ? (
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 transition"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Clinical Safety Boundary Banner (SRS Section 11.3) */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-[11px] text-amber-900 flex items-center justify-center gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-700" />
        <span>
          Coordination platform only — not an emergency service or clinical substitute. In emergencies, call 112 / local hospital.
        </span>
      </div>

      {/* Main Content: Mobile-first full width, spacious max-w-6xl on desktop */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation (Hidden on desktop lg+) */}
      {!isOps && (
        <nav
          aria-label="Patient Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
        >
          <div className="grid grid-cols-5 h-16">
            {MOBILE_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
                    isActive ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
