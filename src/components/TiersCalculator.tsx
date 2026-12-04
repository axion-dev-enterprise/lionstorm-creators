"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Coins, Shield, Wallet } from "lucide-react";
import {
  PROGRAM_CONFIG,
  formatBRL,
  formatNumberBR,
} from "@/config/program";
import { calculatePayoutSimulation } from "@/lib/payout-engine";

interface TiersCalculatorProps {
  selectedTierSlug: string;
  onSelectTier: (slug: string) => void;
}

export function TiersCalculator({
  selectedTierSlug,
  onSelectTier,
}: TiersCalculatorProps) {
  const [monthlyViews, setMonthlyViews] = useState<number>(100000);
  const simulation = calculatePayoutSimulation(selectedTierSlug, monthlyViews);

  return (
    <section id="cargos" className="border-t border-slate-800/80 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-storm-400">
            Pilar 04 • Pagamento por CPM & Progressão de Cargos
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            CPM de R$ 0,10 a R$ 0,50 a cada 1.000 views
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            Ganhe por visualização válida em{" "}
            <strong className="text-white">TikTok</strong>,{" "}
            <strong className="text-white">Instagram Reels</strong> e{" "}
            <strong className="text-white">YouTube Shorts</strong>. Conforme
            você sobe de cargo na LionStorm, seu CPM multiplica automaticamente.
          </p>
        </div>

        {/* 3 Cards de Tiers CPM */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PROGRAM_CONFIG.tiers.map((tier) => {
            const active = tier.slug === selectedTierSlug;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onSelectTier(tier.slug)}
                className={`flex flex-col justify-between rounded-xl border p-6 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500 ${
                  active
                    ? "border-storm-500 bg-obsidian-850"
                    : "border-slate-800 bg-obsidian-900 hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Nível 0{tier.rankOrder}
                    </span>
                    <span
                      className="rounded px-2.5 py-0.5 font-mono text-[11px] font-medium text-white"
                      style={{ backgroundColor: `${tier.accentHex}33` }}
                    >
                      {tier.discordRoleLabel}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold text-white">
                    {tier.name}
                  </h3>

                  <div className="mt-3 flex items-baseline gap-2">
                    <p className="font-mono text-3xl font-bold text-white">
                      {formatBRL(tier.payoutCents)}
                    </p>
                    <span className="font-mono text-xs text-storm-400">
                      / 1.000 views
                    </span>
                  </div>

                  <p className="mt-4 border-t border-slate-800 pt-3 font-mono text-xs text-slate-300">
                    {tier.minMonthlyViews === 0
                      ? "Entrada imediata • Sem mínimo inicial"
                      : `A partir de ${formatNumberBR(tier.minMonthlyViews)} views/mês`}
                  </p>

                  <ul className="mt-4 space-y-2.5">
                    {tier.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2 text-sm text-slate-300"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-storm-400"
                          aria-hidden="true"
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <span
                  className={`mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg px-4 text-xs font-semibold ${
                    active
                      ? "bg-storm-600 text-white"
                      : "bg-obsidian-950 text-slate-300"
                  }`}
                >
                  {active ? "Nível selecionado" : "Simular este CPM"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Simulador de Ganhos CPM */}
        <div className="mt-8 grid gap-6 rounded-xl border border-slate-800 bg-obsidian-900 p-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-storm-400" aria-hidden="true" />
              <span className="font-mono text-xs uppercase tracking-wider text-storm-400">
                Simulador de Pagamento Automático (CPM)
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="views-range"
                  className="text-sm font-medium text-slate-200"
                >
                  Visualizações válidas no mês (TikTok + Reels)
                </label>
                <span className="font-mono text-lg font-bold text-white">
                  {formatNumberBR(monthlyViews)} views
                </span>
              </div>

              <input
                id="views-range"
                type="range"
                min={10000}
                max={1000000}
                step={10000}
                value={monthlyViews}
                onChange={(e) => setMonthlyViews(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-storm-500"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500">
                <span>10 mil</span>
                <span>500 mil</span>
                <span>1 milhão</span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6">
            <div className="rounded-lg border border-slate-800 bg-obsidian-950 p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Estimativa mensal
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-white">
                {simulation.monthlyTotalFormatted}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {simulation.tier.name} ({simulation.cpmFormatted}/1k)
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-obsidian-950 p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <Wallet className="h-3.5 w-3.5 text-storm-400" aria-hidden="true" />
                Piso Pix
              </div>
              <p className="mt-1.5 font-mono text-xl font-bold text-white">
                {formatNumberBR(simulation.viewsToFirstWithdraw)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                views p/ liberar {formatBRL(PROGRAM_CONFIG.minAutoWithdrawCents)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-obsidian-950 p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <Shield className="h-3.5 w-3.5 text-storm-400" aria-hidden="true" />
                Próximo nível
              </div>
              {simulation.nextTier ? (
                <>
                  <p className="mt-1.5 font-display text-lg font-bold text-white">
                    {simulation.nextTier.name}
                  </p>
                  <p className="mt-1 flex items-center gap-1 font-mono text-xs text-emerald-400">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatBRL(simulation.nextTier.payoutCents)} / 1k views
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-1.5 font-display text-lg font-bold text-amber-400">
                    CPM Máximo
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Maior faixa do programa
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
