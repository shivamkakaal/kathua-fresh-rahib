import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the auth token and get the user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const url = request.nextUrl.clone();
  const path = url.pathname;

  // Protected routes that require authentication
  const protectedRoutes = ["/checkout", "/profile", "/wishlist", "/orders"];
  const isProtectedRoute = protectedRoutes.some((route) =>
    path.startsWith(route)
  );

  // Admin routes
  const adminRoutes = ["/admin"];
  const isAdminRoute = adminRoutes.some((route) => path.startsWith(route));

  // Protect authenticated routes — include returnUrl so modal can redirect back
  if (isProtectedRoute && !user) {
    const returnUrl = path + (request.nextUrl.search ?? "");
    url.pathname = "/";
    url.searchParams.set("login", "true");
    url.searchParams.set("returnUrl", returnUrl);
    return NextResponse.redirect(url);
  }

  // Protect admin routes - basic check, detailed check in AdminLayoutClient
  if (isAdminRoute && !user) {
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from login page
  if (path === "/login") {
    if (user) {
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
