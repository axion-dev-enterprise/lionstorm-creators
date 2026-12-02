"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Coins, Shield, Wallet } from "lucide-react";
import { PROGRAM_CONFIG, formatBRL } from "@/config/program";
import { calculatePayoutSimulation } from "@/lib/payout-engine";

interface TiersCalculatorProps {
  selectedTierSlug: string;
  onSelectTier: (slug: string) => void;
}

export function TiersCalculator({
  selectedTierSlug,
  onSelectTier,
}: TiersCalculatorProps) {
  const [videosPerMonth, setVideosPerMonth] = useState<number>(60);
  const simulation = calculatePayoutSimulation(
    selectedTierSlug,
    videosPerMonth
  );

  return (
    <section id="cargos" className="border-t border-slate-800/80 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-storm-400">
            Pilar 04 • Pagamento Automático & Progressão de Cargos
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Comece em R$ 0,25 e ganhe mais ao subir de cargo
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            Cada vídeo validado pela API credita automaticamente na sua carteira
            conforme o seu cargo na LionStorm. Ao atingir{" "}
            <span className="font-mono text-white">
              {formatBRL(PROGRAM_CONFIG.minAutoWithdrawCents)}
            </span>
            , o repasse Pix é disparado automaticamente sem taxas manuais.
          </p>
        </div>

        {/* Tabela/Cards de Tiers */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PROGRAM_CONFIG.tiers.map((tier) => {
            const active = tier.slug === selectedTierSlug;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onSelectTier(tier.slug)}
                className={`flex flex-col justify-between rounded-xl border p-5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500 ${
                  active
                    ? "border-storm-500 bg-obsidian-850"
                    : "border-slate-800 bg-obsidian-900 hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Tier 0{tier.rankOrder}
                    </span>
                    <span
                      className="rounded px-2 py-0.5 font-mono text-[11px] font-medium text-white"
                      style={{ backgroundColor: `${tier.accentHex}33` }}
                    >
                      {tier.discordRoleLabel}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-white">
                    {tier.name}
                  </h3>

                  <p className="mt-3 font-mono text-2xl font-bold text-white">
                    {formatBRL(tier.payoutCents)}
                  </p>
                  <p className="font-mono text-[11px] text-slate-400">
                    por vídeo validado
                  </p>

                  <p className="mt-3 border-t border-slate-800 pt-3 font-mono text-xs text-slate-300">
                    {tier.minApprovedVideos === 0
                      ? "Entrada imediata"
                      : `${tier.minApprovedVideos}+ vídeos aprovados`}
                  </p>

                  <ul className="mt-3 space-y-2">
                    {tier.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2 text-xs text-slate-300"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-storm-400"
                          aria-hidden="true"
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <span
                  className={`mt-5 inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold ${
                    active
                      ? "bg-storm-600 text-white"
                      : "bg-obsidian-950 text-slate-300"
                  }`}
                >
                  {active ? "Cargo selecionado" : "Simular cargo"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Simulador de Ganhos */}
        <div className="mt-8 grid gap-6 rounded-xl border border-slate-800 bg-obsidian-900 p-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-storm-400" aria-hidden="true" />
              <span className="font-mono text-xs uppercase tracking-wider text-storm-400">
                Simulador de Pagamento Automático
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="videos-range"
                  className="text-sm font-medium text-slate-200"
                >
                  Vídeos validados por mês
                </label>
                <span className="font-mono text-lg font-bold text-white">
                  {videosPerMonth} vídeos
                </span>
              </div>

              <input
                id="videos-range"
                type="range"
                min={5}
                max={300}
                step={5}
                value={videosPerMonth}
                onChange={(e) => setVideosPerMonth(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-storm-500"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500">
                <span>5/mês</span>
                <span>150/mês</span>
                <span>300/mês</span>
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
                Cargo {simulation.tier.name} ({simulation.unitPayoutFormatted})
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-obsidian-950 p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <Wallet className="h-3.5 w-3.5 text-storm-400" aria-hidden="true" />
                Saque Pix
              </div>
              <p className="mt-1.5 font-mono text-xl font-bold text-white">
                {simulation.videosToFirstWithdraw} vídeos
              </p>
              <p className="mt-1 text-xs text-slate-400">
                para liberar {formatBRL(PROGRAM_CONFIG.minAutoWithdrawCents)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-obsidian-950 p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <Shield className="h-3.5 w-3.5 text-storm-400" aria-hidden="true" />
                Próximo cargo
              </div>
              {simulation.nextTier ? (
                <>
                  <p className="mt-1.5 font-display text-lg font-bold text-white">
                    {simulation.nextTier.name}
                  </p>
                  <p className="mt-1 flex items-center gap-1 font-mono text-xs text-emerald-400">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatBRL(simulation.nextTier.payoutCents)} / vídeo
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-1.5 font-display text-lg font-bold text-amber-400">
                    Nível Máximo
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Maior taxa do programa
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
