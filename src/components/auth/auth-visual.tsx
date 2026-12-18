import { landingImages } from "@/app/landing-images";
import { BrandMark } from "./brand-mark";

const artes = [
  { nome: "Hamburgueria", imagem: landingImages.hamburgueria },
  { nome: "Pizzaria", imagem: landingImages.pizzaria },
  { nome: "Açaiteria", imagem: landingImages.acaiteria },
  { nome: "Doceria", imagem: landingImages.doceria },
];

export function AuthVisual() {
  return (
    <aside className="relative hidden min-h-screen overflow-hidden bg-[#170b24] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
      <div className="pointer-events-none absolute -left-44 top-28 size-[480px] rounded-full bg-[#ff7a1a]/15 blur-[110px]" />
      <div className="relative z-10">
        <BrandMark light />
      </div>
      <div className="relative z-10 mx-auto w-full max-w-[570px] py-12">
        <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#ffb27a]">
          Biblioteca de prompts por nicho
        </span>
        <h1 className="mt-6 text-5xl font-black leading-[1.05] tracking-tight xl:text-[58px]">
          Sua foto.
          <span className="block bg-gradient-to-r from-[#ff7a1a] to-[#ffb27a] bg-clip-text text-transparent">
            Design nível agência.
          </span>
        </h1>
        <p className="mt-5 max-w-[470px] text-[16px] leading-7 text-white/65">
          630 prompts prontos em 14 especialidades, com comandos novos toda semana.
        </p>
        <div className="mt-10 grid max-w-[490px] grid-cols-4 gap-3">
          {artes.map((arte, i) => (
            <figure key={arte.nome} className={`overflow-hidden rounded-2xl border border-white/10 ${i % 2 ? "mt-6" : ""}`}>
              <div role="img" aria-label={`Exemplo de design para ${arte.nome}`} className="aspect-[4/5] bg-cover bg-center" style={{ backgroundImage: `url("${arte.imagem}")` }} />
            </figure>
          ))}
        </div>
      </div>
      <p className="relative z-10 text-xs text-white/40">© 2026 NichoPro · nichopro.com.br</p>
    </aside>
  );
}
