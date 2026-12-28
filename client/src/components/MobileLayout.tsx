import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Home, Route, Stethoscope, FileText, LifeBuoy, ShieldAlert, LayoutGrid, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

interface MobileLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/journey', label: 'My Journey', icon: Route },
  { to: '/services', label: 'Services', icon: Stethoscope },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/enquiry', label: 'Enquiry', icon: LifeBuoy },
];

export function MobileLayout({ children }: MobileLayoutProps) {
  const location = useLocation();
  const isOps = location.pathname.startsWith('/ops');
  const { session, profile, isStaff, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-600 text-white font-bold flex items-center justify-center text-sm">
            OC
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 leading-tight">OneCare India</p>
            <p className="text-[11px] text-slate-500 leading-tight">
              {profile ? `${profile.full_name} (${profile.roles[0] ?? 'patient'})` : isOps ? 'Operations Portal' : 'Patient Care Companion'}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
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
      </header>

      {/* Clinical Safety Boundary Banner (SRS Section 11.3) */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-[11px] text-amber-900 flex items-center gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-700" />
        <span>
          Coordination platform only — not an emergency service or clinical substitute. In emergencies, call 112 / local hospital.
        </span>
      </div>

      {/* Main Content */}
      <main className={`flex-1 w-full mx-auto ${isOps ? 'max-w-6xl p-4 sm:p-6' : 'max-w-md p-4 pb-24'}`}>
        {children}
      </main>

      {/* Mobile Bottom Navigation (SRS Appendix A) */}
      {!isOps && (
        <nav
          aria-label="Patient Navigation"
          className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 max-w-md mx-auto"
        >
          <div className="grid grid-cols-5 h-16">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
