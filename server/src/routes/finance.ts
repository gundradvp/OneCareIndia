import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';
import { verifyAuth, type AuthenticatedRequest } from '../middleware/auth.js';

export const financeRouter = Router();

const DEMO_INVOICES = [
  {
    invoice_id: 'inv-demo-1',
    invoice_number: 'OCI-INV-2026-0081',
    case_number: 'OCI-2026-1042',
    description: 'OneCare Coordination Package + Airport Transfer (Chennai)',
    amount_due: 25000,
    currency: 'INR',
    due_date: '2026-12-31',
    status: 'Unpaid',
  },
  {
    invoice_id: 'inv-demo-2',
    invoice_number: 'OCI-INV-2026-0074',
    case_number: 'OCI-2026-1042',
    description: 'Apollo Chennai — Video Consultation Fee (Pass-through)',
    amount_due: 2500,
    currency: 'INR',
    due_date: '2026-12-27',
    status: 'Paid',
  },
];

financeRouter.get('/invoices', verifyAuth, async (_req: AuthenticatedRequest, res) => {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.json({ success: true, data: DEMO_INVOICES });
    return;
  }

  const { data, error } = await supabase
    .from('invoices')
    .select('invoice_id, invoice_number, amount_due, currency, due_date, status, patient_cases(case_number)')
    .order('created_at', { ascending: false });

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }

  res.json({ success: true, data });
});

financeRouter.post('/invoices/:id/pay', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    res.json({
      success: true,
      data: {
        invoice_id: req.params.id,
        status: 'Paid',
        gateway_reference: `rzp_demo_${Date.now()}`,
        idempotency_key: idempotencyKey ?? null,
      },
    });
    return;
  }

  const { data: invoice, error: invErr } = await supabase
    .from('invoices')
    .select('invoice_id, amount_due, currency, status')
    .eq('invoice_id', req.params.id)
    .single();

  if (invErr || !invoice) {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Invoice not found' } });
    return;
  }

  if (invoice.status === 'Paid') {
    res.json({ success: true, data: { invoice_id: invoice.invoice_id, status: 'Paid', already_paid: true } });
    return;
  }

  const { data: payment, error: payErr } = await supabase
    .from('payments')
    .insert({
      invoice_id: invoice.invoice_id,
      gateway: 'razorpay',
      gateway_reference: `rzp_${Date.now()}`,
      amount: invoice.amount_due,
      currency: invoice.currency,
      status: 'captured',
      idempotency_key: idempotencyKey ?? null,
      paid_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (payErr) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: payErr.message } });
    return;
  }

  await supabase.from('invoices').update({ status: 'Paid' }).eq('invoice_id', invoice.invoice_id);
  res.json({ success: true, data: payment });
});
