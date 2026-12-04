import {
  CreatorTier,
  PROGRAM_CONFIG,
  formatBRL,
  getTierBySlug,
} from "@/config/program";

export interface PayoutSimulation {
  tier: CreatorTier;
  monthlyViews: number;
  cpmCents: number;
  cpmFormatted: string;
  monthlyTotalCents: number;
  monthlyTotalFormatted: string;
  viewsToFirstWithdraw: number;
  autoWithdrawEligible: boolean;
  nextTier: CreatorTier | null;
}

export function calculateCpmRewardCents(
  tierSlug: string,
  viewsCount: number
): number {
  const tier = getTierBySlug(tierSlug);
  const safeViews = Math.max(0, Math.floor(viewsCount));
  return Math.floor((safeViews / 1000) * tier.payoutCents);
}

export function calculatePayoutSimulation(
  tierSlug: string,
  monthlyViews: number
): PayoutSimulation {
  const tier = getTierBySlug(tierSlug);
  const clampedViews = Math.max(1000, Math.min(5000000, Math.round(monthlyViews)));
  const monthlyTotalCents = calculateCpmRewardCents(tier.slug, clampedViews);
  const viewsToFirstWithdraw = Math.ceil(
    (PROGRAM_CONFIG.minAutoWithdrawCents / tier.payoutCents) * 1000
  );
  const nextTier =
    PROGRAM_CONFIG.tiers.find((item) => item.rankOrder === tier.rankOrder + 1) ??
    null;

  return {
    tier,
    monthlyViews: clampedViews,
    cpmCents: tier.payoutCents,
    cpmFormatted: formatBRL(tier.payoutCents),
    monthlyTotalCents,
    monthlyTotalFormatted: formatBRL(monthlyTotalCents),
    viewsToFirstWithdraw,
    autoWithdrawEligible:
      monthlyTotalCents >= PROGRAM_CONFIG.minAutoWithdrawCents,
    nextTier,
  };
}
