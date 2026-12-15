import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseClient } from "@/lib/supabase/client";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const publicRoutes = ["/", "/entrar", "/assinar"];

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  const supabase = getSupabaseClient();

  // Verifica se o cliente Supabase foi inicializado
  if (!supabase) {
    console.error("Supabase não foi inicializado.");

    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    const loginUrl = new URL("/entrar", request.url);
    loginUrl.searchParams.set("redirect", pathname);

    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/entrar") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*", "/entrar/:path*"],
};
