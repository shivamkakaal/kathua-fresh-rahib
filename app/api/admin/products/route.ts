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
    
    // Basic validation
    if (!body.name || !body.slug || body.price === undefined) {
        return NextResponse.json({ error: 'Name, Slug, and Price are required.' }, { status: 400 });
    }

    // 3. Insert Product
    const { data: productData, error: insertError } = await supabase
      .from('products')
      .insert({
          name: body.name,
          slug: body.slug,
          category_id: body.category_id || null,
          short_description: body.short_description || null,
          description: body.description || null,
          price: body.price,
          mrp: body.mrp || null,
          images: body.images || [],
          tags: body.tags || [],
          nutritional_info: body.nutritional_info || null,
          is_active: body.is_active ?? true,
          is_bestseller: body.is_bestseller ?? false,
          is_featured: body.is_featured ?? false,
          is_deleted: false,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Failed to insert product:", insertError);
      return NextResponse.json({ error: insertError.message || 'Failed to create product.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, product: productData }, { status: 201 });

  } catch (error: any) {
    console.error("Admin Product API Error:", error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
