import {
  CreatorTier,
  PROGRAM_CONFIG,
  formatBRL,
  getTierBySlug,
} from "@/config/program";

export interface PayoutSimulation {
  tier: CreatorTier;
  videosPerMonth: number;
  unitPayoutCents: number;
  unitPayoutFormatted: string;
  monthlyTotalCents: number;
  monthlyTotalFormatted: string;
  videosToFirstWithdraw: number;
  autoWithdrawEligible: boolean;
  nextTier: CreatorTier | null;
}

export function calculatePayoutSimulation(
  tierSlug: string,
  videosPerMonth: number
): PayoutSimulation {
  const tier = getTierBySlug(tierSlug);
  const clampedVideos = Math.max(1, Math.min(500, Math.round(videosPerMonth)));
  const monthlyTotalCents = tier.payoutCents * clampedVideos;
  const videosToFirstWithdraw = Math.ceil(
    PROGRAM_CONFIG.minAutoWithdrawCents / tier.payoutCents
  );
  const nextTier =
    PROGRAM_CONFIG.tiers.find((item) => item.rankOrder === tier.rankOrder + 1) ??
    null;

  return {
    tier,
    videosPerMonth: clampedVideos,
    unitPayoutCents: tier.payoutCents,
    unitPayoutFormatted: formatBRL(tier.payoutCents),
    monthlyTotalCents,
    monthlyTotalFormatted: formatBRL(monthlyTotalCents),
    videosToFirstWithdraw,
    autoWithdrawEligible:
      monthlyTotalCents >= PROGRAM_CONFIG.minAutoWithdrawCents,
    nextTier,
  };
}
