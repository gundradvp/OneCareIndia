import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Hotel,
  Car,
  ClipboardCheck,
  Plus,
  X,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  FlaskConical,
  Pill,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

export interface PartnerApplicationRow {
  application_id: string;
  organization_name: string;
  city_name: string;
  requested_role: string;
  license_number: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface AgentRecord {
  agent_id: string;
  agency_name: string;
  contact_name: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  commission_pct: number;
  license_no: string;
  verification_status: 'pending' | 'verified' | 'suspended';
}

interface StayRecord {
  property_id: string;
  name: string;
  city_name: string;
  property_type: string;
  address: string;
  distance_notes: string;
  base_nightly_rate_inr: number;
  accessibility_features: string[];
  contact_phone: string;
  contact_email: string;
  maps_url: string;
  verification_status: 'pending' | 'verified' | 'suspended';
}

interface TransportRecord {
  transport_partner_id: string;
  name: string;
  city_name: string;
  contact_phone: string;
  contact_email: string;
  vehicle_types: string[];
  airport_coverage: string;
  verification_status: 'pending' | 'verified' | 'suspended';
}

interface LabRecord {
  lab_id: string;
  name: string;
  city_name: string;
  address: string;
  contact_phone: string;
  contact_email: string;
  accreditations: string[];
  home_sample_collection: boolean;
  test_categories: string[];
  verification_status: 'pending' | 'verified' | 'suspended';
}

interface PharmacyRecord {
  pharmacy_id: string;
  name: string;
  city_name: string;
  address: string;
  contact_phone: string;
  contact_email: string;
  licence_details: string;
  home_delivery: boolean;
  operating_hours: string;
  verification_status: 'pending' | 'verified' | 'suspended';
}

const CITIES = ['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai'];
const ACCESSIBILITY_OPTIONS = ['Wheelchair Elevator', 'Ground-Floor Suite', 'Grab Bars', 'Oxygen Support', 'Kitchenette'];
const VEHICLE_OPTIONS = ['Sedan', 'SUV', 'Wheelchair Van', 'Ambulance'];
const LAB_TEST_OPTIONS = ['Blood & Pathology', 'Radiology & MRI', 'Cardiac Echo/ECG', 'Pre-Op Screening', 'Biopsy & Histopathology'];

export function PartnerAgentManagementPanel({
  applications,
  onReviewApplication,
}: {
  applications: PartnerApplicationRow[];
  onReviewApplication: (appId: string, decision: 'approved' | 'rejected') => Promise<void>;
}) {
  const [subTab, setSubTab] = useState<'approvals' | 'agents' | 'stays' | 'transport' | 'labs' | 'pharmacies'>('approvals');
  const [msg, setMsg] = useState<string | null>(null);

  const [agents, setAgents] = useState<AgentRecord[]>([
    {
      agent_id: 'ag-1',
      agency_name: 'Muscat MedTravel Associates',
      contact_name: 'Tariq Al-Harthy',
      email: 'tariq@muscatmed.example',
      phone: '+968-9123-4567',
      country: 'Oman',
      city: 'Chennai',
      commission_pct: 10,
      license_no: 'OM-TRV-2041',
      verification_status: 'verified',
    },
  ]);

  const [stays, setStays] = useState<StayRecord[]>([
    {
      property_id: 'st-1',
      name: 'Green Park Serviced Suites',
      city_name: 'Chennai',
      property_type: 'Serviced Apartment',
      address: '18 Nungambakkam High Road, Chennai',
      distance_notes: '600m from Apollo Greams Road',
      base_nightly_rate_inr: 3800,
      accessibility_features: ['Wheelchair Elevator', 'Kitchenette'],
      contact_phone: '+91-44-28210000',
      contact_email: 'bookings@greenpark.example',
      maps_url: 'https://maps.google.com/?q=Nungambakkam+Chennai',
      verification_status: 'verified',
    },
  ]);

  const [transports, setTransports] = useState<TransportRecord[]>([
    {
      transport_partner_id: 'tr-1',
      name: 'CareRide Airport & Hospital Fleet',
      city_name: 'Chennai',
      contact_phone: '+91-98400-11223',
      contact_email: 'dispatch@careride.example',
      vehicle_types: ['Sedan', 'SUV', 'Wheelchair Van'],
      airport_coverage: 'MAA International & Domestic Terminals',
      verification_status: 'verified',
    },
  ]);

  const [labs, setLabs] = useState<LabRecord[]>([
    {
      lab_id: 'lab-1',
      name: 'Apollo Diagnostics Greams Road',
      city_name: 'Chennai',
      address: 'Greams Lane, Chennai',
      contact_phone: '+91-44-28290011',
      contact_email: 'labs@apollodiag.example',
      accreditations: ['NABL', 'CAP'],
      home_sample_collection: true,
      test_categories: ['Blood & Pathology', 'Radiology & MRI', 'Pre-Op Screening'],
      verification_status: 'verified',
    },
  ]);

  const [pharmacies, setPharmacies] = useState<PharmacyRecord[]>([
    {
      pharmacy_id: 'ph-1',
      name: 'MedPlus 24x7 Hospital Pharmacy',
      city_name: 'Chennai',
      address: 'Thousand Lights, Chennai',
      contact_phone: '+91-44-28295566',
      contact_email: 'rx@medplus.example',
      licence_details: 'TN-DL-20B-44821',
      home_delivery: true,
      operating_hours: '24x7',
      verification_status: 'verified',
    },
  ]);

  // Modal state
  const [modalKind, setModalKind] = useState<null | 'agent' | 'stay' | 'transport' | 'lab' | 'pharmacy'>(null);
  const [agentForm, setAgentForm] = useState<Omit<AgentRecord, 'agent_id'>>({
    agency_name: '',
    contact_name: '',
    email: '',
    phone: '',
    country: 'UAE',
    city: 'Chennai',
    commission_pct: 10,
    license_no: '',
    verification_status: 'verified',
  });
  const [stayForm, setStayForm] = useState<Omit<StayRecord, 'property_id'>>({
    name: '',
    city_name: 'Chennai',
    property_type: 'Serviced Apartment',
    address: '',
    distance_notes: '',
    base_nightly_rate_inr: 3500,
    accessibility_features: ['Wheelchair Elevator'],
    contact_phone: '',
    contact_email: '',
    maps_url: '',
    verification_status: 'verified',
  });
  const [transForm, setTransForm] = useState<Omit<TransportRecord, 'transport_partner_id'>>({
    name: '',
    city_name: 'Chennai',
    contact_phone: '',
    contact_email: '',
    vehicle_types: ['Sedan', 'SUV'],
    airport_coverage: '',
    verification_status: 'verified',
  });
  const [labForm, setLabForm] = useState<Omit<LabRecord, 'lab_id'>>({
    name: '',
    city_name: 'Chennai',
    address: '',
    contact_phone: '',
    contact_email: '',
    accreditations: ['NABL'],
    home_sample_collection: true,
    test_categories: ['Blood & Pathology', 'Pre-Op Screening'],
    verification_status: 'verified',
  });
  const [pharmForm, setPharmForm] = useState<Omit<PharmacyRecord, 'pharmacy_id'>>({
    name: '',
    city_name: 'Chennai',
    address: '',
    contact_phone: '',
    contact_email: '',
    licence_details: '',
    home_delivery: true,
    operating_hours: '24x7',
    verification_status: 'verified',
  });

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('referral_agents')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) setAgents(data as AgentRecord[]);
      });
    supabase
      .from('accommodation_partners')
      .select('*, cities(name)')
      .then(({ data }) => {
        if (data && data.length > 0) {
          setStays(
            data.map((r: Record<string, unknown>) => ({
              property_id: String(r.property_id),
              name: String(r.name ?? ''),
              city_name: (r.cities as { name?: string } | null)?.name ?? 'Chennai',
              property_type: String(r.property_type ?? 'Serviced Apartment'),
              address: String(r.address ?? ''),
              distance_notes: String(r.distance_notes ?? ''),
              base_nightly_rate_inr: Number(r.base_nightly_rate_inr ?? 0),
              accessibility_features: (r.accessibility_features as string[]) ?? [],
              contact_phone: String(r.contact_phone ?? ''),
              contact_email: String(r.contact_email ?? ''),
              maps_url: String(r.maps_url ?? ''),
              verification_status: (r.verification_status as StayRecord['verification_status']) ?? 'verified',
            }))
          );
        }
      });
    supabase
      .from('transport_partners')
      .select('*, cities(name)')
      .then(({ data }) => {
        if (data && data.length > 0) {
          setTransports(
            data.map((r: Record<string, unknown>) => ({
              transport_partner_id: String(r.transport_partner_id),
              name: String(r.name ?? ''),
              city_name: (r.cities as { name?: string } | null)?.name ?? 'Chennai',
              contact_phone: String(r.contact_phone ?? ''),
              contact_email: String(r.contact_email ?? ''),
              vehicle_types: (r.vehicle_types as string[]) ?? ['Sedan'],
              airport_coverage: String(r.airport_coverage ?? ''),
              verification_status: (r.verification_status as TransportRecord['verification_status']) ?? 'verified',
            }))
          );
        }
      });
    supabase
      .from('lab_partners')
      .select('*, cities(name)')
      .then(({ data }) => {
        if (data && data.length > 0) {
          setLabs(
            data.map((r: Record<string, unknown>) => ({
              lab_id: String(r.lab_id),
              name: String(r.name ?? ''),
              city_name: (r.cities as { name?: string } | null)?.name ?? 'Chennai',
              address: String(r.address ?? ''),
              contact_phone: String(r.contact_phone ?? ''),
              contact_email: String(r.contact_email ?? ''),
              accreditations: (r.accreditations as string[]) ?? ['NABL'],
              home_sample_collection: Boolean(r.home_sample_collection),
              test_categories: (r.test_categories as string[]) ?? [],
              verification_status: (r.verification_status as LabRecord['verification_status']) ?? 'verified',
            }))
          );
        }
      });
    supabase
      .from('pharmacy_partners')
      .select('*, cities(name)')
      .then(({ data }) => {
        if (data && data.length > 0) {
          setPharmacies(
            data.map((r: Record<string, unknown>) => ({
              pharmacy_id: String(r.pharmacy_id),
              name: String(r.name ?? ''),
              city_name: (r.cities as { name?: string } | null)?.name ?? 'Chennai',
              address: String(r.address ?? ''),
              contact_phone: String(r.contact_phone ?? ''),
              contact_email: String(r.contact_email ?? ''),
              licence_details: String(r.licence_details ?? ''),
              home_delivery: Boolean(r.home_delivery),
              operating_hours: String(r.operating_hours ?? '24x7'),
              verification_status: (r.verification_status as PharmacyRecord['verification_status']) ?? 'verified',
            }))
          );
        }
      });
  }, []);

  async function saveAgent(e: React.FormEvent) {
    e.preventDefault();
    if (supabase) {
      const { data, error } = await supabase
        .from('referral_agents')
        .insert(agentForm)
        .select('*')
        .single();
      if (!error && data) {
        setAgents((prev) => [data as AgentRecord, ...prev]);
        setModalKind(null);
        setMsg(`Referral Agent "${agentForm.agency_name}" onboarded!`);
        return;
      }
    }
    setAgents((prev) => [{ ...agentForm, agent_id: `ag-${Date.now()}` }, ...prev]);
    setModalKind(null);
    setMsg(`Referral Agent "${agentForm.agency_name}" onboarded!`);
  }

  async function saveStay(e: React.FormEvent) {
    e.preventDefault();
    if (supabase) {
      const { data: cityRow } = await supabase
        .from('cities')
        .select('city_id')
        .ilike('name', stayForm.city_name)
        .maybeSingle();
      if (cityRow) {
        const { data, error } = await supabase
          .from('accommodation_partners')
          .insert({
            name: stayForm.name,
            city_id: cityRow.city_id,
            property_type: stayForm.property_type,
            address: stayForm.address,
            distance_notes: stayForm.distance_notes,
            base_nightly_rate_inr: Number(stayForm.base_nightly_rate_inr) || 0,
            accessibility_features: stayForm.accessibility_features,
            contact_phone: stayForm.contact_phone,
            contact_email: stayForm.contact_email,
            maps_url: stayForm.maps_url,
            verification_status: stayForm.verification_status,
          })
          .select('property_id')
          .single();
        if (!error && data) {
          setStays((prev) => [{ ...stayForm, property_id: data.property_id }, ...prev]);
          setModalKind(null);
          setMsg(`Stay Partner "${stayForm.name}" onboarded!`);
          return;
        }
      }
    }
    setStays((prev) => [{ ...stayForm, property_id: `st-${Date.now()}` }, ...prev]);
    setModalKind(null);
    setMsg(`Stay Partner "${stayForm.name}" onboarded!`);
  }

  async function saveTransport(e: React.FormEvent) {
    e.preventDefault();
    if (supabase) {
      const { data: cityRow } = await supabase
        .from('cities')
        .select('city_id')
        .ilike('name', transForm.city_name)
        .maybeSingle();
      if (cityRow) {
        const { data, error } = await supabase
          .from('transport_partners')
          .insert({
            name: transForm.name,
            city_id: cityRow.city_id,
            contact_phone: transForm.contact_phone,
            contact_email: transForm.contact_email,
            vehicle_types: transForm.vehicle_types,
            airport_coverage: transForm.airport_coverage,
            verification_status: transForm.verification_status,
          })
          .select('transport_partner_id')
          .single();
        if (!error && data) {
          setTransports((prev) => [{ ...transForm, transport_partner_id: data.transport_partner_id }, ...prev]);
          setModalKind(null);
          setMsg(`Transport Partner "${transForm.name}" onboarded!`);
          return;
        }
      }
    }
    setTransports((prev) => [{ ...transForm, transport_partner_id: `tr-${Date.now()}` }, ...prev]);
    setModalKind(null);
    setMsg(`Transport Partner "${transForm.name}" onboarded!`);
  }

  async function saveLab(e: React.FormEvent) {
    e.preventDefault();
    if (supabase) {
      const { data: cityRow } = await supabase.from('cities').select('city_id').ilike('name', labForm.city_name).maybeSingle();
      if (cityRow) {
        const { data, error } = await supabase
          .from('lab_partners')
          .insert({
            name: labForm.name,
            city_id: cityRow.city_id,
            address: labForm.address,
            contact_phone: labForm.contact_phone,
            contact_email: labForm.contact_email,
            accreditations: labForm.accreditations,
            home_sample_collection: labForm.home_sample_collection,
            test_categories: labForm.test_categories,
            verification_status: labForm.verification_status,
          })
          .select('lab_id')
          .single();
        if (!error && data) {
          setLabs((prev) => [{ ...labForm, lab_id: data.lab_id }, ...prev]);
          setModalKind(null);
          setMsg(`Lab Partner "${labForm.name}" onboarded!`);
          return;
        }
      }
    }
    setLabs((prev) => [{ ...labForm, lab_id: `lab-${Date.now()}` }, ...prev]);
    setModalKind(null);
    setMsg(`Lab Partner "${labForm.name}" onboarded!`);
  }

  async function savePharmacy(e: React.FormEvent) {
    e.preventDefault();
    if (supabase) {
      const { data: cityRow } = await supabase.from('cities').select('city_id').ilike('name', pharmForm.city_name).maybeSingle();
      if (cityRow) {
        const { data, error } = await supabase
          .from('pharmacy_partners')
          .insert({
            name: pharmForm.name,
            city_id: cityRow.city_id,
            address: pharmForm.address,
            contact_phone: pharmForm.contact_phone,
            contact_email: pharmForm.contact_email,
            licence_details: pharmForm.licence_details,
            home_delivery: pharmForm.home_delivery,
            operating_hours: pharmForm.operating_hours,
            verification_status: pharmForm.verification_status,
          })
          .select('pharmacy_id')
          .single();
        if (!error && data) {
          setPharmacies((prev) => [{ ...pharmForm, pharmacy_id: data.pharmacy_id }, ...prev]);
          setModalKind(null);
          setMsg(`Pharmacy Partner "${pharmForm.name}" onboarded!`);
          return;
        }
      }
    }
    setPharmacies((prev) => [{ ...pharmForm, pharmacy_id: `ph-${Date.now()}` }, ...prev]);
    setModalKind(null);
    setMsg(`Pharmacy Partner "${pharmForm.name}" onboarded!`);
  }

  return (
    <div className="space-y-5">
      {/* Sub-Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('approvals')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
              subTab === 'approvals' ? 'bg-sky-500 text-white border-sky-500' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            Applications ({applications.filter((a) => a.status === 'pending').length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('agents')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
              subTab === 'agents' ? 'bg-sky-500 text-white border-sky-500' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Referral Agents ({agents.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('stays')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
              subTab === 'stays' ? 'bg-sky-500 text-white border-sky-500' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <Hotel className="w-4 h-4" />
            Stay Partners ({stays.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('transport')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
              subTab === 'transport' ? 'bg-sky-500 text-white border-sky-500' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <Car className="w-4 h-4" />
            Transport ({transports.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('labs')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
              subTab === 'labs' ? 'bg-sky-500 text-white border-sky-500' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            Lab Partners ({labs.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('pharmacies')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
              subTab === 'pharmacies' ? 'bg-sky-500 text-white border-sky-500' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <Pill className="w-4 h-4" />
            Pharmacy Partners ({pharmacies.length})
          </button>
        </div>

        {subTab !== 'approvals' && (
          <button
            type="button"
            onClick={() =>
              setModalKind(
                subTab === 'agents'
                  ? 'agent'
                  : subTab === 'stays'
                  ? 'stay'
                  : subTab === 'transport'
                  ? 'transport'
                  : subTab === 'labs'
                  ? 'lab'
                  : 'pharmacy'
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Onboard{' '}
            {subTab === 'agents'
              ? 'Agent'
              : subTab === 'stays'
              ? 'Stay Partner'
              : subTab === 'transport'
              ? 'Transport Partner'
              : subTab === 'labs'
              ? 'Lab Partner'
              : 'Pharmacy Partner'}
          </button>
        )}
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* 1. Pending Applications */}
      {subTab === 'approvals' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Hospital, Partner &amp; Agent Sign-Up Applications</h2>
            <span className="text-xs text-slate-500">{applications.length} total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Organization</th>
                  <th className="px-4 py-2.5 font-semibold">Role</th>
                  <th className="px-4 py-2.5 font-semibold">City</th>
                  <th className="px-4 py-2.5 font-semibold">License</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.application_id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{app.organization_name}</td>
                    <td className="px-4 py-3 text-slate-600">{app.requested_role}</td>
                    <td className="px-4 py-3 text-slate-600">{app.city_name}</td>
                    <td className="px-4 py-3 text-slate-500">{app.license_number ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full font-medium ${
                          app.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : app.status === 'rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {app.status === 'pending' && (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => onReviewApplication(app.application_id, 'approved')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => onReviewApplication(app.application_id, 'rejected')}
                            className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-semibold hover:bg-red-100"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {applications.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      No pending partner, hospital, or agent applications.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Referral Agents */}
      {subTab === 'agents' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {agents.map((a) => (
            <div key={a.agent_id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{a.agency_name}</h3>
                  <p className="text-xs text-slate-500">{a.contact_name} • {a.country} ({a.city} Desk)</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 uppercase">
                  {a.verification_status}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-slate-600 pt-1">
                {a.phone && <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{a.phone}</span>}
                {a.email && <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" />{a.email}</span>}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <span>License: {a.license_no || '—'}</span>
                <span className="font-semibold text-brand-700">Referral Fee: {a.commission_pct}%</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Stay Partners */}
      {subTab === 'stays' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stays.map((s) => (
            <div key={s.property_id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{s.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-sky-600" />
                    {s.city_name} • {s.property_type}
                  </p>
                </div>
                <span className="text-xs font-bold text-brand-700">INR {s.base_nightly_rate_inr}/night</span>
              </div>
              <p className="text-xs text-slate-600">{s.address} {s.distance_notes ? `• ${s.distance_notes}` : ''}</p>
              <div className="flex flex-wrap gap-1">
                {s.accessibility_features.map((f) => (
                  <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-medium">{f}</span>
                ))}
              </div>
              {s.maps_url && (
                <a href={s.maps_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-sky-600 hover:underline">
                  <ExternalLink className="w-3 h-3" /> Open Google Maps
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 4. Transport Partners */}
      {subTab === 'transport' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {transports.map((t) => (
            <div key={t.transport_partner_id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{t.name}</h3>
                  <p className="text-xs text-slate-500">{t.city_name} • {t.airport_coverage || 'City & Airport Transfers'}</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 uppercase">
                  {t.verification_status}
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {t.vehicle_types.map((v) => (
                  <span key={v} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">{v}</span>
                ))}
              </div>
              <p className="text-xs text-slate-600 flex items-center gap-2 pt-1">
                <Phone className="w-3 h-3" /> {t.contact_phone}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* 5. Lab Partners */}
      {subTab === 'labs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {labs.map((l) => (
            <div key={l.lab_id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{l.name}</h3>
                  <p className="text-xs text-slate-500">{l.city_name} • {l.address}</p>
                </div>
                <div className="flex gap-1">
                  {l.accreditations.map((a) => (
                    <span key={a} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">{a}</span>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {l.test_categories.map((tc) => (
                  <span key={tc} className="text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-medium">{tc}</span>
                ))}
              </div>
              <div className="flex items-center justify-between pt-1 text-xs text-slate-600">
                <span>{l.home_sample_collection ? 'Home Sample Collection Available' : 'Walk-in Lab'}</span>
                {l.contact_phone && <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{l.contact_phone}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. Pharmacy Partners */}
      {subTab === 'pharmacies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pharmacies.map((p) => (
            <div key={p.pharmacy_id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-500">{p.city_name} • {p.address}</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 uppercase">
                  {p.operating_hours}
                </span>
              </div>
              <p className="text-xs text-slate-600">Licence: {p.licence_details || 'Verified'}</p>
              <div className="flex items-center justify-between pt-1 text-xs text-slate-600">
                <span>{p.home_delivery ? 'Hotel/Home Rx Delivery' : 'Counter Pickup'}</span>
                {p.contact_phone && <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{p.contact_phone}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Onboarding Modals */}
      {modalKind && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Onboard{' '}
                {modalKind === 'agent'
                  ? 'Referral Agent'
                  : modalKind === 'stay'
                  ? 'Accommodation Partner'
                  : modalKind === 'transport'
                  ? 'Transport Partner'
                  : modalKind === 'lab'
                  ? 'Diagnostic Lab Partner'
                  : 'Pharmacy Partner'}
              </h3>
              <button type="button" onClick={() => setModalKind(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalKind === 'agent' && (
              <form onSubmit={saveAgent} className="p-5 space-y-3 text-xs">
                <input required placeholder="Agency Name *" value={agentForm.agency_name} onChange={(e) => setAgentForm({ ...agentForm, agency_name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <input required placeholder="Contact Person *" value={agentForm.contact_name} onChange={(e) => setAgentForm({ ...agentForm, contact_name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <div className="grid grid-cols-2 gap-2">
                  <input required placeholder="Country *" value={agentForm.country} onChange={(e) => setAgentForm({ ...agentForm, country: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                  <select value={agentForm.city} onChange={(e) => setAgentForm({ ...agentForm, city: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white">
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="tel" placeholder="Phone" value={agentForm.phone} onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                  <input type="email" placeholder="Email" value={agentForm.email} onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input placeholder="License / Tax ID" value={agentForm.license_no} onChange={(e) => setAgentForm({ ...agentForm, license_no: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                  <input type="number" placeholder="Commission %" value={agentForm.commission_pct} onChange={(e) => setAgentForm({ ...agentForm, commission_pct: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">Save Referral Agent</button>
              </form>
            )}

            {modalKind === 'stay' && (
              <form onSubmit={saveStay} className="p-5 space-y-3 text-xs">
                <input required placeholder="Property Name *" value={stayForm.name} onChange={(e) => setStayForm({ ...stayForm, name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={stayForm.city_name} onChange={(e) => setStayForm({ ...stayForm, city_name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white">
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input type="number" placeholder="Nightly Rate (INR)" value={stayForm.base_nightly_rate_inr} onChange={(e) => setStayForm({ ...stayForm, base_nightly_rate_inr: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>
                <input required placeholder="Full Address *" value={stayForm.address} onChange={(e) => setStayForm({ ...stayForm, address: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <input placeholder="Distance to Hospital (e.g. 500m from Apollo)" value={stayForm.distance_notes} onChange={(e) => setStayForm({ ...stayForm, distance_notes: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <input placeholder="Google Maps URL" value={stayForm.maps_url} onChange={(e) => setStayForm({ ...stayForm, maps_url: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <div className="flex flex-wrap gap-1.5">
                  {ACCESSIBILITY_OPTIONS.map((opt) => {
                    const active = stayForm.accessibility_features.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setStayForm({
                            ...stayForm,
                            accessibility_features: active
                              ? stayForm.accessibility_features.filter((x) => x !== opt)
                              : [...stayForm.accessibility_features, opt],
                          })
                        }
                        className={`px-2 py-1 rounded-full border ${active ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">Save Stay Partner</button>
              </form>
            )}

            {modalKind === 'transport' && (
              <form onSubmit={saveTransport} className="p-5 space-y-3 text-xs">
                <input required placeholder="Transport Partner Name *" value={transForm.name} onChange={(e) => setTransForm({ ...transForm, name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={transForm.city_name} onChange={(e) => setTransForm({ ...transForm, city_name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white">
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input required type="tel" placeholder="Dispatch Phone *" value={transForm.contact_phone} onChange={(e) => setTransForm({ ...transForm, contact_phone: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>
                <input placeholder="Airport / Terminal Coverage" value={transForm.airport_coverage} onChange={(e) => setTransForm({ ...transForm, airport_coverage: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <div className="flex flex-wrap gap-1.5">
                  {VEHICLE_OPTIONS.map((v) => {
                    const active = transForm.vehicle_types.includes(v);
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() =>
                          setTransForm({
                            ...transForm,
                            vehicle_types: active
                              ? transForm.vehicle_types.filter((x) => x !== v)
                              : [...transForm.vehicle_types, v],
                          })
                        }
                        className={`px-2 py-1 rounded-full border ${active ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">Save Transport Partner</button>
              </form>
            )}

            {modalKind === 'lab' && (
              <form onSubmit={saveLab} className="p-5 space-y-3 text-xs">
                <input required placeholder="Diagnostic Lab Name *" value={labForm.name} onChange={(e) => setLabForm({ ...labForm, name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={labForm.city_name} onChange={(e) => setLabForm({ ...labForm, city_name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white">
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input type="tel" placeholder="Phone" value={labForm.contact_phone} onChange={(e) => setLabForm({ ...labForm, contact_phone: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>
                <input required placeholder="Lab Address *" value={labForm.address} onChange={(e) => setLabForm({ ...labForm, address: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={labForm.home_sample_collection} onChange={(e) => setLabForm({ ...labForm, home_sample_collection: e.target.checked })} />
                  <span>Home / Hotel Sample Collection Available</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {LAB_TEST_OPTIONS.map((opt) => {
                    const active = labForm.test_categories.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setLabForm({
                            ...labForm,
                            test_categories: active
                              ? labForm.test_categories.filter((x) => x !== opt)
                              : [...labForm.test_categories, opt],
                          })
                        }
                        className={`px-2 py-1 rounded-full border ${active ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">Save Lab Partner</button>
              </form>
            )}

            {modalKind === 'pharmacy' && (
              <form onSubmit={savePharmacy} className="p-5 space-y-3 text-xs">
                <input required placeholder="Pharmacy Name *" value={pharmForm.name} onChange={(e) => setPharmForm({ ...pharmForm, name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={pharmForm.city_name} onChange={(e) => setPharmForm({ ...pharmForm, city_name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white">
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input type="tel" placeholder="Phone" value={pharmForm.contact_phone} onChange={(e) => setPharmForm({ ...pharmForm, contact_phone: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>
                <input required placeholder="Pharmacy Address *" value={pharmForm.address} onChange={(e) => setPharmForm({ ...pharmForm, address: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                <div className="grid grid-cols-2 gap-2">
                  <input required placeholder="Drug Licence Number *" value={pharmForm.licence_details} onChange={(e) => setPharmForm({ ...pharmForm, licence_details: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                  <input placeholder="Hours (e.g. 24x7)" value={pharmForm.operating_hours} onChange={(e) => setPharmForm({ ...pharmForm, operating_hours: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={pharmForm.home_delivery} onChange={(e) => setPharmForm({ ...pharmForm, home_delivery: e.target.checked })} />
                  <span>Prescription Home / Hotel Delivery Available</span>
                </label>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">Save Pharmacy Partner</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
