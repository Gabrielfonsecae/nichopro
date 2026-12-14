"use client";

import { useEffect, useState } from "react";

type Assinatura = { nome: string; criadoEm: string; recente: boolean; tempo: string };

function tempoAtras(iso: string) {
  const minutos = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutos <= 1) return "agora mesmo";
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  return `há ${Math.round(horas / 24)} dia(s)`;
}

// Notificações de novos assinantes reais (vindas de /api/prova-social).
// Sem assinatura recente de verdade, nada aparece.
export function ProvaSocial() {
  const [lista, setLista] = useState<Assinatura[]>([]);
  const [indice, setIndice] = useState(0);
  const [visivel, setVisivel] = useState(false);
  const [fechado, setFechado] = useState(false);

  useEffect(() => {
    let ativo = true;
    fetch("/api/prova-social")
      .then((resposta) => resposta.json())
      .then((dados) => {
        if (ativo && Array.isArray(dados.assinaturas)) {
          setLista(
            dados.assinaturas.map((item: { nome: string; criadoEm: string }) => ({
              ...item,
              recente: Date.now() - new Date(item.criadoEm).getTime() < 60 * 60 * 1000,
              tempo: tempoAtras(item.criadoEm),
            })),
          );
        }
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (!lista.length || fechado) return;
    const mostrar = setTimeout(() => setVisivel(true), 4000);
    const esconder = setTimeout(() => setVisivel(false), 11000);
    const proximo = setTimeout(() => {
      if (indice + 1 < lista.length) setIndice(indice + 1);
    }, 16000);
    return () => {
      clearTimeout(mostrar);
      clearTimeout(esconder);
      clearTimeout(proximo);
    };
  }, [lista, indice, fechado]);

  if (!lista.length || fechado) return null;
  const atual = lista[indice];

  return (
    <div
      aria-live="polite"
      className={`fixed bottom-4 left-4 z-50 flex max-w-[320px] items-center gap-3 rounded-2xl bg-white p-3.5 pr-9 text-[#21182d] shadow-2xl shadow-black/30 transition-all duration-500 ${
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-emerald-100 text-lg">
        ✓
      </span>
      <p className="text-[13px] leading-snug">
        <strong>{atual.nome}</strong>{" "}
        {atual.recente ? "acabou de assinar a NichoPro" : "assinou a NichoPro"}
        <span className="block text-xs text-[#81788a]">{atual.tempo} · assinatura verificada</span>
      </p>
      <button
        type="button"
        aria-label="Fechar notificação"
        onClick={() => setFechado(true)}
        className="absolute right-2 top-2 text-[#81788a] hover:text-[#21182d]"
      >
        ×
      </button>
    </div>
  );
}
