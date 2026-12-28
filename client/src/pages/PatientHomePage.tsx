import { Link } from 'react-router-dom';
import {
  PhoneCall,
  Calendar,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Plane,
  Building2,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

const LAUNCH_CITIES = ['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai'];

export function PatientHomePage() {
  const { session, isConfigured } = useAuth();
  const isAuthenticated = !isConfigured || Boolean(session);
  return (
    <div className="space-y-5">
      {/* Hero / Case Summary Card */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 text-white p-5 sm:p-7 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold bg-white/20 backdrop-blur-xs px-3 py-1 rounded-full">
                Case #OCI-2026-1042
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-brand-100">
                <Sparkles className="w-3.5 h-3.5" />
                Active Journey
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight">
              One trusted point of contact for your care in India
            </h1>
            <p className="text-xs sm:text-sm text-brand-100">
              Coordinated care across accredited hospitals, medical visa, airport pickup, stay &amp; post-treatment recovery.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2.5 shrink-0">
            <Link
              to="/hospitals"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-white text-brand-900 font-semibold text-xs sm:text-sm py-2.5 px-4 rounded-xl hover:bg-brand-50 active:scale-[0.99] transition shadow-xs"
            >
              <Building2 className="w-4 h-4" />
              Browse Hospitals
            </Link>
            <Link
              to="/enquiry"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-brand-500 text-white font-semibold text-xs sm:text-sm py-2.5 px-4 rounded-xl hover:bg-brand-400 active:scale-[0.99] transition"
            >
              New Enquiry
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Responsive 12-Col Desktop Grid / Mobile Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left / Main Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Next Milestone */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">Next Scheduled Step</h2>
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                Scheduled
              </span>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm sm:text-base font-semibold text-slate-900">
                  Video Consultation — Cardiac Sciences
                </p>
                <p className="text-xs sm:text-sm text-slate-500">Apollo Hospitals Greams Road, Chennai</p>
                <p className="text-xs text-slate-700 mt-1.5 font-semibold">Tomorrow, 11:00 AM IST</p>
              </div>
              <Link
                to="/journey"
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                Full Timeline <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

          {/* Quick Actions Grid */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              to="/hospitals"
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-brand-500 hover:shadow-sm active:scale-[0.99] transition"
            >
              <Building2 className="w-6 h-6 text-sky-600 mb-2" />
              <p className="text-xs sm:text-sm font-semibold text-slate-900">Hospitals</p>
              <p className="text-[11px] text-slate-500 mt-0.5">JCI &amp; NABH network</p>
            </Link>
            <Link
              to={isAuthenticated ? '/documents' : '/login'}
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-brand-500 hover:shadow-sm active:scale-[0.99] transition"
            >
              <ShieldCheck className="w-6 h-6 text-brand-600 mb-2" />
              <p className="text-xs sm:text-sm font-semibold text-slate-900">Medical Vault</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isAuthenticated ? 'Reports & consent' : 'Sign in to access'}
              </p>
            </Link>
            <Link
              to="/services"
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-brand-500 hover:shadow-sm active:scale-[0.99] transition"
            >
              <Plane className="w-6 h-6 text-brand-600 mb-2" />
              <p className="text-xs sm:text-sm font-semibold text-slate-900">Travel &amp; Stay</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Visa, pickup, stay</p>
            </Link>
            <Link
              to={isAuthenticated ? '/payments' : '/login'}
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-brand-500 hover:shadow-sm active:scale-[0.99] transition"
            >
              <Receipt className="w-6 h-6 text-brand-600 mb-2" />
              <p className="text-xs sm:text-sm font-semibold text-slate-900">Invoices</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isAuthenticated ? 'Quotes & pay' : 'Sign in to view'}
              </p>
            </Link>
          </section>
        </div>

        {/* Right / Coordinator & Cities Column */}
        <div className="lg:col-span-4 space-y-5">
          {/* Named Coordinator Card */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-3 shadow-xs">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Your Case Coordinator
              </p>
              <p className="text-base font-bold text-slate-900 mt-1">Ananya Rao</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Chennai &amp; South India Desk • English, Hindi, Tamil
              </p>
            </div>
            <a
              href="tel:+914400000000"
              className="w-11 h-11 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center hover:bg-brand-100 transition shrink-0"
              aria-label="Call coordinator"
            >
              <PhoneCall className="w-5 h-5" />
            </a>
          </section>

          {/* Launch Cities */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center gap-1.5 mb-3">
              <MapPin className="w-4 h-4 text-brand-600" />
              <h2 className="text-sm font-semibold text-slate-900">Active Service Cities</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {LAUNCH_CITIES.map((city) => (
                <Link
                  key={city}
                  to="/hospitals"
                  className="text-xs px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 font-medium hover:bg-brand-50 hover:text-brand-700 transition"
                >
                  {city}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
