import Link from "next/link";
import { landingImages, seasonalImages } from "./landing-images";
import { ProvaSocial } from "@/components/prova-social";
import { AntesDepois } from "@/components/antes-depois";


const niches = [
  { name: "Hamburgueria", count: 138, image: landingImages.hamburgueria },
  { name: "Pizzaria", count: 102, image: landingImages.pizzaria },
  { name: "Açaiteria", count: 50, image: landingImages.acaiteria },
  { name: "Doceria", count: 43, image: landingImages.doceria },
  { name: "Roupas", count: 60, image: landingImages.roupas },
  { name: "Calçados", count: 30, image: landingImages.calcados },
  { name: "Acessórios", count: 24, image: landingImages.acessorios },
  { name: "Fotografia", count: 50, image: landingImages.fotografia },
  { name: "Estética e Beleza", count: 45, image: landingImages.estetica },
  { name: "Saúde", count: 35, image: landingImages.saude },
  { name: "Imobiliária", count: 28, image: landingImages.imobiliaria },
  { name: "Automotivo", count: 25, image: landingImages.automotivo },
];

const steps = [
  { title: "Escolha seu nicho", text: "14 especialidades com comandos prontos para o seu tipo de negócio." },
  { title: "Copie o prompt", text: "Um toque no botão de copiar. Sem rolar, sem complicação." },
  { title: "Cole na sua IA favorita", text: "ChatGPT, Gemini ou a que você preferir. Junte a foto do seu produto e gere o anúncio, com o produto preservado." },
];

