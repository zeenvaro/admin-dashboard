import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { recovery_token, customer_name, customer_email, customer_phone, cart_items, total, status } = body;

    if (!cart_items || cart_items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    if (!customer_email && !customer_phone) {
      return NextResponse.json({ error: 'Contact info missing' }, { status: 400 });
    }

    if (recovery_token) {
      // Update existing
      const { data, error } = await supabase
        .from('abandoned_carts')
        .update({
          customer_name,
          customer_email,
          customer_phone,
          cart_items,
          total,
          status: status || 'pending',
          last_activity: new Date().toISOString()
        })
        .eq('recovery_token', recovery_token)
        .select()
        .single();
        
      if (error) {
        // If it doesn't exist, we fallback to insert
        if (error.code === 'PGRST116') {
          return insertNewCart(body);
        }
        throw error;
      }
      return NextResponse.json(data);
    } else {
      // Insert new
      return insertNewCart(body);
    }

  } catch (error) {
    console.error('Failed to save abandoned cart:', error);
    return NextResponse.json({ error: 'Failed to save cart' }, { status: 500 });
  }
}

async function insertNewCart(data: any) {
  const { customer_name, customer_email, customer_phone, cart_items, total, status } = data;
  const { data: newData, error } = await supabase
    .from('abandoned_carts')
    .insert([{
      customer_name,
      customer_email,
      customer_phone,
      cart_items,
      total,
      status: status || 'pending',
      last_activity: new Date().toISOString()
    }])
    .select()
    .single();
    
  if (error) throw error;
  return NextResponse.json(newData);
}
