import React, { useEffect, useState } from 'react';
import { Building2, Hotel, Car, FileCheck2, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface HospitalItem {
  hospital_id: string;
  name: string;
  city_name?: string;
  cities?: { name: string };
  accreditations?: string[];
}

type ActiveServiceForm = null | 'consultation' | 'stay' | 'pickup' | 'visa';

export function ServicesPage() {
  const [hospitals, setHospitals] = useState<HospitalItem[]>([]);
  const [cityFilter, setCityFilter] = useState('');
  const [activeForm, setActiveForm] = useState<ActiveServiceForm>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const [stayDates, setStayDates] = useState({ checkIn: '2027-01-05', checkOut: '2027-01-12', propertyName: 'Green Park Serviced Suites, Chennai' });
  const [pickupInfo, setPickupInfo] = useState({ flight: 'EK 544', airport: 'Chennai International (MAA)', dropoff: 'Apollo Hospitals Greams Road', scheduledAt: '2027-01-05T10:30' });

  useEffect(() => {
    const query = cityFilter ? `?city=${encodeURIComponent(cityFilter)}` : '';
    apiFetch<HospitalItem[]>(`/directory/hospitals${query}`)
      .then(setHospitals)
      .catch(() => setHospitals([]));
  }, [cityFilter]);

  async function submitStay(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/bookings/accommodation', {
      method: 'POST',
      body: JSON.stringify({ caseId: 'case-demo-1', ...stayDates }),
    });
    setActiveForm(null);
    setConfirmation('Accommodation request submitted. Partner confirmation pending.');
  }

  async function submitPickup(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/bookings/transport', {
      method: 'POST',
      body: JSON.stringify({
        caseId: 'case-demo-1',
        tripType: 'airport_pickup',
        pickupLocation: pickupInfo.airport,
        dropoffLocation: pickupInfo.dropoff,
        scheduledAt: pickupInfo.scheduledAt,
        flightReference: pickupInfo.flight,
      }),
    });
    setActiveForm(null);
    setConfirmation('Airport pickup request created. Driver details will appear once assigned.');
  }

  return (
    <div className="space-y-4">
      {confirmation && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{confirmation}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <h1 className="text-base font-semibold text-slate-900">Coordinated Services</h1>
        <div className="grid grid-cols-3 gap-2 text-center">
          <button
            type="button"
            onClick={() => setActiveForm(activeForm === 'stay' ? null : 'stay')}
            className={`p-2.5 rounded-xl border transition ${
              activeForm === 'stay' ? 'bg-brand-50 border-brand-500' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <Hotel className="w-4 h-4 text-brand-600 mx-auto mb-1" />
            <p className="text-[11px] font-medium text-slate-800">Request Stay</p>
          </button>
          <button
            type="button"
            onClick={() => setActiveForm(activeForm === 'pickup' ? null : 'pickup')}
            className={`p-2.5 rounded-xl border transition ${
              activeForm === 'pickup' ? 'bg-brand-50 border-brand-500' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <Car className="w-4 h-4 text-brand-600 mx-auto mb-1" />
            <p className="text-[11px] font-medium text-slate-800">Airport Pickup</p>
          </button>
          <button
            type="button"
            onClick={() => setActiveForm(activeForm === 'visa' ? null : 'visa')}
            className={`p-2.5 rounded-xl border transition ${
              activeForm === 'visa' ? 'bg-brand-50 border-brand-500' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <FileCheck2 className="w-4 h-4 text-brand-600 mx-auto mb-1" />
            <p className="text-[11px] font-medium text-slate-800">Visa Checklist</p>
          </button>
        </div>

        {activeForm === 'stay' && (
          <form onSubmit={submitStay} className="pt-2 border-t border-slate-200 space-y-2.5">
            <p className="text-xs font-semibold text-slate-900">Request Hospital-Nearby Stay</p>
            <input
              type="text"
              value={stayDates.propertyName}
              onChange={(e) => setStayDates({ ...stayDates, propertyName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={stayDates.checkIn}
                onChange={(e) => setStayDates({ ...stayDates, checkIn: e.target.value })}
                className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="date"
                value={stayDates.checkOut}
                onChange={(e) => setStayDates({ ...stayDates, checkOut: e.target.value })}
                className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <button type="submit" className="w-full py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold">
              Send Stay Request
            </button>
          </form>
        )}

        {activeForm === 'pickup' && (
          <form onSubmit={submitPickup} className="pt-2 border-t border-slate-200 space-y-2.5">
            <p className="text-xs font-semibold text-slate-900">Request Airport Pickup</p>
            <input
              type="text"
              placeholder="Flight Number (e.g. EK 544)"
              value={pickupInfo.flight}
              onChange={(e) => setPickupInfo({ ...pickupInfo, flight: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={pickupInfo.airport}
              onChange={(e) => setPickupInfo({ ...pickupInfo, airport: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button type="submit" className="w-full py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold">
              Request Pickup
            </button>
          </form>
        )}

        {activeForm === 'visa' && (
          <div className="pt-2 border-t border-slate-200 space-y-2 text-xs text-slate-700">
            <p className="font-semibold text-slate-900">Medical Visa (MED) Document Checklist</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Passport valid for at least 6 months</li>
              <li>Hospital invitation letter (coordinated by OneCare India (Sandhya))</li>
              <li>Recent diagnostic reports &amp; local doctor referral</li>
            </ul>
            <p className="text-[11px] text-slate-500">
              Note: Visa issuance belongs solely to the relevant government authority.
            </p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-brand-600" />
            Verified Partner Hospitals
          </h2>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg px-2 py-1 bg-white"
          >
            <option value="">All Cities</option>
            <option value="Chennai">Chennai</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Delhi">Delhi</option>
            <option value="Mumbai">Mumbai</option>
          </select>
        </div>

        <div className="space-y-2.5">
          {hospitals.map((h) => (
            <div key={h.hospital_id} className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-slate-900">{h.name}</p>
                  <p className="text-xs text-slate-500">{h.city_name ?? h.cities?.name ?? 'India'}</p>
                </div>
                <div className="flex gap-1">
                  {h.accreditations?.map((acc) => (
                    <span
                      key={acc}
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700"
                    >
                      {acc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
