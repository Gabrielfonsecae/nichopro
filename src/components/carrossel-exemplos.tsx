"use client";

import { useEffect, useRef } from "react";

type Item = { name: string; image: string };

// Carrossel de exemplos: anda sozinho, mas o cliente pode arrastar
// para a esquerda ou direita para adiantar/voltar quando quiser.
export function CarrosselExemplos({ items }: { items: Item[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const arrastando = useRef(false);
  const inicioX = useRef(0);
  const inicioScroll = useRef(0);
  const pausadoAte = useRef(0);

  useEffect(() => {
    let raf = 0;
    let ultimo = performance.now();
    const passo = (agora: number) => {
      const el = wrapRef.current;
      const dt = agora - ultimo;
      ultimo = agora;
      if (el && !arrastando.current && agora > pausadoAte.current) {
        el.scrollLeft += dt * 0.045; // velocidade suave
        const metade = el.scrollWidth / 2;
        if (el.scrollLeft >= metade) el.scrollLeft -= metade;
      }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, []);

  const normalizar = () => {
    const el = wrapRef.current;
    if (!el) return;
    const metade = el.scrollWidth / 2;
    if (el.scrollLeft >= metade) el.scrollLeft -= metade;
    if (el.scrollLeft < 0) el.scrollLeft += metade;
  };

  return (
    <div
      ref={wrapRef}
      aria-label="Exemplos de design — arraste para o lado para ver mais"
      className="mt-8 cursor-grab overflow-x-auto [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)] [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      onPointerDown={(e) => {
        arrastando.current = true;
        inicioX.current = e.clientX;
        inicioScroll.current = wrapRef.current?.scrollLeft ?? 0;
      }}
      onPointerMove={(e) => {
        if (!arrastando.current || !wrapRef.current) return;
        wrapRef.current.scrollLeft = inicioScroll.current - (e.clientX - inicioX.current);
        normalizar();
      }}
      onPointerUp={() => { arrastando.current = false; pausadoAte.current = performance.now() + 2500; }}
      onPointerLeave={() => { arrastando.current = false; }}
      onScroll={normalizar}
    >
      <div className="flex w-max select-none gap-4 pr-4">
        {[...items, ...items].map((niche, index) => (
          <figure key={`${niche.name}-${index}`} className="w-52 shrink-0 overflow-hidden rounded-3xl border border-white/10 bg-white/5 sm:w-60">
            <div role="img" aria-label={`Exemplo de design para ${niche.name}`} className="aspect-[4/5] bg-cover bg-center" style={{ backgroundImage: `url("${niche.image}")` }} />
            <figcaption className="p-3.5 text-sm font-bold">{niche.name}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
