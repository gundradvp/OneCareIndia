import { Link } from 'react-router-dom';
import { PhoneCall, Calendar, MapPin, ArrowRight, ShieldCheck, Plane } from 'lucide-react';

const LAUNCH_CITIES = ['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai'];

export function PatientHomePage() {
  return (
    <div className="space-y-4">
      {/* Hero / Case Summary Card */}
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-900 text-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium bg-white/20 px-2.5 py-0.5 rounded-full">
            Case #OCI-2026-1042
          </span>
          <span className="text-xs text-brand-100">Active Journey</span>
        </div>
        <h1 className="text-lg font-semibold">One trusted point of contact for your care in India</h1>
        <p className="text-xs text-brand-100 mt-1">
          Coordinated care across hospitals, medical visa, airport pickup, stay &amp; recovery.
        </p>

        <div className="mt-4 flex gap-2">
          <Link
            to="/enquiry"
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white text-brand-900 font-semibold text-xs py-2.5 px-3 rounded-xl hover:bg-brand-50 transition"
          >
            New Medical Enquiry
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/journey"
            className="inline-flex items-center justify-center bg-brand-700 text-white font-medium text-xs py-2.5 px-3 rounded-xl hover:bg-brand-500 transition"
          >
            Track Journey
          </Link>
        </div>
      </section>

      {/* Named Coordinator Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-slate-500 font-medium">
            Your Case Coordinator
          </p>
          <p className="text-sm font-semibold text-slate-900 mt-0.5">Ananya Rao</p>
          <p className="text-xs text-slate-500">Chennai &amp; South India Desk • English, Hindi, Tamil</p>
        </div>
        <a
          href="tel:+914400000000"
          className="w-10 h-10 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center hover:bg-brand-100 transition"
          aria-label="Call coordinator"
        >
          <PhoneCall className="w-4 h-4" />
        </a>
      </section>

      {/* Next Milestone */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Next Scheduled Step</h2>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
            Scheduled
          </span>
        </div>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">Video Consultation — Cardiac Sciences</p>
            <p className="text-xs text-slate-500">Apollo Hospitals Greams Road, Chennai</p>
            <p className="text-xs text-slate-700 mt-1 font-medium">Tomorrow, 11:00 AM IST</p>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-3 gap-2.5">
        <Link
          to="/documents"
          className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-brand-500 transition"
        >
          <ShieldCheck className="w-5 h-5 text-brand-600 mb-1.5" />
          <p className="text-xs font-semibold text-slate-900">Medical Vault</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Reports &amp; consent</p>
        </Link>
        <Link
          to="/services"
          className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-brand-500 transition"
        >
          <Plane className="w-5 h-5 text-brand-600 mb-1.5" />
          <p className="text-xs font-semibold text-slate-900">Travel &amp; Stay</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Visa, pickup, stay</p>
        </Link>
        <Link
          to="/payments"
          className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-brand-500 transition"
        >
          <Calendar className="w-5 h-5 text-brand-600 mb-1.5" />
          <p className="text-xs font-semibold text-slate-900">Invoices</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Quotes &amp; pay</p>
        </Link>
      </section>

      {/* Launch Cities */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center gap-1.5 mb-2.5">
          <MapPin className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-semibold text-slate-900">Active Service Cities</h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LAUNCH_CITIES.map((city) => (
            <span
              key={city}
              className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium"
            >
              {city}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
