"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

// Pagamento processado pela Kiwify; cada plano tem seu próprio checkout.
// TODO: preencher o link do plano mensal quando ele for criado na Kiwify.
const CHECKOUT = {
  mensal: "https://pay.kiwify.com.br/sN0Quqg",
  anual: "https://pay.kiwify.com.br/mGMpbCy",
} as const;

type Plano = keyof typeof CHECKOUT;

const PLANOS: Record<
  Plano,
  {
    nome: string;
    precoAntigo: string;
    preco: string;
    periodo: string;
    equivalente: string;
    total: string;
    itens: string[];
  }
> = {
  mensal: {
    nome: "Plano Mensal",
    precoAntigo: "R$ 49,90",
    preco: "R$ 29,90",
    periodo: "/mês",
    equivalente: "Menos de R$ 1 por dia",
    total: "R$ 29,90",
    itens: [
      "Todos os 630 prompts das 14 especialidades",
      "Novos comandos toda semana",
      "Coleções de datas comemorativas",
      "Cancele quando quiser",
    ],
  },
  anual: {
    nome: "Plano Anual",
    precoAntigo: "R$ 358,80",
    preco: "R$ 197",
    periodo: "/ano",
    equivalente: "Sai por R$ 16,42 por mês",
    total: "R$ 197,00",
    itens: [
      "Todos os 630 prompts das 14 especialidades",
      "Novos comandos toda semana",
      "Coleções de datas comemorativas",
      "Preço travado por 12 meses",
    ],
  },
};

function planoDaUrl(): Plano {
  const escolhido = new URLSearchParams(window.location.search).get("plano");
  return escolhido === "mensal" ? "mensal" : "anual";
}

export default function AssinarPage() {
  const planoInicial = useSyncExternalStore(
    () => () => {},
    planoDaUrl,
    () => "anual" as Plano,
  );
  const [escolhido, setPlano] = useState<Plano | null>(null);
  const plano = escolhido ?? planoInicial;

  const atual = PLANOS[plano];
  const checkout = CHECKOUT[plano];

  return (
    <main className="min-h-screen bg-[#170b24] text-[#fff7ea]">
      <div className="mx-auto w-full max-w-xl px-5 py-8 sm:py-12">
        <header className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-black tracking-tight">
            Nicho<span className="text-[#ff7a1a]">Pro</span>
          </Link>
          <Link
            href="/entrar"
            className="rounded-full border border-white/20 px-4 py-2 text-sm font-extrabold transition hover:bg-white/10"
          >
            Já sou cliente
          </Link>
        </header>

        <h1 className="mt-10 text-3xl font-black tracking-tight sm:text-4xl">
          Escolha seu plano
        </h1>
        <p className="mt-2 text-white/65">
          630 prompts · 14 especialidades · novos comandos toda semana
        </p>

        <div
          className="relative mt-7 flex rounded-full bg-white/[0.07] p-1.5"
          role="tablist"
          aria-label="Período do plano"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-y-1.5 left-1.5 w-[calc(50%-6px)] rounded-full bg-[#ff7a1a] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              plano === "anual" ? "translate-x-full" : "translate-x-0"
            }`}
          />
          <button
            type="button"
            role="tab"
            aria-selected={plano === "mensal"}
            onClick={() => setPlano("mensal")}
            className={`relative z-10 flex-1 rounded-full px-4 py-3 font-extrabold transition-colors duration-300 ${
              plano === "mensal"
                ? "text-[#2a1400]"
                : "text-white/80 hover:text-white"
            }`}
          >
            Mensal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={plano === "anual"}
            onClick={() => setPlano("anual")}
            className={`relative z-10 flex-1 rounded-full px-4 py-3 font-extrabold transition-colors duration-300 ${
              plano === "anual"
                ? "text-[#2a1400]"
                : "text-white/80 hover:text-white"
            }`}
          >
            Anual{" "}
            <span className="selo-brilha ml-1 rounded-full bg-emerald-400 px-2 py-0.5 text-[11px] font-black text-emerald-950">
              economize 45%
            </span>
          </button>
        </div>

        <section key={plano} className="plano-animado relative mt-8 rounded-3xl border-2 border-[#ff7a1a]/70 bg-white/[0.05] p-6 sm:p-7">
          {plano === "anual" && (
            <span className="absolute -top-3 left-6 rounded-full bg-[#ff7a1a] px-3 py-1 text-xs font-black uppercase tracking-wide text-[#2a1400]">
              Mais escolhido
            </span>
          )}
          <h2 className="text-lg font-black">{atual.nome}</h2>
          <p className="mt-4">
            <span className="text-white/45 line-through">{atual.precoAntigo}</span>
          </p>
          <p className="mt-1 text-5xl font-black tracking-tight">
            {atual.preco}
            <span className="text-base font-bold text-white/55">{atual.periodo}</span>
          </p>
          <p className="mt-2 font-semibold text-[#ffb27a]">{atual.equivalente}</p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-white/80">
            {atual.itens.map((item) => (
              <li key={item}>✓ {item}</li>
            ))}
          </ul>
        </section>

        <div className="mt-6 flex items-center justify-between px-1 text-[15px]">
          <span className="text-white/65">Total hoje</span>
          <strong key={plano} className="plano-animado text-lg">{atual.total}</strong>
        </div>

        {checkout ? (
          <a
            href={checkout}
            className="mt-4 flex justify-center rounded-2xl bg-[#ff7a1a] px-6 py-4 text-base font-black text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110"
          >
            Finalizar assinatura
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="mt-4 flex w-full cursor-not-allowed justify-center rounded-2xl bg-white/15 px-6 py-4 text-base font-black text-white/60"
          >
            Finalizar assinatura
          </button>
        )}

        <p className="mt-5 text-center text-sm leading-7 text-white/55">
          Pagamento seguro no Pix ou cartão
          <br />
          Garantia de 7 dias · Cancele quando quiser · Acesso liberado na hora
        </p>
        <p className="mt-4 text-center text-xs leading-6 text-white/40">
          A NichoPro é uma biblioteca de prompts: você copia o comando e usa na
          IA da sua preferência, com a foto do seu produto.
        </p>
      </div>
    </main>
  );
}
