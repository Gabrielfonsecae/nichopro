"use client";

import { useState } from "react";
import { antesDepoisBurger } from "@/app/landing-images";

export function AntesDepois({ compacto = false }: { compacto?: boolean }) {
  const [pos, setPos] = useState(50);
  return (
    <div className={`relative mx-auto aspect-[4/5] w-full select-none overflow-hidden border border-white/10 shadow-2xl shadow-black/50 ${compacto ? "rounded-3xl" : "max-w-md rounded-[2rem]"}`}>
      {/* depois (fundo) */}
      <img src={antesDepoisBurger.depois} alt="Resultado do prompt: arte profissional do hambúrguer" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      {/* antes (recortado) */}
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img src={antesDepoisBurger.antes} alt="Foto original do hambúrguer" className="absolute inset-0 h-full object-cover" style={{ width: "100cqw", maxWidth: "none" }} draggable={false} />
      </div>
      <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white">{compacto ? "Antes" : "Sua foto"}</span>
      <span className="absolute right-4 top-4 rounded-full bg-[#ff7a1a] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#2a1400]">{compacto ? "Depois" : "Com o prompt"}</span>
      <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,.6)]" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-lg font-black text-[#2a1400] shadow-lg">⇔</span>
      </div>
      <input
        type="range" min={0} max={100} value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Arraste para comparar antes e depois"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
