"use client";

import { FormEvent, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  PROGRAM_CONFIG,
  formatBRL,
  formatNumberBR,
} from "@/config/program";
import { END_ANIMATIONS } from "@/data/animations";
import type { VideoValidationResult } from "@/lib/video-validator";

interface ValidateApiResponse {
  validation: VideoValidationResult;
  reward: {
    tierSlug: string;
    tierName: string;
    discordRole: string;
    cpmCents: number;
    cpmFormatted: string;
    viewsCount: number;
    amountCents: number;
    amountFormatted: string;
    animationSlug: string | null;
    creditPolicy: string;
  };
}

interface VideoValidatorPanelProps {
  selectedAnimationSlug: string;
  selectedTierSlug: string;
  onSelectTier: (slug: string) => void;
  onNotify: (message: string) => void;
}

const SAMPLE_URLS = [
  {
    label: "TikTok (formato)",
    url: "https://www.tiktok.com/@lionstorm/video/7429184729184729184",
  },
  {
    label: "Instagram Reels",
    url: "https://www.instagram.com/reel/C8x9LionStorm/",
  },
  {
    label: "YouTube (ao vivo)",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
];

export function VideoValidatorPanel({
  selectedAnimationSlug,
  selectedTierSlug,
  onSelectTier,
  onNotify,
}: VideoValidatorPanelProps) {
  const [urlInput, setUrlInput] = useState<string>("");
  const [viewsInput, setViewsInput] = useState<number>(25000);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ValidateApiResponse | null>(null);

  const selectedAnimation =
    END_ANIMATIONS.find((item) => item.slug === selectedAnimationSlug) ??
    END_ANIMATIONS[0];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!urlInput.trim()) {
      setErrorMessage(
        "Cole o link de um vídeo do TikTok, Instagram Reels ou YouTube."
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/validate-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: urlInput.trim(),
          tierSlug: selectedTierSlug,
          animationSlug: selectedAnimation.slug,
          viewsCount: viewsInput,
        }),
      });

      const payload = (await response.json()) as
        | ValidateApiResponse
        | { error?: string };

      if (!response.ok && !("validation" in payload)) {
        setErrorMessage(
          payload.error ?? "Falha ao consultar o endpoint de validação."
        );
        setResult(null);
        return;
      }

      if ("validation" in payload) {
        setResult(payload);
        if (payload.validation.valid) {
          onNotify(
            `Validação concluída (${payload.validation.parsed?.platform.toUpperCase()}) • Crédito CPM: ${payload.reward.amountFormatted}.`
          );
        }
      }
    } catch {
      setErrorMessage(
        "Erro de conexão com /api/validate-video. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="validador"
      className="border-t border-slate-800/80 bg-obsidian-900/40 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-storm-400">
            Pilar 03 • Envio de Link & Validação via API
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Valide seu TikTok, Reels ou Shorts ao vivo
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            Cole um link de TikTok, Instagram Reels ou YouTube. O endpoint{" "}
            <code className="rounded bg-obsidian-950 px-1.5 py-0.5 font-mono text-xs text-storm-400">
              POST /api/validate-video
            </code>{" "}
            extrai o ID canônico, gera a chave anti-duplicidade, consulta
            metadados públicos e calcula o pagamento pelo CPM do seu cargo.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Formulário */}
          <div className="rounded-xl border border-slate-800 bg-obsidian-900 p-6 lg:col-span-6">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="video-url-input"
                  className="block text-sm font-medium text-slate-200"
                >
                  Link do vídeo publicado (TikTok, Instagram Reels ou YouTube)
                </label>
                <div className="relative mt-2">
                  <Link2
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="video-url-input"
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://www.tiktok.com/@.../video/... ou instagram.com/reel/..."
                    className="min-h-[46px] w-full rounded-lg border border-slate-700 bg-obsidian-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-storm-500 focus:outline-none focus:ring-2 focus:ring-storm-500/30"
                  />
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Exemplos:
                  </span>
                  {SAMPLE_URLS.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => {
                        setUrlInput(sample.url);
                        setErrorMessage(null);
                      }}
                      className="rounded-md border border-slate-800 bg-obsidian-950 px-2.5 py-1 text-xs text-slate-300 transition hover:border-storm-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="tier-select"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Nível / Cargo (CPM)
                  </label>
                  <select
                    id="tier-select"
                    value={selectedTierSlug}
                    onChange={(e) => onSelectTier(e.target.value)}
                    className="mt-2 min-h-[46px] w-full rounded-lg border border-slate-700 bg-obsidian-950 px-3 text-sm text-white focus:border-storm-500 focus:outline-none focus:ring-2 focus:ring-storm-500/30"
                  >
                    {PROGRAM_CONFIG.tiers.map((tier) => (
                      <option key={tier.id} value={tier.slug}>
                        {tier.name} ({formatBRL(tier.payoutCents)} / 1k views)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="views-preview-input"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Views p/ simular CPM
                  </label>
                  <input
                    id="views-preview-input"
                    type="number"
                    min={1000}
                    max={50000000}
                    step={1000}
                    value={viewsInput}
                    onChange={(e) =>
                      setViewsInput(Math.max(1000, Number(e.target.value) || 1000))
                    }
                    className="mt-2 min-h-[46px] w-full rounded-lg border border-slate-700 bg-obsidian-950 px-3 font-mono text-sm text-white focus:border-storm-500 focus:outline-none focus:ring-2 focus:ring-storm-500/30"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="animation-readonly"
                  className="block text-sm font-medium text-slate-200"
                >
                  Animação final vinculada
                </label>
                <input
                  id="animation-readonly"
                  type="text"
                  readOnly
                  value={selectedAnimation.title}
                  className="mt-2 min-h-[46px] w-full rounded-lg border border-slate-800 bg-obsidian-950/70 px-3 text-sm text-slate-300"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-950/30 p-3.5 text-sm text-red-200"
                >
                  <XCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-storm-600 px-5 text-sm font-semibold text-white transition hover:bg-storm-500 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-400"
              >
                {loading ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Validando via API...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Validar link e calcular CPM
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Resultado da API */}
          <div className="rounded-xl border border-slate-800 bg-obsidian-900 p-6 lg:col-span-6">
            {loading ? (
              <div className="space-y-4" aria-busy="true">
                <div className="h-6 w-48 animate-pulse rounded bg-slate-800" />
                <div className="h-20 w-full animate-pulse rounded-lg bg-slate-800/70" />
                <div className="space-y-2.5">
                  <div className="h-12 w-full animate-pulse rounded-lg bg-slate-800/60" />
                  <div className="h-12 w-full animate-pulse rounded-lg bg-slate-800/60" />
                  <div className="h-12 w-full animate-pulse rounded-lg bg-slate-800/60" />
                </div>
              </div>
            ) : !result ? (
              <div className="flex h-full min-h-[300px] flex-col items-start justify-center rounded-lg border border-dashed border-slate-800 bg-obsidian-950/60 p-6">
                <ShieldCheck
                  className="h-7 w-7 text-storm-400"
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  Aguardando envio de link
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Use um dos links de exemplo ao lado ou cole um vídeo real do
                  TikTok, Reels ou YouTube para inspecionar o retorno da API e o
                  cálculo do CPM ({formatBRL(PROGRAM_CONFIG.basePayoutCents)} a{" "}
                  {formatBRL(50)} por 1.000 views).
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Resultado da Validação • {result.validation.latencyMs}ms
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-white">
                      {result.validation.status === "APPROVED_PREVIEW"
                        ? "Link validado ao vivo"
                        : result.validation.status === "NEEDS_API_KEY"
                          ? "URL válida • Aguardando chave de produção"
                          : "Link rejeitado"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-storm-500/40 bg-storm-600/15 px-3.5 py-2 text-right">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-storm-400">
                      {result.reward.tierName} •{" "}
                      {formatNumberBR(result.reward.viewsCount)} views
                    </p>
                    <p className="font-mono text-lg font-bold text-white">
                      {result.reward.amountFormatted}
                    </p>
                    <p className="font-mono text-[10px] text-slate-300">
                      CPM {result.reward.cpmFormatted}/1k
                    </p>
                  </div>
                </div>

                {result.validation.metadata && (
                  <div className="flex items-start gap-3.5 rounded-lg border border-slate-800 bg-obsidian-950 p-3.5">
                    {result.validation.metadata.thumbnailUrl && (
                      <img
                        src={result.validation.metadata.thumbnailUrl}
                        alt={
                          result.validation.metadata.title ??
                          "Thumbnail do vídeo"
                        }
                        className="h-14 w-24 shrink-0 rounded object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {result.validation.metadata.title ?? "Vídeo identificado"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {result.validation.metadata.providerName}
                        {result.validation.metadata.authorName
                          ? ` • ${result.validation.metadata.authorName}`
                          : ""}
                      </p>
                      {result.validation.parsed && (
                        <a
                          href={result.validation.parsed.canonicalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-storm-400 hover:underline"
                        >
                          {result.validation.parsed.canonicalUrl}
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <ul className="space-y-2.5">
                  {result.validation.checks.map((check) => (
                    <li
                      key={check.key}
                      className="flex items-start gap-3 rounded-lg border border-slate-800/90 bg-obsidian-950/70 p-3"
                    >
                      {check.status === "passed" && (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                      )}
                      {check.status === "warning" && (
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                          aria-hidden="true"
                        />
                      )}
                      {check.status === "pending_production_key" && (
                        <Clock
                          className="mt-0.5 h-4 w-4 shrink-0 text-storm-400"
                          aria-hidden="true"
                        />
                      )}
                      {check.status === "failed" && (
                        <XCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <p className="text-sm font-medium text-slate-100">
                          {check.label}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {check.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
