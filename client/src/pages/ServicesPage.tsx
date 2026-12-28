import { useEffect, useState } from 'react';
import { Building2, Hotel, Car, FileCheck2 } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface HospitalItem {
  hospital_id: string;
  name: string;
  city_name?: string;
  cities?: { name: string };
  accreditations?: string[];
}

export function ServicesPage() {
  const [hospitals, setHospitals] = useState<HospitalItem[]>([]);
  const [cityFilter, setCityFilter] = useState('');

  useEffect(() => {
    const query = cityFilter ? `?city=${encodeURIComponent(cityFilter)}` : '';
    apiFetch<HospitalItem[]>(`/directory/hospitals${query}`)
      .then(setHospitals)
      .catch(() => setHospitals([]));
  }, [cityFilter]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <h1 className="text-base font-semibold text-slate-900">Coordinated Services</h1>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <Hotel className="w-4 h-4 text-brand-600 mx-auto mb-1" />
            <p className="text-[11px] font-medium text-slate-800">Stay</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <Car className="w-4 h-4 text-brand-600 mx-auto mb-1" />
            <p className="text-[11px] font-medium text-slate-800">Pickup</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <FileCheck2 className="w-4 h-4 text-brand-600 mx-auto mb-1" />
            <p className="text-[11px] font-medium text-slate-800">Visa Help</p>
          </div>
        </div>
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
