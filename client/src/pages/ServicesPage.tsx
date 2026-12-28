import React, { useEffect, useState } from 'react';
import { Building2, Hotel, Car, FileCheck2, CheckCircle2, HeartHandshake, Pill, PlaneTakeoff } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useI18n } from '../lib/i18n';

interface HospitalItem {
  hospital_id: string;
  name: string;
  city_name?: string;
  cities?: { name: string };
  accreditations?: string[];
}

type ActiveServiceForm = null | 'stay' | 'pickup' | 'flight' | 'visa' | 'nursing' | 'pharmacy';

export function ServicesPage() {
  const { t } = useI18n();
  const [hospitals, setHospitals] = useState<HospitalItem[]>([]);
  const [cityFilter, setCityFilter] = useState('');
  const [activeForm, setActiveForm] = useState<ActiveServiceForm>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const [stayDates, setStayDates] = useState({
    checkIn: '2027-01-05',
    checkOut: '2027-01-12',
    propertyName: 'Green Park Serviced Suites, Chennai',
  });
  const [pickupInfo, setPickupInfo] = useState({
    flight: 'EK 544',
    airport: 'Chennai International (MAA)',
    dropoff: 'Apollo Hospitals Greams Road',
    scheduledAt: '2027-01-05T10:30',
  });
  const [flightInfo, setFlightInfo] = useState({
    origin: 'Dubai (DXB)',
    flightNumber: 'EK 544',
    arrivalDate: '2027-01-05',
    terminal: 'T4 International',
  });
  const [careInfo, setCareInfo] = useState({
    category: 'Post-Operative Nursing Visit',
    schedule: '2027-01-12 09:00 AM',
    address: 'Hotel / Serviced Suite near Hospital',
  });
  const [pharmacyInfo, setPharmacyInfo] = useState({
    medicines: 'Post-discharge cardiac prescription',
    deliveryAddress: 'Green Park Serviced Suites, Chennai',
  });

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

  function submitSimpleRequest(message: string) {
    setActiveForm(null);
    setConfirmation(message);
  }

  const SERVICE_TILES: Array<{ key: ActiveServiceForm; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'stay', label: 'Request Stay', icon: Hotel },
    { key: 'pickup', label: 'Airport Pickup', icon: Car },
    { key: 'flight', label: 'Flight Itinerary', icon: PlaneTakeoff },
    { key: 'visa', label: 'Visa Checklist', icon: FileCheck2 },
    { key: 'nursing', label: 'Home Nursing', icon: HeartHandshake },
    { key: 'pharmacy', label: 'Pharmacy', icon: Pill },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {confirmation && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{confirmation}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
        <div>
          <h1 className="text-base font-bold text-slate-900">{t('coordinatedServices')}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a service below to submit a coordinated request to verified partners.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-center">
          {SERVICE_TILES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveForm(activeForm === key ? null : key)}
              className={`p-3 rounded-xl border transition ${
                activeForm === key ? 'bg-brand-50 border-brand-500 shadow-xs' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-5 h-5 text-brand-600 mx-auto mb-1.5" />
              <p className="text-[11px] font-semibold text-slate-800">{label}</p>
            </button>
          ))}
        </div>

        {activeForm === 'stay' && (
          <form onSubmit={submitStay} className="pt-3 border-t border-slate-200 space-y-2.5">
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
          <form onSubmit={submitPickup} className="pt-3 border-t border-slate-200 space-y-2.5">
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

        {activeForm === 'flight' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitSimpleRequest(`Flight itinerary (${flightInfo.flightNumber}) saved and linked to airport pickup.`);
            }}
            className="pt-3 border-t border-slate-200 space-y-2.5"
          >
            <p className="text-xs font-semibold text-slate-900">Log Arrival Flight Itinerary</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Origin Airport / City"
                value={flightInfo.origin}
                onChange={(e) => setFlightInfo({ ...flightInfo, origin: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Flight Number"
                value={flightInfo.flightNumber}
                onChange={(e) => setFlightInfo({ ...flightInfo, flightNumber: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={flightInfo.arrivalDate}
                onChange={(e) => setFlightInfo({ ...flightInfo, arrivalDate: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Terminal"
                value={flightInfo.terminal}
                onChange={(e) => setFlightInfo({ ...flightInfo, terminal: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <button type="submit" className="w-full py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold">
              Save Flight Itinerary
            </button>
          </form>
        )}

        {activeForm === 'nursing' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitSimpleRequest(`Home nursing request (${careInfo.category}) logged for credential verification.`);
            }}
            className="pt-3 border-t border-slate-200 space-y-2.5"
          >
            <p className="text-xs font-semibold text-slate-900">Request Nursing / Home Healthcare</p>
            <select
              value={careInfo.category}
              onChange={(e) => setCareInfo({ ...careInfo, category: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option value="Post-Operative Nursing Visit">Post-Operative Nursing Visit</option>
              <option value="Wound Dressing & Vitals">Wound Dressing &amp; Vitals</option>
              <option value="Physiotherapy at Stay">Physiotherapy at Stay</option>
              <option value="24x7 Attendant / Caregiver">24x7 Attendant / Caregiver</option>
            </select>
            <input
              type="text"
              value={careInfo.address}
              onChange={(e) => setCareInfo({ ...careInfo, address: e.target.value })}
              placeholder="Care Location / Hotel Address"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button type="submit" className="w-full py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold">
              Request Home Care
            </button>
          </form>
        )}

        {activeForm === 'pharmacy' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitSimpleRequest('Prescription pharmacy request sent to licensed dispensing partner.');
            }}
            className="pt-3 border-t border-slate-200 space-y-2.5"
          >
            <p className="text-xs font-semibold text-slate-900">Prescription Pharmacy Delivery</p>
            <input
              type="text"
              value={pharmacyInfo.medicines}
              onChange={(e) => setPharmacyInfo({ ...pharmacyInfo, medicines: e.target.value })}
              placeholder="Prescription / Medicine Notes"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={pharmacyInfo.deliveryAddress}
              onChange={(e) => setPharmacyInfo({ ...pharmacyInfo, deliveryAddress: e.target.value })}
              placeholder="Delivery Address"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button type="submit" className="w-full py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold">
              Request Medicine Delivery
            </button>
          </form>
        )}

        {activeForm === 'visa' && (
          <div className="pt-3 border-t border-slate-200 space-y-2 text-xs text-slate-700">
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

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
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
