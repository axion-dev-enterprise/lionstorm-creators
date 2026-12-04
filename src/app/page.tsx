"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  Film,
  Link2,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { PROGRAM_CONFIG, formatBRL } from "@/config/program";
import { AnimationsLibrary } from "@/components/AnimationsLibrary";
import { VideoValidatorPanel } from "@/components/VideoValidatorPanel";
import { TiersCalculator } from "@/components/TiersCalculator";
import { CloudStoragePanel } from "@/components/CloudStoragePanel";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Baixe a animação oficial",
    description:
      "Escolha uma das vinhetas 9:16 da biblioteca LionStorm e adicione nos últimos 4 a 6 segundos do seu clipe.",
    icon: Film,
  },
  {
    step: "02",
    title: "Publique nas redes",
    description:
      "Poste o vídeo em modo público no YouTube Shorts, Instagram Reels ou TikTok mantendo a animação sem cortes.",
    icon: Link2,
  },
  {
    step: "03",
    title: "Validação via API",
    description:
      "Cole o link na plataforma. O backend valida URL, anti-duplicidade, metadados e elegibilidade pela API.",
    icon: ShieldCheck,
  },
  {
    step: "04",
    title: "Pagamento automático por CPM",
    description:
      "Receba R$ 0,10 (Iniciante), R$ 0,20 (Intermediário) ou R$ 0,50 (Avançado) a cada 1.000 views válidas via Pix automático.",
    icon: Wallet,
  },
];

const ARCHITECTURE_LAYERS = [
  {
    name: "Cloudflare R2 + Edge Storage Worker",
    status: "Ativo em Produção",
    detail:
      "Bucket lionstorm-creators-media com upload real, CDN Edge e streaming HTTP Range sem taxa de egress.",
    live: true,
  },
  {
    name: "YouTube Data API / oEmbed",
    status: "Ativo no Preview",
    detail: "Validação ao vivo de URL, título, canal e disponibilidade pública.",
    live: true,
  },
  {
    name: "TikTok oEmbed + Display API",
    status: "Parcial no Preview",
    detail: "Parser e oEmbed ativos; métricas de views via OAuth em produção.",
    live: true,
  },
  {
    name: "Instagram Graph API + Discord Sync + Pix",
    status: "Pronto para Credenciais",
    detail:
      "Parser Instagram, Prisma schema PostgreSQL, sync de cargos Discord e motor Pix prontos.",
    live: false,
  },
];

