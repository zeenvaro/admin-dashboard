// src/lib/automations.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://iiztqlmblfnxhdxgfryk.supabase.co";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn";
const supabase = createClient(supabaseUrl, supabaseKey);

/** Utility to replace placeholders in a template string */
function populateTemplate(template: string, data: Record<string, any>) {
  return Object.entries(data).reduce((msg, [key, value]) => {
    const placeholder = new RegExp(`{${key}}`, 'g');
    return msg.replace(placeholder, value ?? '');
  }, template);
}

/** Core orchestrator – call from db.ts or other services */
export async function triggerAutomation(event: string, context: { orderId?: string; customerId?: string; type?: string }) {
  // Log the event start
  await supabase.from('automation_logs').insert({
    type: event,
    order_id: context.orderId,
    customer_id: context.customerId,
    status: 'started',
    message: `Automation triggered for ${event}`
  });

  try {
    if (event === 'order_created' && context.orderId) {
      // Confirmation messages
      await Promise.all([
        sendWhatsApp(context.orderId, 'confirmation'),
        sendEmail(context.orderId, 'confirmation')
      ]);
    }
    if (event === 'status_change' && context.orderId && context.type) {
      // Map status to template types (preparing, shipped, delivered, etc.)
      const mapping: Record<string, string> = {
        preparing: 'preparing',
        shipped: 'shipped',
        delivered: 'delivered'
      };
      const tmpl = mapping[context.type];
      if (tmpl) {
        await Promise.all([
          sendWhatsApp(context.orderId, tmpl),
          sendEmail(context.orderId, tmpl)
        ]);
      }
    }
    if (event === 'recalculate_segments' && context.customerId) {
      await recalculateSegments(context.customerId);
    }

    await supabase.from('automation_logs').insert({
      type: event,
      order_id: context.orderId,
      customer_id: context.customerId,
      status: 'success',
      message: `Automation ${event} completed`
    });
  } catch (err: any) {
    await supabase.from('automation_logs').insert({
      type: event,
      order_id: context.orderId,
      customer_id: context.customerId,
      status: 'failed',
      error: err.message || 'unknown',
      message: `Automation ${event} failed`
    });
    console.error('Automation error:', err);
  }
}

/** Send WhatsApp message using existing route logic */
export async function sendWhatsApp(orderId: string, messageType: string, customMessage?: string) {
  // Re‑use the API route – we issue an internal fetch to keep logic centralized
  const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/whatsapp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, messageType, customMessage })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'WhatsApp send failed');
  return data;
}

/** Send Email via new email route */
export async function sendEmail(orderId: string, type: string, customMessage?: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/email/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, type, customMessage })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Email send failed');
  return data;
}

/** Re‑calculate customer segments – uses the PL/pgSQL function via Supabase RPC */
export async function recalculateSegments(customerId: string) {
  const { data, error } = await supabase.rpc('sync_customer_segments', { customer_id: customerId });
  if (error) throw error;
  return data;
}

// Helper to normalize phone numbers (same as in WhatsApp route) – duplicated for completeness
export function normalizePhone(phone: string): string {
  let cleaned = (phone || '').replace(/\D/g, '');
  if (cleaned.startsWith('0')) cleaned = '212' + cleaned.substring(1);
  if (!cleaned.startsWith('212') && cleaned.length === 9) cleaned = '212' + cleaned;
  return '+' + cleaned;
}

export default { triggerAutomation, sendWhatsApp, sendEmail, recalculateSegments, normalizePhone };
