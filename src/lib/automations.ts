import { supabase } from './supabase';

interface AutomationContext {
  orderId?: string;
  order?: any;
  customerId?: string;
  customer?: any;
  cartId?: string;
  cart?: any;
}

/**
 * Triggers automations based on events
 */
export async function triggerAutomation(event: string, context: AutomationContext) {
  try {
    const orderId = context.orderId || context.order?.id;
    let order = context.order;

    // Load order details if not provided
    if (orderId && !order) {
      const { data } = await supabase
        .from('orders')
        .select('*, shipping_tracking(*)')
        .eq('id', orderId)
        .single();
      order = data;
    }

    const customerId = context.customerId || order?.customer_id;
    const siteUrl = typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

    // Load active settings
    const { data: settingsData } = await supabase.from('settings').select('*');
    const settings = settingsData?.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {}) || {};

    const whatsappEnabled = settings.whatsapp_enabled === 'true';
    const emailEnabled = settings.email_enabled === 'true';

    console.log(`[AUTOMATION TRIGGER] Event: "${event}" (WhatsApp Enabled: ${whatsappEnabled}, Email Enabled: ${emailEnabled})`);

    // Helper: Trigger WhatsApp Background API
    const runWhatsApp = async (type: string) => {
      if (!whatsappEnabled) {
        await logAutomation('whatsapp', orderId, customerId, 'skipped', `WhatsApp send skipped: WhatsApp automation is disabled globally.`, null);
        return;
      }
      try {
        fetch(`${siteUrl}/api/whatsapp/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, messageType: type })
        }).then(async (res) => {
          const result = await res.json();
          if (!res.ok) {
            await logAutomation('whatsapp', orderId, customerId, 'failed', `WhatsApp send failed for template ${type}`, result.error);
          } else {
            await logAutomation('whatsapp', orderId, customerId, 'success', `WhatsApp notification (${type}) dispatched.`, null);
          }
        }).catch(async (fetchErr) => {
          await logAutomation('whatsapp', orderId, customerId, 'failed', `Network error triggering WhatsApp API for template ${type}`, fetchErr.message);
        });
      } catch (err: any) {
        await logAutomation('whatsapp', orderId, customerId, 'failed', `WhatsApp automation exception: ${err.message}`, err.stack);
      }
    };

    // Helper: Trigger Email Background API
    const runEmail = async (type: string) => {
      if (!emailEnabled) {
        await logAutomation('email', orderId, customerId, 'skipped', `Email send skipped: Email automation is disabled globally.`, null);
        return;
      }
      try {
        fetch(`${siteUrl}/api/email/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, emailType: type })
        }).then(async (res) => {
          const result = await res.json();
          if (!res.ok) {
            await logAutomation('email', orderId, customerId, 'failed', `Email send failed for template ${type}`, result.error);
          } else {
            await logAutomation('email', orderId, customerId, 'success', `Email notification (${type}) dispatched.`, null);
          }
        }).catch(async (fetchErr) => {
          await logAutomation('email', orderId, customerId, 'failed', `Network error triggering Email API for template ${type}`, fetchErr.message);
        });
      } catch (err: any) {
        await logAutomation('email', orderId, customerId, 'failed', `Email automation exception: ${err.message}`, err.stack);
      }
    };

    // Event routing rules
    switch (event) {
      case 'order_created':
        if (order) {
          // WhatsApp Order Confirmation
          runWhatsApp('confirmation');
          // Email Order Confirmation
          runEmail('confirmation');
          // Email Admin New Order Alert
          runEmail('admin_new_order');
        }
        break;

      case 'payment_confirmed':
        if (order) {
          runEmail('payment_confirmed');
        }
        break;

      case 'payment_reminder':
        if (order && order.payment_status === 'pending') {
          runWhatsApp('reminder');
        }
        break;

      case 'shipping_shipped':
        if (order) {
          runWhatsApp('shipped');
          runEmail('shipped');
        }
        break;

      case 'shipping_delivered':
        if (order) {
          runWhatsApp('delivered');
          runEmail('delivered');
        }
        break;

      case 'cart_abandoned':
        const email = context.customer?.email || context.cart?.customer_email;
        const phone = context.customer?.phone || context.cart?.customer_phone;
        const name = context.customer?.name || context.cart?.customer_name || 'Valued Customer';
        
        console.log(`[AUTOMATION CART ABUNDED] Recovery trigger initiated for ${name} (Phone: ${phone}, Email: ${email})`);
        
        // Abandoned cart recoveries are processed directly or scheduled.
        // We will call the send routes with custom cart settings.
        if (phone && whatsappEnabled) {
          fetch(`${siteUrl}/api/whatsapp/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              orderId: 'ABANDONED-CART-MOCK', 
              messageType: 'recovery',
              customMessage: null,
              cartContext: { name, phone, email, cartId: context.cartId }
            })
          }).catch(err => console.error('Cart WhatsApp recovery trigger failure:', err));
        }

        if (email && emailEnabled) {
          fetch(`${siteUrl}/api/email/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              orderId: 'ABANDONED-CART-MOCK', 
              emailType: 'recovery',
              cartContext: { name, phone, email, cartId: context.cartId }
            })
          }).catch(err => console.error('Cart Email recovery trigger failure:', err));
        }
        break;

      default:
        console.warn(`[AUTOMATION] Event trigger unknown: "${event}"`);
    }

  } catch (err: any) {
    console.error('Unified Automation trigger failed:', err);
  }
}

/**
 * Inserts log into automation_logs
 */
export async function logAutomation(
  type: 'whatsapp' | 'email' | 'status' | 'segmentation',
  orderId: string | null | undefined,
  customerId: string | null | undefined,
  status: 'success' | 'failed' | 'skipped',
  message: string,
  error: string | null
) {
  try {
    const { error: logErr } = await supabase
      .from('automation_logs')
      .insert([{
        type,
        order_id: orderId || null,
        customer_id: customerId || null,
        status,
        message,
        error: error || null
      }]);
    if (logErr) {
      console.warn('Failed to insert record into automation_logs:', logErr);
    }
  } catch (err) {
    console.error('Failed to log automation execution:', err);
  }
}

/**
 * Triggers manual segments recalculation by invoking a dummy update to fire the DB trigger
 */
export async function syncCustomerSegments(customerId: string) {
  if (!customerId) return;
  try {
    const { error } = await supabase
      .from('customers')
      .update({ id: customerId }) // This triggers trigger_sync_customer_segments
      .eq('id', customerId);

    if (error) {
      await logAutomation('segmentation', null, customerId, 'failed', `Failed to sync segments: ${error.message}`, error.message);
    } else {
      await logAutomation('segmentation', null, customerId, 'success', `Customer segments updated successfully.`, null);
    }
  } catch (err: any) {
    console.error('Segments sync exception:', err);
    await logAutomation('segmentation', null, customerId, 'failed', `Segments sync crashed: ${err.message}`, err.message);
  }
}
