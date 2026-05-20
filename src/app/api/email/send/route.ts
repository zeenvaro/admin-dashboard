import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://iiztqlmblfnxhdxgfryk.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, emailType, cartContext } = body;

    if (!orderId || !emailType) {
      return NextResponse.json({ success: false, error: 'Missing orderId or emailType' }, { status: 400 });
    }

    let customerName = '';
    let customerEmail = '';
    let locale = 'ar';
    let orderNum = '';
    let orderTotal = '';
    let shippingCompany = '';
    let trackingNumber = '';
    let trackingUrl = '';
    let recoveryUrl = '';
    let order = null;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

    // 1. Fetch Order details or parse Cart Context
    if (orderId === 'ABANDONED-CART-MOCK' && cartContext) {
      customerName = cartContext.name;
      customerEmail = cartContext.email;
      locale = cartContext.locale || 'ar';
      recoveryUrl = `${siteUrl}/checkout?recovery=${cartContext.cartId || 'cart'}`;
      orderNum = 'RECOVERY';
    } else {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*, shipping_tracking(*)')
        .eq('id', orderId)
        .single();

      if (orderError || !orderData) {
        console.error('Order fetch error for email:', orderError);
        return NextResponse.json({ success: false, error: `Order not found: ${orderId}` }, { status: 404 });
      }

      order = orderData;
      customerName = order.customer_name;
      customerEmail = order.customer_email;
      locale = order.locale || 'ar';
      orderNum = order.id ? order.id.slice(0, 8).toUpperCase() : '';
      orderTotal = order.total || '';
      shippingCompany = order.shipping_company || order.shipping_tracking?.shipping_company || 'Amana';
      trackingNumber = order.tracking_number || order.shipping_tracking?.tracking_number || '';
      trackingUrl = order.tracking_url || order.shipping_tracking?.tracking_url || `${siteUrl}/track-order?q=${orderId}`;
    }

    if (!customerEmail) {
      return NextResponse.json({ success: true, message: 'Email skipped: Customer has no registered email.' });
    }

    // 2. Fetch System Settings from Supabase
    const { data: settingsData } = await supabase.from('settings').select('*');
    const settings = settingsData?.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {}) || {};

    const emailEnabled = settings.email_enabled === 'true';
    const provider = settings.email_provider || 'mock';
    const emailFrom = settings.email_from || 'noreply@zeenvaro.com';

    // Verify toggle for this email type
    const toggleKey = `email_toggle_${emailType}`;
    const isToggleEnabled = settings[toggleKey] !== 'false'; // default to true

    if (!isToggleEnabled) {
      return NextResponse.json({ 
        success: true, 
        message: `Email send skipped: Toggle for ${emailType} is disabled.` 
      });
    }

    // 3. Load Template from Database or fallbacks
    let subject = '';
    let content = '';

    if (emailType === 'custom') {
      subject = body.customSubject || 'ZEENVARO Concierge Care';
      content = body.customMessage || '';
    } else {
      const { data: template } = await supabase
        .from('email_templates')
        .select('*')
        .eq('type', emailType)
        .single();

      if (template) {
        if (locale === 'ar') {
          subject = template.subject_ar || template.title;
          content = template.content_ar || '';
        } else if (locale === 'fr') {
          subject = template.subject_fr || template.title;
          content = template.content_fr || '';
        } else {
          subject = template.subject_en || template.title;
          content = template.content_en || '';
        }
      }
    }

    // If template not found or content is empty, use standard fallbacks
    if (!content) {
      const fallbacks: Record<string, any> = {
        confirmation: {
          ar: { subject: 'تأكيد طلبك من ZEENVARO 🌿', content: `<h1>مرحباً {customer_name}</h1><p>نشكرك على تسوقك معنا. تم تأكيد طلبك #{order_number} بنجاح بقيمة {order_total} MAD.</p>` },
          fr: { subject: 'Confirmation de votre commande ZEENVARO 🌿', content: `<h1>Bonjour {customer_name}</h1><p>Merci pour votre commande. Votre commande #{order_number} a été confirmée avec succès pour un montant de {order_total} MAD.</p>` },
          en: { subject: 'Your ZEENVARO Order Confirmation 🌿', content: `<h1>Hello {customer_name}</h1><p>Thank you for shopping with us. Your order #{order_number} has been successfully confirmed for {order_total} MAD.</p>` }
        },
        payment_confirmed: {
          ar: { subject: 'تأكيد استلام الدفع - ZEENVARO 💳', content: `<h1>شكراً لك {customer_name}</h1><p>لقد تم استلام الدفع لطلبك #{order_number} بنجاح. سنشحن الطرد قريباً.</p>` },
          fr: { subject: 'Paiement reçu avec succès - ZEENVARO 💳', content: `<h1>Merci {customer_name}</h1><p>Nous avons bien reçu votre paiement pour la commande #{order_number}. Le colis sera expédié prochainement.</p>` },
          en: { subject: 'Payment Confirmed - ZEENVARO 💳', content: `<h1>Thank you {customer_name}</h1><p>We have successfully received your payment for order #{order_number}. We will ship your package shortly.</p>` }
        },
        shipped: {
          ar: { subject: 'تم شحن طلبك #{order_number}! 🚚', content: `<h1>خبر سار!</h1><p>مرحباً {customer_name}، تم شحن طلبك #{order_number}.<br/>شركة الشحن: {shipping_company}<br/>رقم التتبع: {tracking_number}<br/>رابط التتبع: <a href="{tracking_url}">تتبع الشحنة</a></p>` },
          fr: { subject: 'Votre commande #{order_number} a été expédiée ! 🚚', content: `<h1>Bonne nouvelle !</h1><p>Bonjour {customer_name}, votre commande #{order_number} a été expédiée.<br/>Transporteur : {shipping_company}<br/>N° de suivi : {tracking_number}<br/>Suivi en direct : <a href="{tracking_url}">Suivre mon colis</a></p>` },
          en: { subject: 'Your order #{order_number} is on the way! 🚚', content: `<h1>Good news!</h1><p>Hello {customer_name}, your order #{order_number} has been shipped.<br/>Carrier: {shipping_company}<br/>Tracking Number: {tracking_number}<br/>Track Online: <a href="{tracking_url}">Track my package</a></p>` }
        },
        delivered: {
          ar: { subject: 'تم توصيل طلبك بنجاح 🎉', content: `<h1>تم التوصيل!</h1><p>مرحباً {customer_name}، تم توصيل طلبك #{order_number} بنجاح. نأمل أن ينال رضاك!</p>` },
          fr: { subject: 'Votre commande a bien été livrée 🎉', content: `<h1>Livraison confirmée !</h1><p>Bonjour {customer_name}, votre commande #{order_number} a été livrée avec succès. N'hésitez pas à laisser votre avis !</p>` },
          en: { subject: 'Order Delivered Successfully 🎉', content: `<h1>Delivered!</h1><p>Hello {customer_name}, your order #{order_number} has been delivered successfully. We would love to hear your thoughts!</p>` }
        },
        recovery: {
          ar: { subject: 'سلتك في انتظارك بـ ZEENVARO 🌿', content: `<h1>أكمل طلبك</h1><p>مرحباً {customer_name}، لقد تركت منتجات في سلتك. لا تفوت فرصة الاستفادة منها: <a href="{recovery_url}">أكمل الشراء من هنا</a></p>` },
          fr: { subject: 'Votre panier vous attend chez ZEENVARO 🌿', content: `<h1>N'oubliez pas votre panier</h1><p>Bonjour {customer_name}, des articles vous attendent dans votre panier. Finalisez votre commande ici : <a href="{recovery_url}">Finaliser mon achat</a></p>` },
          en: { subject: 'You left items in your ZEENVARO cart 🌿', content: `<h1>Complete your purchase</h1><p>Hello {customer_name}, you left some items in your cart. Get them before they sell out: <a href="{recovery_url}">Complete Checkout Now</a></p>` }
        },
        admin_new_order: {
          ar: { subject: 'طلب جديد وارد! 🚨', content: `<h1>طلب جديد</h1><p>رقم الطلب: #{order_number}<br/>الزبون: {customer_name}<br/>القيمة: {order_total} MAD</p>` },
          fr: { subject: 'Nouvelle commande reçue ! 🚨', content: `<h1>Nouvelle Commande</h1><p>N° de commande : #{order_number}<br/>Client : {customer_name}<br/>Montant : {order_total} MAD</p>` },
          en: { subject: 'New Order Received! 🚨', content: `<h1>New Order Alert</h1><p>Order Number: #{order_number}<br/>Client: {customer_name}<br/>Amount: {order_total} MAD</p>` }
        }
      };

      const defaultTemplate = fallbacks[emailType]?.[locale] || fallbacks[emailType]?.['ar'] || { subject: 'Zeenvaro Notification', content: '<p>Notification</p>' };
      subject = subject || defaultTemplate.subject;
      content = defaultTemplate.content;
    }

    // Replace Placeholders
    const formattedSubject = subject
      .replace(/{customer_name}/g, customerName)
      .replace(/{order_number}/g, orderNum)
      .replace(/{order_total}/g, orderTotal);

    const formattedContent = content
      .replace(/{customer_name}/g, customerName)
      .replace(/{order_number}/g, orderNum)
      .replace(/{order_total}/g, orderTotal)
      .replace(/{shipping_company}/g, shippingCompany)
      .replace(/{tracking_number}/g, trackingNumber)
      .replace(/{tracking_url}/g, trackingUrl)
      .replace(/{recovery_url}/g, recoveryUrl);

    let sendStatus = 'sent';
    let responseId = `email-mock-${Date.now()}`;
    let apiError: string | null = null;

    // 4. Send Email using configured API
    if (emailEnabled && provider !== 'mock') {
      try {
        if (provider === 'resend') {
          const apiKey = settings.resend_api_key || process.env.RESEND_API_KEY;
          if (!apiKey) throw new Error('Missing Resend API Key in settings');

          const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              from: emailFrom,
              to: customerEmail,
              subject: formattedSubject,
              html: formattedContent
            })
          });

          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.message || 'Resend API dispatch failed');
          }
          responseId = data.id || responseId;

        } else if (provider === 'brevo') {
          const apiKey = settings.brevo_api_key || process.env.BREVO_API_KEY;
          if (!apiKey) throw new Error('Missing Brevo API Key in settings');

          const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
              'api-key': apiKey,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              sender: { name: 'ZEENVARO', email: emailFrom },
              to: [{ name: customerName, email: customerEmail }],
              subject: formattedSubject,
              htmlContent: formattedContent
            })
          });

          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.message || 'Brevo API dispatch failed');
          }
          responseId = data.messageId || responseId;
        }
      } catch (err: any) {
        console.error('Email API failure:', err);
        sendStatus = 'failed';
        apiError = err.message || 'Unknown network error';
        responseId = `email-fail-${Date.now()}`;
      }
    } else {
      console.log(`[MOCK EMAIL SEND] to ${customerEmail} (Type: ${emailType})`);
      console.log(`Subject: ${formattedSubject}`);
      console.log(`Content:\n${formattedContent}`);
    }

    // 5. Save logs to public.email_logs table (handles optional columns safely)
    try {
      const { error: dbLogErr } = await supabase.from('email_logs').insert([{
        order_id: orderId === 'ABANDONED-CART-MOCK' ? null : orderId,
        customer_email: customerEmail,
        email_type: emailType,
        subject: formattedSubject,
        sent_at: new Date().toISOString()
      }]);
      if (dbLogErr) console.warn('Failed to insert email_logs row:', dbLogErr);
    } catch (e) {
      console.warn('Logging to email_logs skipped (table missing or RLS error):', e);
    }

    // 6. Record log to the unified automation_logs table
    try {
      await supabase.from('automation_logs').insert([{
        type: 'email',
        order_id: orderId === 'ABANDONED-CART-MOCK' ? null : orderId,
        customer_id: order?.customer_id || null,
        status: sendStatus,
        message: `Email "${formattedSubject}" sent to ${customerEmail} via ${provider}.`,
        error: apiError
      }]);
    } catch (e) {
      console.warn('Logging to automation_logs skipped:', e);
    }

    // 7. Add timeline event (for valid orders)
    if (orderId !== 'ABANDONED-CART-MOCK') {
      try {
        await supabase.from('order_timeline').insert([{
          order_id: orderId,
          status: order?.status || 'pending',
          description: `Email confirmation sent to ${customerEmail} (${sendStatus})`
        }]);
      } catch (e) {
        console.warn('Timeline insert failed:', e);
      }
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
      message: 'Email notification sent and logged successfully!',
      status: sendStatus,
      responseId
    });

  } catch (error: any) {
    console.error('Email endpoint crash:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}
