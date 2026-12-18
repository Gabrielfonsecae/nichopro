import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const publicRoutes = ["/", "/entrar", "/assinar"];

  // Webhooks externos (Kiwify) não têm sessão de usuário: a proteção
  // dessas rotas é a validação de assinatura feita no próprio handler.
  if (pathname.startsWith("/api/webhooks/")) {
    return NextResponse.next();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Sem Supabase configurado, rotas públicas continuam acessíveis
  // (evita loop de redirect em /entrar); rotas protegidas vão para o login.
  if (!url || !publishableKey) {
    if (publicRoutes.includes(pathname)) return NextResponse.next();
    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && pathname === "/entrar") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (publicRoutes.includes(pathname)) {
    return response;
  }

  if (!user) {
    const loginUrl = new URL("/entrar", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/((?!webhooks/).*)", "/entrar/:path*"],
};
