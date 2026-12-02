"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Download,
  Film,
  Layers,
  Play,
  RotateCcw,
} from "lucide-react";
import { END_ANIMATIONS, EndAnimationAsset } from "@/data/animations";

interface AnimationsLibraryProps {
  selectedSlug: string;
  onSelectAnimation: (slug: string) => void;
  onNotify: (message: string) => void;
}

const CATEGORY_LABELS: Record<EndAnimationAsset["category"], string> = {
  outro: "Outro 9:16",
  "cta-discord": "CTA Discord",
  vinheta: "Vinheta Rápida",
  "lower-third": "Overlay Alpha",
};

export function AnimationsLibrary({
  selectedSlug,
  onSelectAnimation,
  onNotify,
}: AnimationsLibraryProps) {
  const [filter, setFilter] = useState<string>("all");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(100);
  const [playKey, setPlayKey] = useState<number>(0);

  const filteredAnimations =
    filter === "all"
      ? END_ANIMATIONS
      : END_ANIMATIONS.filter((item) => item.category === filter);

  const activeAsset =
    END_ANIMATIONS.find((item) => item.slug === selectedSlug) ??
    END_ANIMATIONS[0];

  useEffect(() => {
    if (!isPlaying) return;

    const totalMs = activeAsset.durationSeconds * 1000;
    const started = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - started;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      setProgressPct(pct);

      if (elapsed < totalMs) {
        frameId = requestAnimationFrame(tick);
      } else {
        setIsPlaying(false);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, activeAsset.durationSeconds, playKey]);

  const handlePlayPreview = () => {
    setProgressPct(0);
    setPlayKey((prev) => prev + 1);
    setIsPlaying(true);
  };

  const handleDownloadSpec = (asset: EndAnimationAsset) => {
    const specPayload = {
      brand: "LionStorm Creators",
      assetId: asset.id,
      slug: asset.slug,
      title: asset.title,
      durationSeconds: asset.durationSeconds,
      aspectRatio: asset.aspectRatio,
      resolution: asset.resolution,
      codec: asset.codec,
      ctaCopy: asset.ctaCopy,
      subCopy: asset.subCopy,
      placementRule: asset.placementRule,
      productionCdnNotice:
        "Arquivo de especificação do preview. Em produção, este botão aponta diretamente para o arquivo MP4/MOV hospedado no Cloudflare R2.",
    };

    const blob = new Blob([JSON.stringify(specPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${asset.slug}-spec.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    onNotify(`Especificação de "${asset.title}" baixada.`);
  };

  return (
    <section
      id="animacoes"
      className="border-t border-slate-800/80 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-storm-400">
              Pilar 02 • Biblioteca de Animações Finais
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Animações prontas para o final do vídeo
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Escolha a vinheta oficial da LionStorm compatível com o ritmo do
              seu clipe. Insira nos últimos segundos antes de publicar no
              YouTube Shorts, Instagram Reels ou TikTok.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filtrar animações por categoria"
          >
            {[
              { key: "all", label: "Todas" },
              { key: "outro", label: "Outro 9:16" },
              { key: "cta-discord", label: "CTA Discord" },
              { key: "vinheta", label: "Vinheta" },
              { key: "lower-third", label: "Overlay" },
            ].map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`min-h-[44px] rounded-lg border px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500 ${
                    active
                      ? "border-storm-500 bg-storm-600/20 text-white"
                      : "border-slate-800 bg-obsidian-900 text-slate-300 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Lista de animações */}
          <div className="space-y-4 lg:col-span-7">
            {filteredAnimations.map((asset) => {
              const isSelected = asset.slug === activeAsset.slug;
              return (
                <article
                  key={asset.id}
                  className={`rounded-xl border p-5 transition ${
                    isSelected
                      ? "border-storm-500 bg-obsidian-850"
                      : "border-slate-800 bg-obsidian-900 hover:border-slate-700"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-slate-700 bg-obsidian-950 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-storm-400">
                          {CATEGORY_LABELS[asset.category]}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {asset.durationSeconds}s
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {asset.aspectRatio} • {asset.resolution}
                        </span>
                      </div>
                      <h3 className="mt-2.5 font-display text-lg font-semibold text-white">
                        {asset.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        {asset.recommendedFor}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                    <p className="text-xs text-slate-400">
                      <span className="font-medium text-slate-200">Regra:</span>{" "}
                      {asset.placementRule}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectAnimation(asset.slug);
                          setProgressPct(0);
                          setPlayKey((prev) => prev + 1);
                          setIsPlaying(true);
                        }}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500 ${
                          isSelected
                            ? "border-storm-500 bg-storm-600 text-white"
                            : "border-slate-700 bg-obsidian-950 text-slate-200 hover:border-storm-500 hover:text-white"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Selecionada
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4" aria-hidden="true" />
                            Visualizar
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadSpec(asset)}
                        aria-label={`Baixar especificação de ${asset.title}`}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-obsidian-950 px-3.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        Pacote
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Stage vertical 9:16 */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-xl border border-slate-800 bg-obsidian-900 p-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Film className="h-4 w-4 text-storm-400" aria-hidden="true" />
                  <span className="font-mono text-xs uppercase tracking-wider text-slate-300">
                    Prévia 9:16 — Final do Vídeo
                  </span>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {activeAsset.codec}
                </span>
              </div>

              {/* Mockup vertical 9:16 */}
              <div className="mx-auto mt-5 flex aspect-[9/15] max-w-[290px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-700 bg-obsidian-950 p-5 ls-grid-bg">
                <div className="flex items-center justify-between">
                  <span className="rounded border border-slate-700 bg-obsidian-900/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                    Últimos {activeAsset.durationSeconds}s
                  </span>
                  <span className="font-mono text-[10px] text-storm-400">
                    {activeAsset.resolution}
                  </span>
                </div>

                <div
                  key={`${activeAsset.slug}-${playKey}`}
                  className="animate-outro-reveal my-auto flex flex-col items-start rounded-xl border border-storm-500/50 bg-obsidian-900/95 p-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src="/assets/lionstorm-mark-96.webp"
                      alt="Brasão LionStorm"
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-lg border border-slate-700 object-cover"
                    />
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-storm-400">
                        LIONSTORM
                      </p>
                      <p className="font-display text-sm font-bold leading-tight text-white">
                        {activeAsset.ctaCopy}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {activeAsset.subCopy}
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-storm-600 px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    leãolion.com.br
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>OUTRO TIMELINE</span>
                    <span>
                      {((progressPct / 100) * activeAsset.durationSeconds).toFixed(
                        1
                      )}
                      s / {activeAsset.durationSeconds}.0s
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-storm-500 transition-[width] duration-75"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePlayPreview}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-storm-600 px-4 text-sm font-semibold text-white transition hover:bg-storm-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-400"
                >
                  {isPlaying ? (
                    <>
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Reiniciar prévia
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      Reproduzir prévia ({activeAsset.durationSeconds}s)
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
