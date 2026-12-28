import React from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Route,
  Building2,
  Stethoscope,
  FileText,
  LifeBuoy,
  LayoutGrid,
  LogIn,
  LogOut,
  Phone,
  Mail,
  FileCode2,
} from 'lucide-react';
import { useAuth, getDefaultRouteForRole } from '../lib/AuthContext';
import { LANGUAGES, useI18n, type LangCode } from '../lib/i18n';

interface MobileLayoutProps {
  children: React.ReactNode;
}

const PUBLIC_MOBILE_NAV = [
  { to: '/', key: 'home', icon: Home },
  { to: '/hospitals', key: 'hospitals', icon: Building2 },
  { to: '/doctors', key: 'doctors', icon: Stethoscope },
  { to: '/services', key: 'services', icon: Route },
  { to: '/enquiry', key: 'enquiry', icon: LifeBuoy },
];

const AUTH_MOBILE_NAV = [
  { to: '/', key: 'home', icon: Home },
  { to: '/hospitals', key: 'hospitals', icon: Building2 },
  { to: '/journey', key: 'journey', icon: Route },
  { to: '/documents', key: 'documents', icon: FileText },
  { to: '/enquiry', key: 'enquiry', icon: LifeBuoy },
];

const DESKTOP_NAV_ITEMS = [
  { to: '/', key: 'home', authOnly: false },
  { to: '/hospitals', key: 'hospitals', authOnly: false },
  { to: '/doctors', key: 'doctors', authOnly: false },
  { to: '/blogs', key: 'blogs', authOnly: false },
  { to: '/journey', key: 'journey', authOnly: true },
  { to: '/services', key: 'services', authOnly: false },
  { to: '/documents', key: 'documents', authOnly: true },
  { to: '/payments', key: 'invoices', authOnly: true },
  { to: '/enquiry', key: 'enquiry', authOnly: false },
];

export function MobileLayout({ children }: MobileLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const isOps = location.pathname.startsWith('/ops');
  const { session, profile, roles, activeRole, setActiveRole, isStaff, isPartner, isAgent, isConfigured, signOut } = useAuth();
  const { lang, setLang, t } = useI18n();
  const isAuthenticated = !isConfigured || Boolean(session);
  const visibleDesktopNav = DESKTOP_NAV_ITEMS.filter((item) => !item.authOnly || isAuthenticated);
  const visibleMobileNav = isAuthenticated ? AUTH_MOBILE_NAV : PUBLIC_MOBILE_NAV;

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
                  ? `${profile.full_name} (${activeRole})`
                  : isOps
                  ? t('opsPortal')
                  : t('appSubtitle')}
              </p>
            </div>
          </Link>

          {/* Desktop Horizontal Navigation */}
          <nav aria-label="Desktop Navigation" className="hidden lg:flex items-center gap-5">
            {visibleDesktopNav.map(({ to, key }) => (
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
                {t(key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {session && roles.length > 1 && (
              <select
                aria-label="Switch Active Role"
                value={activeRole}
                onChange={(e) => {
                  const nextRole = e.target.value;
                  setActiveRole(nextRole);
                  navigate(getDefaultRouteForRole(nextRole));
                }}
                className="rounded-full border border-brand-300 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800"
                title="Switch between your assigned roles"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    Role: {r}
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value as LangCode)}
              className="hidden sm:block rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>

            <Link
              to="/docs"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 hover:bg-sky-100 transition print:hidden"
              title="View Developed Features & Export PDF"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('buildDocs')}</span>
            </Link>

            {(isPartner || isStaff) && (
              <Link
                to="/partner"
                className="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              >
                {t('partner')}
              </Link>
            )}
            {(isAgent || isStaff) && (
              <Link
                to="/agent"
                className="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              >
                {t('agent')}
              </Link>
            )}
            {isStaff && (
              <Link
                to={isOps ? '/' : '/ops'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                {isOps ? t('patientApp') : t('opsPortal')}
              </Link>
            )}

            {session ? (
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 transition"
                title={t('signOut')}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('signOut')}</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                {t('signIn')}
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
                <p className="text-xs text-slate-600">{t('footerTagline')}</p>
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
                <Link to="/doctors" className="block hover:text-sky-600 transition">Find Specialists</Link>
                <Link to="/blogs" className="block hover:text-sky-600 transition">Medical Travel Blogs</Link>
                <Link to="/enquiry" className="block hover:text-sky-600 transition">Contact Us</Link>
                <Link to="/services" className="block hover:text-sky-600 transition">Travel &amp; Stay</Link>
                {isAuthenticated && (
                  <Link to="/journey" className="block hover:text-sky-600 transition">Patient Journey</Link>
                )}
              </div>

              {/* Col 3: Policy & Packages */}
              <div className="space-y-2.5 text-xs text-slate-700">
                <Link to="/docs" className="block hover:text-sky-600 transition">Developed Features (PDF)</Link>
                {isAuthenticated && (
                  <Link to="/payments" className="block hover:text-sky-600 transition">Packages &amp; Invoices</Link>
                )}
                <a href="#terms" className="block hover:text-sky-600 transition">Terms &amp; Conditions</a>
                <a href="#privacy" className="block hover:text-sky-600 transition">Privacy Policy</a>
              </div>

              {/* Col 4: Get in touch */}
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-900">{t('getInTouch')}</p>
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
            {visibleMobileNav.map(({ to, key, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition ${
                    isActive ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[64px]">{t(key)}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
