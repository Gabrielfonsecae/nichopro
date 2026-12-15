"use client";

import { useRef, useState } from "react";
import { antesDepoisBurger, antesDepoisDouble, antesDepoisMolho } from "@/app/landing-images";

const exemplos = [
  { ...antesDepoisBurger, nome: "Hambúrguer clássico" },
  { ...antesDepoisDouble, nome: "Double burger" },
  { ...antesDepoisMolho, nome: "Molho que ultrapassa a tela" },
];

function Comparador({ antes, depois, nome, compacto }: { antes: string; depois: string; nome: string; compacto?: boolean }) {
  const [pos, setPos] = useState(50);
  return (
    <div className={`relative mx-auto aspect-[4/5] w-full select-none overflow-hidden border border-white/10 shadow-2xl shadow-black/50 ${compacto ? "rounded-3xl" : "max-w-md rounded-[2rem]"}`}>
      <img src={depois} alt={`Resultado do prompt: ${nome}`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img src={antes} alt={`Foto original: ${nome}`} className="absolute inset-0 h-full object-cover" style={{ width: "100cqw", maxWidth: "none" }} draggable={false} />
      </div>
      <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white">{compacto ? "Antes" : "Sua foto"}</span>
      <span className="absolute right-4 top-4 rounded-full bg-[#ff7a1a] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#2a1400]">{compacto ? "Depois" : "Com o prompt"}</span>
      <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,.6)]" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-lg font-black text-[#2a1400] shadow-lg">⇔</span>
      </div>
      <input
        type="range" min={0} max={100} value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Arraste para comparar antes e depois: ${nome}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

export function AntesDepois({ compacto = false }: { compacto?: boolean }) {
  const [atual, setAtual] = useState(0);
  const inicio = useRef<number | null>(null);

  if (compacto) return <Comparador {...exemplos[0]} compacto />;

  const ir = (i: number) => setAtual(Math.max(0, Math.min(exemplos.length - 1, i)));

  return (
    <div className="mx-auto w-full max-w-md">
      <div
        className="overflow-hidden"
        onTouchStart={(e) => { inicio.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (inicio.current === null) return;
          const dx = e.changedTouches[0].clientX - inicio.current;
          inicio.current = null;
          // arrasto longo a partir da borda troca de exemplo; no meio, mexe na barrinha
          if (Math.abs(dx) > 90) ir(atual + (dx < 0 ? 1 : -1));
        }}
      >
        <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${atual * 100}%)` }}>
          {exemplos.map((ex) => (
            <div key={ex.nome} className="w-full shrink-0 px-0.5">
              <Comparador {...ex} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button type="button" onClick={() => ir(atual - 1)} disabled={atual === 0} aria-label="Exemplo anterior"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-lg font-black text-white transition enabled:hover:border-[#ff7a1a] enabled:hover:text-[#ffb27a] disabled:opacity-30">‹</button>
        <div className="flex gap-2">
          {exemplos.map((ex, i) => (
            <button key={ex.nome} type="button" onClick={() => ir(i)} aria-label={`Ver exemplo: ${ex.nome}`}
              className={`h-2.5 rounded-full transition-all ${i === atual ? "w-8 bg-[#ff7a1a]" : "w-2.5 bg-white/30"}`} />
          ))}
        </div>
        <button type="button" onClick={() => ir(atual + 1)} disabled={atual === exemplos.length - 1} aria-label="Próximo exemplo"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-lg font-black text-white transition enabled:hover:border-[#ff7a1a] enabled:hover:text-[#ffb27a] disabled:opacity-30">›</button>
      </div>
      <p className="mt-3 text-center text-sm font-semibold text-white/60">{exemplos[atual].nome} · arraste para o lado para ver outro exemplo</p>
    </div>
  );
}
