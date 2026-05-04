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

    const { data: updateData, error: updateError } = await supabase
      .from('categories')
      .update({
          name: body.name,
          slug: body.slug,
          image: body.image || null,
          is_active: body.is_active ?? true,
      })
      .eq('id', params.id)
      .select()
      .single();

    if (updateError) {
      console.error("Update Category Error:", updateError);
      return NextResponse.json({ error: updateError.message || 'Failed to update category.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, category: updateData }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
    try {
        const params = await props.params;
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
    
        // Logical soft delete or hard delete depending on schema. 
        // Categories don't have is_deleted in the schema provided originally, so we hard delete.
        // Wait, if there are products attached, a hard delete might fail due to Foreign Key constraints.
        // Let's attempt a hard delete and catch foreign key errors.
        const { error: deleteError } = await supabase
          .from('categories')
          .delete()
          .eq('id', params.id);
    
        if (deleteError) {
          console.error("Delete Category Error:", deleteError);
          // 23503 is the Postgres code for foreign_key_violation
          if (deleteError.code === '23503') {
              return NextResponse.json({ error: 'Cannot delete this category because products are assigned to it. Remove products from this category first.' }, { status: 400 });
          }
          return NextResponse.json({ error: 'Failed to delete category.' }, { status: 500 });
        }
    
        return NextResponse.json({ success: true }, { status: 200 });
    
      } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
      }
}
