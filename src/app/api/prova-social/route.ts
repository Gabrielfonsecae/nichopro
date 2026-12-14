import { NextResponse, connection } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";


// Prova social real: só assinaturas pagas e aprovadas nas últimas 72h.
// Devolve apenas o primeiro nome e o tempo decorrido — nunca e-mail ou nome completo.
export async function GET() {
  // Sem isto a rota é pré-renderizada no build e o popup congela
  // na lista de assinantes do momento da publicação.
  await connection();
  const client = getSupabaseAdminClient();
  if (!client) return NextResponse.json({ assinaturas: [] });

  const desde = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
  const { data, error } = await client
    .from("profiles")
    .select("full_name, created_at")
    .eq("payment_status", "paid")
    .eq("access_status", "approved")
    .eq("role", "user")
    .gte("created_at", desde)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error || !data) return NextResponse.json({ assinaturas: [] });

  const assinaturas = data
    .filter((perfil) => perfil.full_name)
    .map((perfil) => ({
      nome: String(perfil.full_name).trim().split(/\s+/)[0],
      criadoEm: perfil.created_at,
    }));

  return NextResponse.json({ assinaturas });
}
