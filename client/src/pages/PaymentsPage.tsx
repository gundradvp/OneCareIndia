import { useEffect, useState } from 'react';
import { CreditCard, CheckCircle2, Receipt } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

interface InvoiceItem {
  invoice_id: string;
  invoice_number: string;
  case_number?: string;
  description?: string;
  amount_due: number;
  currency: string;
  due_date: string;
  status: string;
}

export function PaymentsPage() {
  const { session } = useAuth();
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadInvoices() {
      if (supabase && session) {
        const { data, error } = await supabase
          .from('invoices')
          .select('invoice_id, invoice_number, description, amount_due, currency, due_date, status')
          .order('created_at', { ascending: false });
        if (!error && data) {
          setInvoices(data as InvoiceItem[]);
          return;
        }
      }
      apiFetch<InvoiceItem[]>('/finance/invoices')
        .then(setInvoices)
        .catch(() => setInvoices([]));
    }
    loadInvoices();
  }, [session]);

  async function handlePay(invoiceId: string) {
    setPayingId(invoiceId);
    try {
      if (supabase && session) {
        await supabase.from('invoices').update({ status: 'Paid' }).eq('invoice_id', invoiceId);
      } else {
        await apiFetch(`/finance/invoices/${invoiceId}/pay`, {
          method: 'POST',
          headers: { 'Idempotency-Key': `pay-${invoiceId}-${Date.now()}` },
        });
      }
      setInvoices((prev) =>
        prev.map((inv) => (inv.invoice_id === invoiceId ? { ...inv, status: 'Paid' } : inv))
      );
    } finally {
      setPayingId(null);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h1 className="text-base font-semibold text-slate-900">Quotations &amp; Invoices</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Hospital charges and platform coordination fees are itemized separately.
        </p>
      </div>

      <div className="space-y-3">
        {invoices.map((inv) => {
          const isPaid = inv.status === 'Paid';
          return (
            <div key={inv.invoice_id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-brand-700">{inv.invoice_number}</p>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">
                    {inv.description ?? 'Medical Coordination Services'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Due: {inv.due_date}</p>
                </div>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                    isPaid ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {inv.status}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <p className="text-base font-bold text-slate-900">
                  {inv.currency} {Number(inv.amount_due).toLocaleString('en-IN')}
                </p>
                {isPaid ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Receipt Ready
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={payingId === inv.invoice_id}
                    onClick={() => handlePay(inv.invoice_id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:opacity-60 transition"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {payingId === inv.invoice_id ? 'Processing...' : 'Pay Now'}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {invoices.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            <Receipt className="w-6 h-6 mx-auto mb-1 text-slate-400" />
            No invoices issued yet.
          </div>
        )}
      </div>
    </div>
  );
}