export default function HomePage() {
  const [selectedAnimationSlug, setSelectedAnimationSlug] = useState<string>(
    "outro-coroa-classic"
  );
  const [selectedTierSlug, setSelectedTierSlug] = useState<string>("iniciante");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (message: string) => {
    setToastMessage(message);
  };

  return (
    <div className="min-h-[100dvh] bg-obsidian-950 text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-obsidian-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6 lg:px-8">
          <a
            href="#topo"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500"
          >
            <img
              src="/assets/lionstorm-mark-96.webp"
              alt="LionStorm"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg border border-slate-700 object-cover"
            />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Lion<span className="text-storm-500">Storm</span>{" "}
              <span className="font-mono text-xs font-normal uppercase tracking-widest text-slate-400">
                Creators
              </span>
            </span>
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-6 text-sm text-slate-300 md:flex"
          >
            <a href="#como-funciona" className="hover:text-white">
              Como funciona
            </a>
            <a href="#animacoes" className="hover:text-white">
              Animações
            </a>
            <a href="#nuvem" className="hover:text-white">
              Nuvem R2
            </a>
            <a href="#validador" className="hover:text-white">
              Validar Link
            </a>
            <a href="#cargos" className="hover:text-white">
              Cargos & Ganhos
            </a>
            <a href="#arquitetura" className="hover:text-white">
              Arquitetura
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={PROGRAM_CONFIG.discordConnectUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:text-white sm:inline-flex"
            >
              Conectar Discord
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="#validador"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-storm-600 px-4 text-xs font-semibold text-white transition hover:bg-storm-500"
            >
              Testar API
            </a>
          </div>
        </div>
      </header>

      <main id="topo">
        {/* Hero Editorial Assimétrico */}
        <section className="relative border-b border-slate-800/80 ls-grid-bg">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-md border border-storm-500/40 bg-obsidian-900 px-3 py-1 font-mono text-xs uppercase tracking-widest text-storm-400">
                <span className="h-2 w-2 rounded-full bg-storm-500" />
                Programa Oficial de Clipes • LionStorm
              </div>

              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Poste clipes. Valide pela API. Receba no automático.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Adicione a animação oficial da LionStorm no final dos seus
                vídeos no <strong className="text-white">TikTok</strong>,{" "}
                <strong className="text-white">Instagram Reels</strong> ou
                YouTube Shorts. Ganhe por 1.000 visualizações (CPM) começando em{" "}
                <strong className="font-mono text-white">
                  {formatBRL(PROGRAM_CONFIG.basePayoutCents)}
                </strong>{" "}
                no Iniciante até{" "}
                <strong className="font-mono text-white">
                  {formatBRL(50)}
                </strong>{" "}
                no Avançado.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#validador"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-storm-600 px-6 text-sm font-semibold text-white transition hover:bg-storm-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-400"
                >
                  Enviar link para validação
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#animacoes"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-slate-700 bg-obsidian-900 px-6 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500"
                >
                  Ver lista de animações
                </a>
              </div>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-800 pt-6">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Iniciante (CPM)
                  </dt>
                  <dd className="mt-1 font-mono text-xl font-bold text-white">
                    {formatBRL(10)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Avançado (CPM)
                  </dt>
                  <dd className="mt-1 font-mono text-xl font-bold text-storm-400">
                    {formatBRL(50)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Redes aceitas
                  </dt>
                  <dd className="mt-1 font-mono text-xl font-bold text-white">
                    TT • Reels • YT
                  </dd>
                </div>
              </dl>
            </div>

            {/* Painel lateral factual de arquitetura */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-800 bg-obsidian-900 p-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Cpu className="h-4 w-4 text-storm-400" aria-hidden="true" />
                    <span className="font-mono text-xs uppercase tracking-wider text-slate-200">
                      Esteira Automatizada
                    </span>
                  </div>
                  <span className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                    PREVIEW ONLINE
                  </span>
                </div>

                <ol className="mt-5 space-y-3.5">
                  {[
                    {
                      code: "STEP 1",
                      title: "Biblioteca de Animações",
                      desc: "4 vinhetas 9:16 com prévia interativa",
                    },
                    {
                      code: "STEP 2",
                      title: "Submissão de Link",
                      desc: "YouTube Shorts, Instagram Reels e TikTok",
                    },
                    {
                      code: "STEP 3",
                      title: "Validação via API",
                      desc: "Parser canônico + anti-duplicidade + oEmbed",
                    },
                    {
                      code: "STEP 4",
                      title: "Pagamento por CPM",
                      desc: "R$ 0,10 / R$ 0,20 / R$ 0,50 por 1.000 views • Pix automático",
                    },
                  ].map((item) => (
                    <li
                      key={item.code}
                      className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-obsidian-950 p-3.5"
                    >
                      <span className="rounded bg-storm-600/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-storm-400">
                        {item.code}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Como Funciona */}
        <section id="como-funciona" className="py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-widest text-storm-400">
                Pilar 01 • Fluxo Operacional
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Quatro etapas do clipe ao Pix na conta
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className="rounded-xl border border-slate-800 bg-obsidian-900 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-storm-400">
                        {item.step}
                      </span>
                      <Icon
                        className="h-5 w-5 text-slate-400"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pilar 2: Biblioteca de Animações */}
        <AnimationsLibrary
          selectedSlug={selectedAnimationSlug}
          onSelectAnimation={setSelectedAnimationSlug}
          onNotify={triggerToast}
        />

        {/* Nuvem & Bucket Cloudflare R2 */}
        <CloudStoragePanel onNotify={triggerToast} />

        {/* Pilar 3: Validador de Link via API */}
        <VideoValidatorPanel
          selectedAnimationSlug={selectedAnimationSlug}
          selectedTierSlug={selectedTierSlug}
          onSelectTier={setSelectedTierSlug}
          onNotify={triggerToast}
        />

        {/* Pilar 4: Tiers & Pagamento Automático */}
        <TiersCalculator
          selectedTierSlug={selectedTierSlug}
          onSelectTier={setSelectedTierSlug}
        />

        {/* Arquitetura & Prontidão de Integrações */}
        <section
          id="arquitetura"
          className="border-t border-slate-800/80 bg-obsidian-900/40 py-20"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-widest text-storm-400">
                  Arquitetura & Integrações
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white">
                  Base técnica pronta para escalar em produção
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  As regras de negócio variáveis (pagamento por vídeo vs. CPM,
                  origem dos cargos no Discord vs. plataforma e checagem visual
                  da vinheta) estão isoladas em{" "}
                  <code className="rounded bg-obsidian-950 px-1.5 py-0.5 font-mono text-xs text-storm-400">
                    src/config/program.ts
                  </code>{" "}
                  e modeladas no schema PostgreSQL.
                </p>
              </div>
              <a
                href="/api/health"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-obsidian-950 px-4 font-mono text-xs text-slate-200 transition hover:border-storm-500 hover:text-white"
              >
                <Database className="h-4 w-4 text-storm-400" aria-hidden="true" />
                GET /api/health
              </a>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {ARCHITECTURE_LAYERS.map((layer) => (
                <div
                  key={layer.name}
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-obsidian-900 p-5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          layer.live ? "text-emerald-400" : "text-storm-400"
                        }`}
                        aria-hidden="true"
                      />
                      <h3 className="font-display text-base font-semibold text-white">
                        {layer.name}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">
                      {layer.detail}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-2.5 py-1 font-mono text-[11px] ${
                      layer.live
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-slate-700 bg-obsidian-950 text-slate-300"
                    }`}
                  >
                    {layer.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-obsidian-950 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/assets/lionstorm-mark-96.webp"
              alt="LionStorm"
              width={32}
              height={32}
              className="h-8 w-8 rounded-md border border-slate-800 object-cover"
            />
            <div>
              <p className="font-display text-sm font-semibold text-white">
                LionStorm Creators
              </p>
              <p className="text-xs text-slate-400">
                Programa de divulgação da comunidade competitiva LionStorm
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
            <a
              href={PROGRAM_CONFIG.communityUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              Site Oficial (leãolion.com.br)
            </a>
            <a
              href={PROGRAM_CONFIG.discordConnectUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              Conectar Discord
            </a>
            <a
              href="/api/program"
              target="_blank"
              rel="noreferrer"
              className="font-mono hover:text-white"
            >
              /api/program
            </a>
          </div>
        </div>
      </footer>

      {/* Toast customizado (Zero alert/confirm) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-3 rounded-xl border border-storm-500/50 bg-obsidian-900/95 px-4 py-3 text-sm text-white shadow-xl backdrop-blur-md"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-storm-400"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Fechar notificação"
            className="ml-2 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
