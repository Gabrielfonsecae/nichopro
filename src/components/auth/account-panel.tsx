"use client";

import { useState } from "react";
import { BadgeCheck, LogOut, Mail, ShieldCheck } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthUser } from "@/store/auth-store";

type AccountPanelProps = {
  user: AuthUser;
  supabase: SupabaseClient;
};

export function AccountPanel({ user, supabase }: AccountPanelProps) {
  const [error, setError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    setError("");

    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      setError("Não foi possível encerrar a sessão. Tente novamente.");
      setIsSigningOut(false);
    }
  }

  return (
    <section className="w-full max-w-[430px]">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffb27a]">
          Acesso confirmado
        </p>
        <h1 className="mt-2 text-[32px] font-extrabold tracking-[-0.04em] text-[#fff7ea] sm:text-[36px]">
          Olá, {user.name}!
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/60">
          Sua conta NichoPro está pronta. Entre na biblioteca e escolha o
          comando do seu nicho.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-[#ff7a1a]/15 text-[#ffb27a]">
            <Mail size={19} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
              E-mail da conta
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-[#fff7ea]">
              {user.email}
            </p>
          </div>
          <BadgeCheck size={19} className="ml-auto shrink-0 text-emerald-500" />
        </div>

        <div className="my-5 border-t border-dashed border-white/10" />
        <div className="flex items-start gap-3">
          <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#ffb27a]" />
          <p className="text-xs leading-5 text-white/60">
            Sua senha é protegida pelo serviço de autenticação e nunca fica
            armazenada em texto aberto nesta aplicação.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 space-y-3">
        <a
          href="/dashboard"
          className="flex h-12 w-full items-center justify-center rounded-xl bg-[#ff7a1a] text-sm font-black text-[#2a1400] transition hover:-translate-y-0.5"
        >
          Abrir a biblioteca
        </a>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <LogOut size={16} />
          {isSigningOut ? "Saindo..." : "Sair da conta"}
        </button>
      </div>
    </section>
  );
}
