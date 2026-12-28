import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Route,
  Building2,
  FileText,
  LifeBuoy,
  LayoutGrid,
  LogIn,
  LogOut,
  Phone,
  Mail,
  FileCode2,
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
  { to: '/doctors', label: 'Doctors' },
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
            <Link
              to="/docs"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 hover:bg-sky-100 transition print:hidden"
              title="View Developed Features & Export PDF"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Build Docs</span>
            </Link>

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

      {/* Main Content: Mobile-first full width, spacious max-w-6xl on desktop */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-10">
        {children}
      </main>

      {/* Desktop Footer */}
      {!isOps && (
        <footer className="hidden lg:block bg-gradient-to-b from-white via-sky-50/70 to-sky-100 border-t border-slate-200/80 pt-12 pb-6">
          <div className="max-w-6xl mx-auto px-8">
            <div className="grid grid-cols-4 gap-10 pb-10">
              {/* Col 1: Brand & Socials */}
              <div className="space-y-3">
                <Link to="/" className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center text-base shadow-xs">
                    OC
                  </div>
                  <span className="text-base font-bold text-slate-900">OneCare India (Sandhya)</span>
                </Link>
                <p className="text-xs text-slate-600">Your Path to Wellness Starts Here</p>
                <div className="flex items-center gap-2 pt-1">
                  {['f', 'ig', 'X', 'in', 'yt'].map((label) => (
                    <a
                      key={label}
                      href="#top"
                      aria-label={label}
                      className="w-7 h-7 rounded-full bg-sky-500 text-white text-[11px] font-bold flex items-center justify-center hover:bg-sky-600 transition"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>

              {/* Col 2: Company Links */}
              <div className="space-y-2.5 text-xs text-slate-700">
                <Link to="/hospitals" className="block hover:text-sky-600 transition">Partner Hospitals</Link>
                <Link to="/enquiry" className="block hover:text-sky-600 transition">Contact Us</Link>
                <Link to="/services" className="block hover:text-sky-600 transition">Travel &amp; Stay</Link>
                <Link to="/journey" className="block hover:text-sky-600 transition">Patient Journey</Link>
                <Link to="/documents" className="block hover:text-sky-600 transition">Medical Vault</Link>
              </div>

              {/* Col 3: Policy & Packages */}
              <div className="space-y-2.5 text-xs text-slate-700">
                <Link to="/payments" className="block hover:text-sky-600 transition">Packages &amp; Invoices</Link>
                <Link to="/docs" className="block hover:text-sky-600 transition">Developed Features (PDF)</Link>
                <Link to="/support" className="block hover:text-sky-600 transition">Support &amp; Escalations</Link>
                <a href="#terms" className="block hover:text-sky-600 transition">Terms &amp; Conditions</a>
                <a href="#privacy" className="block hover:text-sky-600 transition">Privacy Policy</a>
              </div>

              {/* Col 4: Get in touch */}
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-900">Get in touch!</p>
                <a
                  href="tel:+914400000000"
                  className="flex items-center gap-2 text-xs text-slate-700 hover:text-sky-600 transition"
                >
                  <Phone className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>+91 44 0000 0000</span>
                </a>
                <a
                  href="mailto:care@onecareindia.in"
                  className="flex items-center gap-2 text-xs text-slate-700 hover:text-sky-600 transition"
                >
                  <Mail className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>care@onecareindia.in</span>
                </a>
              </div>
            </div>

            <div className="border-t border-sky-200/70 pt-4 text-center text-[11px] text-slate-500">
              Copyright © {new Date().getFullYear()} OneCare India (Sandhya). All Rights Reserved.
            </div>
          </div>
        </footer>
      )}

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