const faqs = [
  { q: "Preciso saber design?", a: "Não. Você só escolhe o comando do seu nicho, copia o prompt e junta a foto do seu produto. A direção de arte já está escrita no prompt." },
  { q: "O produto muda na arte?", a: "Não. Os prompts são escritos para preservar formato, cor, textura, rótulo e logo do seu produto. Muda o cenário, a luz e o design ao redor." },
  { q: "Para quais negócios serve?", a: "Hamburgueria, pizzaria, açaiteria, doceria, lojas de roupas, calçados e acessórios, fotografia, estética, saúde, imobiliária e automotivo." },
  { q: "Vocês geram a imagem para mim?", a: "Hoje a NichoPro entrega os prompts prontos e testados. Você copia o comando e gera a imagem na IA da sua preferência, junto com a foto do seu produto. Estamos trabalhando para, em breve, você gerar a arte direto aqui dentro do site." },
  { q: "Preciso pagar uma IA à parte?", a: "Os prompts funcionam nas IAs mais usadas, inclusive nas versões gratuitas. O resultado pode variar conforme a IA e o plano que você usa — por isso cada comando já vem testado com a imagem de exemplo na biblioteca." },
  { q: "Como recebo o acesso?", a: "Após a assinatura, seu login é liberado e você entra direto na biblioteca, pelo celular ou computador." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#170b24] text-[#fff7ea]">
      <style>{`
        @keyframes np-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes np-float { 0%,100% { transform: translateY(0) rotate(var(--r,0deg)); } 50% { transform: translateY(-12px) rotate(var(--r,0deg)); } }
        .np-marquee { animation: np-marquee 42s linear infinite; }
        .np-marquee:hover { animation-play-state: paused; }
        .np-float { animation: np-float 7s ease-in-out infinite; }
      `}</style>

      <div className="bg-[#ff7a1a] px-4 py-2 text-center text-xs font-extrabold uppercase tracking-[0.12em] text-[#2a1400]">
        630 prompts prontos · 14 especialidades · novos comandos toda semana
      </div>

      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#170b24]/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <span className="text-2xl font-black tracking-tight">Nicho<span className="text-[#ff7a1a]">Pro</span></span>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-white/75 md:flex">
            <a href="#exemplos" className="hover:text-white">Exemplos</a>
            <a href="#como-funciona" className="hover:text-white">Como funciona</a>
            <a href="#nichos" className="hover:text-white">Nichos</a>
            <a href="#planos" className="hover:text-white">Planos</a>
            <a href="#duvidas" className="hover:text-white">Dúvidas</a>
          </nav>
          <Link href="/entrar" className="rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-[#24152f] transition hover:bg-[#ffe9d6]">Entrar</Link>
        </div>
      </header>

      <section className="relative">
        <div aria-hidden className="pointer-events-none absolute -left-40 top-0 size-[480px] rounded-full bg-[#7832cf]/35 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-32 top-40 size-[420px] rounded-full bg-[#ff7a1a]/25 blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-2 lg:pb-24 lg:pt-20">
          <div>
            <span className="inline-flex rounded-full border border-[#ff7a1a]/40 bg-[#ff7a1a]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ffb27a]">
              Biblioteca de prompts por nicho
            </span>
            <h1 className="mt-6 text-5xl font-black leading-[1.02] tracking-tight sm:text-7xl">
              Sua foto.<br />Design <span className="bg-gradient-to-r from-[#ff7a1a] to-[#ffb27a] bg-clip-text text-transparent">nível agência.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/75">
              Biblioteca de prompts profissionais por nicho. Você copia o comando, cola na IA da sua preferência junto com a foto do seu produto — e recebe o anúncio pronto, sem contratar designer e sem saber design.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/assinar" className="inline-flex h-13 items-center rounded-2xl bg-[#ff7a1a] px-7 py-3.5 text-base font-extrabold text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110">
                Quero acessar a biblioteca
              </Link>
              <a href="#exemplos" className="inline-flex items-center rounded-2xl border border-white/25 px-7 py-3.5 text-base font-bold transition hover:bg-white/10">
                Ver exemplos
              </a>
            </div>
            <form action="/entrar" className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] p-1.5">
              <span aria-hidden className="pl-3 text-white/50">⌕</span>
              <input name="busca" placeholder="Busque pelo seu nicho: hamburgueria, pizzaria, estética..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/45" />
              <button className="shrink-0 rounded-full bg-gradient-to-r from-[#ffb27a] to-[#ff7a1a] px-5 py-2.5 text-sm font-extrabold text-[#2a1400]">Buscar</button>
            </form>
            <div className="mt-4 flex max-w-xl flex-wrap gap-2">
              {niches.slice(0, 6).map((niche) => (
                <a key={niche.name} href="#nichos" className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/80 transition hover:border-[#ff7a1a]/60 hover:text-white">
                  {niche.name} <span className="text-white/45">+{niche.count} prompts</span>
                </a>
              ))}
            </div>
            <dl className="mt-10 flex gap-10">
              <div><dt className="sr-only">Prompts</dt><dd className="text-3xl font-black">630</dd><dd className="text-sm text-white/60">prompts prontos</dd></div>
              <div><dt className="sr-only">Especialidades</dt><dd className="text-3xl font-black">14</dd><dd className="text-sm text-white/60">especialidades</dd></div>
              <div><dt className="sr-only">Tempo</dt><dd className="text-3xl font-black">1 toque</dd><dd className="text-sm text-white/60">para copiar</dd></div>
            </dl>
          </div>

          <div className="relative mx-auto grid w-full max-w-lg grid-cols-2 gap-4">
            <div className="np-float" style={{ ["--r" as string]: "-2deg" }}>
              <AntesDepois compacto />
            </div>
            {niches.slice(1, 4).map((niche, index) => (
              <div
                key={niche.name}
                className={`np-float overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/40 ${index % 2 === 0 ? "mt-10" : ""}`}
                style={{ ["--r" as string]: index % 2 === 0 ? "2deg" : "-2deg", animationDelay: `${(index + 1) * 0.9}s` }}
              >
                <div className="aspect-[4/5] bg-cover bg-center" style={{ backgroundImage: `url("${niche.image}")` }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="exemplos" className="border-y border-white/10 bg-white/[0.03] py-12">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <h2 className="text-3xl font-black tracking-tight">Designs que nascem de uma foto</h2>
          <p className="mt-2 max-w-2xl text-white/65">Cada arte abaixo saiu de um comando da biblioteca, usando só a foto do produto.</p>
        </div>
        <div className="mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
          <div className="np-marquee flex w-max gap-4 pr-4">
            {[...niches, ...niches].map((niche, index) => (
              <figure key={`${niche.name}-${index}`} className="w-52 shrink-0 overflow-hidden rounded-3xl border border-white/10 bg-white/5 sm:w-60">
                <div role="img" aria-label={`Exemplo de design para ${niche.name}`} className="aspect-[4/5] bg-cover bg-center" style={{ backgroundImage: `url("${niche.image}")` }} />
                <figcaption className="p-3.5 text-sm font-bold">{niche.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="rounded-full bg-[#ff7a1a]/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#ffb27a]">Antes e depois real</span>
            <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">A mesma foto. Outro nível de anúncio.</h2>
            <p className="mt-4 max-w-lg leading-7 text-white/70">
              Essa arte saiu de um prompt da biblioteca, usando só a foto original do hambúrguer — sem designer, sem Photoshop. Arraste para comparar: o produto continua o mesmo, o design é que muda tudo.
            </p>
            <Link href="/assinar" className="mt-7 inline-flex rounded-2xl bg-[#ff7a1a] px-7 py-3.5 font-extrabold text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110">Quero esse resultado</Link>
          </div>
          <AntesDepois />
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-black tracking-tight">Novidades toda semana</h2>
            <p className="mt-2 text-white/65">Comandos novos entram na biblioteca semanalmente — inclusive para as próximas datas do calendário.</p>
          </div>
          <span className="rounded-full bg-[#ff7a1a] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#2a1400]">Atualização semanal</span>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { date: "Natal", text: "Artes natalinas prontas antes da data chegar", image: seasonalImages.natal },
            { date: "Ano Novo", text: "Campanhas de virada para o seu nicho", image: seasonalImages.anoNovo },
            { date: "Carnaval", text: "Comandos de folia e promoções de verão", image: seasonalImages.carnaval },
            { date: "Dia das Mães", text: "Coleções emocionais que vendem presente", image: seasonalImages.diaDasMaes },
          ].map((item) => (
            <article
              key={item.date}
              className="relative min-h-44 overflow-hidden rounded-3xl border border-white/10 bg-cover bg-center p-5"
              style={{ backgroundImage: `url("${item.image}")` }}
            >
              <span className="absolute inset-0 bg-gradient-to-t from-[#150c20]/95 via-[#150c20]/45 to-transparent" />
              <span className="relative flex min-h-32 flex-col justify-end">
                <h3 className="text-lg font-extrabold">{item.date}</h3>
                <p className="mt-1.5 text-sm leading-6 text-white/80">{item.text}</p>
              </span>
            </article>
          ))}
        </div>
      </section>

      <section id="como-funciona" className="bg-[#fff7ea] text-[#24152f]">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <h2 className="max-w-xl text-3xl font-black tracking-tight sm:text-4xl">Do celular para o anúncio em 3 passos</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <article key={step.title} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#24152f]/5">
                <span className="grid size-11 place-items-center rounded-2xl bg-[#24152f] text-lg font-black text-[#ff7a1a]">{index + 1}</span>
                <h3 className="mt-5 text-xl font-extrabold">{step.title}</h3>
                <p className="mt-2 leading-7 text-[#6b5a78]">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="nichos" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Feito para o seu negócio</h2>
        <p className="mt-3 max-w-2xl text-white/65">Comandos escritos para a realidade de cada especialidade — não é prompt genérico traduzido.</p>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {niches.map((niche) => (
            <article key={niche.name} className="group relative overflow-hidden rounded-3xl border border-white/10">
              <div role="img" aria-label={`Design para ${niche.name}`} className="aspect-[4/5] bg-cover bg-center transition duration-500 group-hover:scale-105" style={{ backgroundImage: `linear-gradient(180deg,transparent 45%,rgba(23,11,36,.85)),url("${niche.image}")` }} />
              <h3 className="absolute bottom-4 left-4 text-base font-extrabold sm:text-lg">{niche.name}</h3>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid gap-5 rounded-3xl border border-white/10 bg-white/[0.03] p-7 md:grid-cols-2 sm:p-8">
          <div>
            <h2 className="text-lg font-extrabold">O que a NichoPro entrega hoje</h2>
            <p className="mt-2 leading-7 text-white/70">Os prompts prontos e testados, atualizados toda semana. A geração da imagem acontece na IA que você escolher — você copia o comando, junta a foto do seu produto e recebe o anúncio.</p>
          </div>
          <div>
            <span className="inline-flex rounded-full bg-[#ff7a1a]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#ffb27a]">Em breve</span>
            <p className="mt-3 leading-7 text-white/70">Estamos trabalhando para você gerar a arte direto aqui dentro da NichoPro, sem sair do site. Quem assinar agora acompanha essa evolução de perto.</p>
          </div>
        </div>
      </section>

      <section id="planos" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <span className="inline-flex rounded-full border border-[#ff7a1a]/40 bg-[#ff7a1a]/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#ffb27a]">Preço de lançamento</span>
        <h2 className="mt-5 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Menos de R$ 1 por dia para anunciar como agência</h2>
        <p className="mt-3 max-w-2xl text-white/65">Acesso completo à biblioteca, com novos comandos toda semana. Cancele quando quiser.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-7">
            <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white/60">Mensal</h3>
            <p className="mt-4"><span className="text-white/45 line-through">R$ 49,90</span></p>
            <p className="mt-1 text-5xl font-black tracking-tight">R$ 29,90<span className="text-base font-bold text-white/55">/mês</span></p>
            <ul className="mt-6 space-y-2.5 text-sm text-white/75">
              <li>✓ 630 prompts em 14 especialidades</li>
              <li>✓ Novos comandos toda semana</li>
              <li>✓ Coleções de datas comemorativas</li>
              <li>✓ Cancele quando quiser</li>
            </ul>
            <Link href="/assinar?plano=mensal" className="mt-8 flex justify-center rounded-2xl border border-white/20 px-6 py-3.5 font-extrabold transition hover:bg-white/10">Assinar o mensal</Link>
          </article>
          <article className="relative rounded-3xl border border-[#ff7a1a]/50 bg-gradient-to-br from-[#ff7a1a]/15 to-white/[0.04] p-7">
            <span className="absolute -top-3 right-6 rounded-full bg-[#ff7a1a] px-3 py-1 text-xs font-extrabold text-[#2a1400]">Mais escolhido</span>
            <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-[#ffb27a]">Anual</h3>
            <p className="mt-4"><span className="text-white/45 line-through">R$ 358,80</span> <span className="ml-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-extrabold text-emerald-300">economize 45%</span></p>
            <p className="mt-1 text-5xl font-black tracking-tight">R$ 197<span className="text-base font-bold text-white/55">/ano</span></p>
            <p className="mt-2 text-sm font-semibold text-white/65">Sai por cerca de R$ 16,42 por mês</p>
            <ul className="mt-6 space-y-2.5 text-sm text-white/75">
              <li>✓ Tudo do plano mensal</li>
              <li>✓ Preço travado por 12 meses</li>
              <li>✓ Todas as coleções do ano: Natal, Carnaval, Dia das Mães…</li>
              <li>✓ Cancele quando quiser</li>
            </ul>
            <Link href="/assinar?plano=anual" className="mt-8 flex justify-center rounded-2xl bg-[#ff7a1a] px-6 py-3.5 font-extrabold text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110">Assinar o anual</Link>
          </article>
        </div>
        <p className="mt-6 text-center text-sm text-white/50">Pagamento no Pix ou cartão · Acesso liberado na hora · 7 dias de garantia</p>
      </section>

      <section className="border-y border-white/10 bg-gradient-to-br from-[#7832cf]/30 via-transparent to-[#ff7a1a]/20">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 text-center sm:px-8 lg:py-20">
          <h2 className="mx-auto max-w-2xl text-3xl font-black tracking-tight sm:text-5xl">Seu próximo anúncio já está a um comando de distância.</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/70">Entre na biblioteca, escolha o comando do seu nicho e gere hoje mesmo.</p>
          <Link href="/assinar" className="mt-8 inline-flex rounded-2xl bg-[#ff7a1a] px-8 py-4 text-base font-extrabold text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110">
            Quero acessar a biblioteca
          </Link>
        </div>
      </section>

      <section id="duvidas" className="mx-auto w-full max-w-4xl px-5 py-16 sm:px-8">
        <h2 className="text-3xl font-black tracking-tight">Perguntas frequentes</h2>
        <div className="mt-8 divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/[0.03] px-6">
          {faqs.map((faq) => (
            <details key={faq.q} className="group py-5">
              <summary className="cursor-pointer list-none font-bold [&::-webkit-details-marker]:hidden">
                {faq.q}<span className="float-right text-[#ff7a1a] transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-7 text-white/70">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-3">
          <div>
            <span className="text-2xl font-black">Nicho<span className="text-[#ff7a1a]">Pro</span></span>
            <p className="mt-3 max-w-xs text-sm leading-6 text-white/60">Prompts profissionais de IA para transformar a foto do seu produto em design nível agência.</p>
          </div>
          <nav className="text-sm">
            <h3 className="font-extrabold">Navegação</h3>
            <ul className="mt-3 space-y-2 text-white/65">
              <li><a href="#exemplos" className="hover:text-white">Exemplos</a></li>
              <li><a href="#como-funciona" className="hover:text-white">Como funciona</a></li>
              <li><a href="#nichos" className="hover:text-white">Nichos</a></li>
              <li><Link href="/entrar" className="hover:text-white">Entrar</Link></li>
            </ul>
          </nav>
          <div className="text-sm">
            <h3 className="font-extrabold">Especialidades</h3>
            <p className="mt-3 leading-7 text-white/65">{niches.map((n) => n.name).join(" · ")}</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-xs text-white/45">NichoPro — Sua foto. Design nível agência.</div>
      </footer>
      <ProvaSocial />
    </main>
  );
}
