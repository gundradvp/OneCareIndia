import React, { useState } from 'react';
import { LifeBuoy, CheckCircle2 } from 'lucide-react';

export function SupportPage() {
  const [category, setCategory] = useState('Schedule / Appointment');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTicketId(`TKT-${Math.floor(1000 + Math.random() * 9000)}`);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1">
        <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-sky-600" />
          Patient Support &amp; Escalations
        </h1>
        <p className="text-xs text-slate-500">
          Report a delay, transport issue, billing question, or request coordinator escalation.
        </p>
      </div>

      {ticketId ? (
        <div className="bg-white rounded-2xl border border-emerald-200 p-6 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <p className="text-sm font-bold text-slate-900">Ticket Logged: {ticketId}</p>
          <p className="text-xs text-slate-600">Our operations lead has been notified.</p>
          <button
            type="button"
            onClick={() => {
              setTicketId(null);
              setSubject('');
              setDescription('');
            }}
            className="mt-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
          >
            Log Another Ticket
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="Schedule / Appointment">Schedule / Appointment</option>
                <option value="Transport / Pickup">Transport / Pickup</option>
                <option value="Accommodation">Accommodation</option>
                <option value="Billing / Refund">Billing / Refund</option>
                <option value="Service Complaint">Service Complaint</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Urgency</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as 'low' | 'medium' | 'high')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High (Urgent)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Subject *</label>
            <input
              required
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of the issue"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Details *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share details so our coordinator can resolve this quickly..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition">
            Submit Support Ticket
          </button>
        </form>
      )}
    </div>
  );
}
