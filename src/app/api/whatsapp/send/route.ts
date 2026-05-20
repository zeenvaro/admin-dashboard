import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://iiztqlmblfnxhdxgfryk.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn";

// Server-side supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

function normalizePhone(phone: string): string {
  let cleaned = (phone || '').replace(/\D/g, '');
  // If it starts with 0, convert to Moroccan prefix 212
  if (cleaned.startsWith('0')) {
    cleaned = '212' + cleaned.substring(1);
  }
  // If it does not start with 212 and is 9 digits, add 212
  if (!cleaned.startsWith('212') && cleaned.length === 9) {
    cleaned = '212' + cleaned;
  }
  return '+' + cleaned;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, messageType, customMessage } = body;

    if (!orderId || !messageType) {
      return NextResponse.json({ success: false, error: 'Missing orderId or messageType' }, { status: 400 });
    }

    // 1. Fetch Order and Shipping details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*, shipping_tracking(*)')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      console.error('Order fetch error:', orderError);
      return NextResponse.json({ success: false, error: `Order not found: ${orderId}` }, { status: 404 });
    }

    // 2. Fetch System Settings from Supabase
    const { data: settingsData, error: settingsError } = await supabase
      .from('settings')
      .select('*');

    if (settingsError) {
      console.warn('Could not read settings from db:', settingsError);
    }

    const settings = settingsData?.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {}) || {};

    const whatsappEnabled = settings.whatsapp_enabled === 'true';
    const provider = settings.whatsapp_provider || 'mock';

    // Verify toggle for this message type
    const toggleKey = `whatsapp_toggle_${messageType}`;
    const isToggleEnabled = settings[toggleKey] !== 'false'; // defaults to true if missing

    if (!isToggleEnabled) {
      return NextResponse.json({ 
        success: true, 
        message: `WhatsApp send skipped: Toggle for ${messageType} is disabled.` 
      });
    }

    // 3. Format Message content based on locale and type
    const locale = order.locale || 'fr'; // default to French
    let formattedMessage = '';

    if (messageType === 'custom') {
      formattedMessage = customMessage || '';
    } else {
      const templateKey = `whatsapp_template_${messageType}_${locale}`;
      let template = settings[templateKey];

      // Standard fallback templates in case database templates are empty
      if (!template) {
        if (messageType === 'confirmation') {
          template = locale === 'ar' 
            ? 'مرحباً {customer_name} 👋\n\nتم تأكيد طلبك بنجاح من ZEENVARO ✅\n\nرقم الطلب:\n#{order_number}\n\nالمبلغ:\n{order_total} MAD\n\nسنبدأ تحضير طلبك قريباً 🌿\n\nشكراً لثقتك بـ ZEENVARO.'
            : locale === 'fr'
            ? 'Bonjour {customer_name} 👋\n\nVotre commande ZEENVARO a été confirmée ✅\n\nNuméro de commande :\n#{order_number}\n\nMontant :\n{order_total} MAD\n\nNous allons préparer votre commande rapidement 🌿\n\nMerci pour votre confiance.'
            : 'Hello {customer_name} 👋\n\nYour ZEENVARO order has been confirmed ✅\n\nOrder number:\n#{order_number}\n\nAmount:\n{order_total} MAD\n\nWe will prepare your order shortly 🌿\n\nThank you for trusting ZEENVARO.';
        } else if (messageType === 'preparing') {
          template = locale === 'ar'
            ? 'مرحباً {customer_name} 👋\n\nطلبك #{order_number} قيد التحضير الآن! 🌿\n\nالمبلغ: {order_total} MAD\nسنخبرك فور شحن الطلب. ✨'
            : locale === 'fr'
            ? 'Bonjour {customer_name} 👋\n\nVotre commande #{order_number} est en cours de préparation ! 🌿\n\nMontant : {order_total} MAD\nNous vous informerons dès son expédition. ✨'
            : 'Hello {customer_name} 👋\n\nYour order #{order_number} is being prepared! 🌿\n\nAmount: {order_total} MAD\nWe will notify you as soon as it is shipped. ✨';
        } else if (messageType === 'shipped') {
          template = locale === 'ar'
            ? 'مرحباً {customer_name} 👋\n\nتم شحن طلبك #{order_number} بنجاح! 🚚\n\nشركة الشحن: {shipping_company}\nرقم التتبع: {tracking_number}\nرابط التتبع: {tracking_url}\n\nنتمنى أن تنال منتجاتنا إعجابك! 🌿'
            : locale === 'fr'
            ? 'Bonjour {customer_name} 👋\n\nVotre commande #{order_number} a été expédiée ! 🚚\n\nTransporteur : {shipping_company}\nNuméro de suivi : {tracking_number}\nLien de suivi : {tracking_url}\n\nMerci pour votre confiance. 🌿'
            : 'Hello {customer_name} 👋\n\nYour order #{order_number} has been shipped! 🚚\n\nShipping company: {shipping_company}\nTracking number: {tracking_number}\nTracking URL: {tracking_url}\n\nThank you for trusting ZEENVARO. 🌿';
        } else if (messageType === 'delivered') {
          template = locale === 'ar'
            ? 'مرحباً {customer_name} 👋\n\nتم توصيل طلبك #{order_number} بنجاح! 🎉\n\nنشكرك على ثقتك بمنتجات ZEENVARO.\nيسعدنا جداً مشاركة رأيك وتجربتك معنا. 🌿'
            : locale === 'fr'
            ? 'Bonjour {customer_name} 👋\n\nVotre commande #{order_number} a été livrée avec succès ! 🎉\n\nMerci pour votre confiance en ZEENVARO.\nN\'hésitez pas à laisser un avis sur nos produits ! 🌿'
            : 'Hello {customer_name} 👋\n\nYour order #{order_number} has been successfully delivered! 🎉\n\nThank you for trusting ZEENVARO.\nWe would love to hear your feedback and review! 🌿';
        }
      }

      // Replace placeholders
      formattedMessage = template
        .replace(/{customer_name}/g, order.customer_name || '')
        .replace(/{order_number}/g, order.id ? order.id.slice(0, 8).toUpperCase() : '')
        .replace(/{order_total}/g, order.total || '')
        .replace(/{shipping_company}/g, order.shipping_tracking?.shipping_company || 'Amana')
        .replace(/{tracking_number}/g, order.shipping_tracking?.tracking_number || '')
        .replace(/{tracking_url}/g, order.shipping_tracking?.tracking_url || `${supabaseUrl.replace('supabase.co', 'vercel.app')}/track-order?q=${order.id}`);
    }

    const customerPhone = normalizePhone(order.customer_phone || '');

    let sendStatus = 'sent';
    let responseId = `mock-${Date.now()}`;
    let apiError: string | null = null;

    // 4. Perform actual WhatsApp API sends
    if (whatsappEnabled && provider !== 'mock') {
      try {
        if (provider === 'whatsapp_cloud') {
          const phoneId = settings.whatsapp_phone_number_id;
          const token = settings.whatsapp_access_token;

          if (!phoneId || !token) {
            throw new Error('Missing WhatsApp Cloud API credentials in settings');
          }

          const response = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              recipient_type: 'individual',
              to: customerPhone,
              type: 'text',
              text: {
                preview_url: false,
                body: formattedMessage,
              },
            }),
          });

          const resData = await response.json();
          if (!response.ok) {
            throw new Error(resData.error?.message || 'WhatsApp Cloud API request failed');
          }
          responseId = resData.messages?.[0]?.id || responseId;

        } else if (provider === 'twilio') {
          const accountSid = settings.twilio_account_sid || process.env.TWILIO_ACCOUNT_SID;
          const authToken = settings.twilio_auth_token || process.env.TWILIO_AUTH_TOKEN;
          const twilioPhone = settings.twilio_from_number || '+14155238886'; // Twilio sandbox number default

          if (!accountSid || !authToken) {
            throw new Error('Missing Twilio credentials in settings or env');
          }

          const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
          const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

          const twilioParams = new URLSearchParams();
          twilioParams.append('To', `whatsapp:${customerPhone}`);
          twilioParams.append('From', `whatsapp:${twilioPhone}`);
          twilioParams.append('Body', formattedMessage);

          const response = await fetch(twilioUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Basic ${basicAuth}`,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: twilioParams.toString(),
          });

          const resData = await response.json();
          if (!response.ok) {
            throw new Error(resData.message || 'Twilio WhatsApp API request failed');
          }
          responseId = resData.sid || responseId;

        } else {
          // Custom webhook provider
          const customUrl = settings.whatsapp_custom_url;
          if (customUrl) {
            const response = await fetch(customUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ phone: customerPhone, message: formattedMessage, orderId })
            });
            if (!response.ok) throw new Error('Custom provider webhook returned error status');
          }
        }
      } catch (err: any) {
        console.error('WhatsApp dispatch failure:', err);
        sendStatus = 'failed';
        apiError = err.message || 'Unknown network error';
        responseId = `fail-${Date.now()}`;
      }
    } else {
      // Mock Send: Outputs to standard server logs to confirm flawless generation
      console.log(`[MOCK WHATSAPP SEND] to ${customerPhone} (Type: ${messageType})`);
      console.log(`Content:\n${formattedMessage}`);
    }

    // 5. Save logs to public.whatsapp_logs in Supabase (supporting both created_at and sent_at columns)
    const { error: logError } = await supabase.from('whatsapp_logs').insert([{
      order_id: orderId,
      customer_phone: customerPhone,
      message_type: messageType,
      message_content: formattedMessage,
      provider: provider,
      status: sendStatus,
      response_id: responseId,
      sent_at: new Date().toISOString()
    }]);

    if (logError) {
      console.error('Failed to save whatsapp_log record:', logError);
    }

    // 6. Record event on order timeline
    const timelineDescriptions: Record<string, string> = {
      confirmation: `Order confirmation WhatsApp sent to ${customerPhone} (${sendStatus})`,
      preparing: `Ritual preparation notification WhatsApp sent to ${customerPhone} (${sendStatus})`,
      shipped: `Shipping tracking details WhatsApp sent to ${customerPhone} (${sendStatus})`,
      delivered: `Delivered thank-you message WhatsApp sent to ${customerPhone} (${sendStatus})`,
      custom: `Custom WhatsApp message sent to ${customerPhone} (${sendStatus})`
    };

    const { error: timelineError } = await supabase.from('order_timeline').insert([{
      order_id: orderId,
      status: order.status,
      description: timelineDescriptions[messageType] || `WhatsApp message sent: ${messageType}`
    }]);

    if (timelineError) {
      console.warn('Failed to insert order timeline event:', timelineError);
    }

    if (sendStatus === 'failed') {
      return NextResponse.json({ 
        success: false, 
        error: apiError || 'API dispatch failed',
        message: 'Order remains unaffected, error logged.' 
      }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'WhatsApp notification sent and logged successfully!',
      status: sendStatus,
      responseId
    });

  } catch (error: any) {
    console.error('WhatsApp endpoint crash:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}
