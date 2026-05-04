import { NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/lib/supabase/types';

export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const cookieStore = await cookies();

    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
          set(name: string, value: string, options: CookieOptions) {
            cookieStore.set({ name, value, ...options });
          },
          remove(name: string, options: CookieOptions) {
            cookieStore.set({ name, value: '', ...options });
          },
        },
      }
    );

    // 1. Verify Authentication & Role
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();
    
    if (roleData?.role !== 'admin') {
        return NextResponse.json({ error: 'Access Denied.' }, { status: 403 });
    }

    // 2. Parse Request Body
    const body = await request.json();
    
    if (!body.status) {
        return NextResponse.json({ error: 'Status is required.' }, { status: 400 });
    }

    // Validate valid statuses
    const validStatuses = ['placed', 'accepted', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid status provided.' }, { status: 400 });
    }

    // 3. Update Order Status
    const { data: updateData, error: updateError } = await supabase
      .from('orders')
      .update({ status: body.status })
      .eq('id', params.id)
      .select()
      .single();

    if (updateError) {
      console.error("Failed to update order:", updateError);
      return NextResponse.json({ error: updateError.message || 'Failed to update order status.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, order: updateData }, { status: 200 });

  } catch (error: any) {
    console.error("Admin Order API Error:", error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
