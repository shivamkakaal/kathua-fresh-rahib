import { NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/lib/supabase/types';

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();

    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) { return cookieStore.get(name)?.value; },
          set(name: string, value: string, options: CookieOptions) { cookieStore.set({ name, value, ...options }); },
          remove(name: string, options: CookieOptions) { cookieStore.set({ name, value: '', ...options }); },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

    const { data: roleData } = await supabase.from('user_roles').select('role').eq('user_id', user.id).single();
    if (roleData?.role !== 'admin') return NextResponse.json({ error: 'Access Denied.' }, { status: 403 });

    const body = await request.json();
    
    if (!body.name || !body.slug) {
        return NextResponse.json({ error: 'Name and Slug are required.' }, { status: 400 });
    }

    const { data: insertData, error: insertError } = await supabase
      .from('categories')
      .insert({
          name: body.name,
          slug: body.slug,
          image: body.image || null,
          is_active: body.is_active ?? true,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert Category Error:", insertError);
      return NextResponse.json({ error: insertError.message || 'Failed to create category.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, category: insertData }, { status: 201 });

  } catch (error: any) {
    console.error("Admin Category API Error:", error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
