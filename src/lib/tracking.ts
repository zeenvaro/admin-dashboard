import { supabase } from './supabase';
import { logAdminAction } from './logAdminAction';

// -----------------------------------------------------------------
// SHIPPING TRACKING
// -----------------------------------------------------------------

export async function getShippingTracking(orderId: string) {
  try {
    const { data, error } = await supabase
      .from('shipping_tracking')
      .select('*')
      .eq('order_id', orderId)
      .single();
    if (error) return null;
    return data;
  } catch (err) {
    return null;
  }
}

export async function updateShippingTracking(orderId: string, trackingData: any) {
  try {
    // Check if exists
    const existing = await getShippingTracking(orderId);
    if (existing) {
      const { data, error } = await supabase
        .from('shipping_tracking')
        .update({ ...trackingData, updated_at: new Date().toISOString() })
        .eq('order_id', orderId)
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from('shipping_tracking')
        .insert([{ order_id: orderId, ...trackingData }])
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  } catch (err) {
    console.error('updateShippingTracking failed:', err);
    throw err;
  }
}

// -----------------------------------------------------------------
// ORDER TIMELINE
// -----------------------------------------------------------------

export async function getOrderTimeline(orderId: string) {
  try {
    const { data, error } = await supabase
      .from('order_timeline')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: true });
    if (error) return [];
    return data || [];
  } catch (err) {
    return [];
  }
}

export async function addTimelineEvent(orderId: string, status: string, description: string = '') {
  try {
    const { data, error } = await supabase
      .from('order_timeline')
      .insert([{ order_id: orderId, status, description }])
      .select()
      .single();
    
    if (error) throw error;
    
    // Also update order status
    await supabase.from('orders').update({ status }).eq('id', orderId);
    
    return data;
  } catch (err) {
    console.error('addTimelineEvent failed:', err);
    throw err;
  }
}

// -----------------------------------------------------------------
// COMMUNICATION LOGS (WhatsApp & Email)
// -----------------------------------------------------------------

export async function logWhatsAppMessage(orderId: string, phone: string, type: string, content: string = '') {
  try {
    const { data, error } = await supabase
      .from('whatsapp_logs')
      .insert([{ 
        order_id: orderId, 
        customer_phone: phone, 
        message_type: type, 
        message_content: content 
      }])
      .select()
      .single();
    if (error) throw error;
    return data;
  } catch (err) {
    console.error('logWhatsAppMessage failed:', err);
    throw err;
  }
}

export async function logEmailMessage(orderId: string, email: string, type: string, subject: string = '') {
  try {
    const { data, error } = await supabase
      .from('email_logs')
      .insert([{ 
        order_id: orderId, 
        customer_email: email, 
        email_type: type, 
        subject: subject 
      }])
      .select()
      .single();
    if (error) throw error;
    return data;
  } catch (err) {
    console.error('logEmailMessage failed:', err);
    throw err;
  }
}

export async function getCommunicationLogs(orderId: string) {
  try {
    const [waRes, emailRes] = await Promise.all([
      supabase.from('whatsapp_logs').select('*').eq('order_id', orderId).order('sent_at', { ascending: false }),
      supabase.from('email_logs').select('*').eq('order_id', orderId).order('sent_at', { ascending: false })
    ]);
    
    const waLogs = waRes.data || [];
    const emailLogs = emailRes.data || [];
    
    // Merge and sort
    const all = [
      ...waLogs.map(w => ({ ...w, channel: 'whatsapp' as const })),
      ...emailLogs.map(e => ({ ...e, channel: 'email' as const }))
    ].sort((a, b) => new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime());
    
    return all;
  } catch (err) {
    console.error('getCommunicationLogs failed:', err);
    return [];
  }
}

// -----------------------------------------------------------------
// PUBLIC ORDER TRACKING
// -----------------------------------------------------------------

export async function trackOrderByQuery(query: string) {
  // Query can be order ID, tracking number, or phone number
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, shipping_tracking(*), order_timeline(*)')
      .or(`id.eq."${query}",customer_phone.eq."${query}"`)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      // If no result by id or phone, let's try tracking number in shipping_tracking
      const { data: stData, error: stError } = await supabase
        .from('shipping_tracking')
        .select('*, orders(*, order_timeline(*))')
        .eq('tracking_number', query)
        .single();
        
      if (stData && stData.orders) {
        // Sort order_timeline by created_at descending
        const timeline = stData.orders.order_timeline || [];
        timeline.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        return { ...stData.orders, shipping_tracking: stData, order_timeline: timeline };
      }
      return null;
    }
    
    if (data) {
      // If it's an array for shipping_tracking, take the first
      if (Array.isArray(data.shipping_tracking) && data.shipping_tracking.length > 0) {
        data.shipping_tracking = data.shipping_tracking[0];
      }
      // Sort order_timeline by created_at descending
      if (data.order_timeline) {
        data.order_timeline.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      return data;
    }
    return null;
  } catch (err) {
    console.error('trackOrderByQuery failed:', err);
    return null;
  }
}
