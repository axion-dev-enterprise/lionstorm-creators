export type SupportedPlatform = "tiktok" | "instagram" | "youtube";

export interface CreatorTier {
  id: string;
  slug: string;
  name: string;
  rankOrder: number;
  discordRoleLabel: string;
  payoutCents: number; // Valor em centavos por 1.000 visualizações (CPM)
  minMonthlyViews: number;
  accentHex: string;
  perks: string[];
}

export interface ProgramConfig {
  brandName: string;
  communityUrl: string;
  discordConnectUrl: string;
  currency: "BRL";
  basePayoutCents: number;
  minAutoWithdrawCents: number;
  payoutUnit: "per_1k_views" | "per_approved_video";
  tierSource: "discord_roles" | "platform_milestones";
  validationMode: "api_metadata" | "api_plus_outro_fingerprint";
  supportedPlatforms: SupportedPlatform[];
  tiers: CreatorTier[];
}

export const PROGRAM_CONFIG: ProgramConfig = {
  brandName: "LionStorm Creators",
  communityUrl: "https://www.xn--leolion-ywa.com.br/",
  discordConnectUrl: "https://xn--leolion-ywa.com.br/conectar-discord/",
  currency: "BRL",
  basePayoutCents: 10, // R$ 0,10 por 1.000 views (CPM Iniciante)
  minAutoWithdrawCents: 1000, // R$ 10,00 saque automático via Pix
  payoutUnit: "per_1k_views",
  tierSource: "discord_roles",
  validationMode: "api_metadata",
  supportedPlatforms: ["tiktok", "instagram", "youtube"],
  tiers: [
    {
      id: "tier-1",
      slug: "iniciante",
      name: "Iniciante",
      rankOrder: 1,
      discordRoleLabel: "@Iniciante",
      payoutCents: 10, // R$ 0,10 CPM
      minMonthlyViews: 0,
      accentHex: "#64748B",
      perks: [
        "R$ 0,10 a cada 1.000 visualizações (CPM)",
        "Válido para TikTok, Instagram Reels e Shorts",
        "Acesso às animações oficiais 9:16 no Cloudflare R2",
      ],
    },
    {
      id: "tier-2",
      slug: "intermediario",
      name: "Intermediário",
      rankOrder: 2,
      discordRoleLabel: "@Intermediário",
      payoutCents: 20, // R$ 0,20 CPM
      minMonthlyViews: 50000,
      accentHex: "#3B82F6",
      perks: [
        "R$ 0,20 a cada 1.000 visualizações (2x base)",
        "Prioridade na fila de validação via API",
        "Saque Pix automático ao atingir R$ 10,00",
      ],
    },
    {
      id: "tier-3",
      slug: "avancado",
      name: "Avançado",
      rankOrder: 3,
      discordRoleLabel: "@Avançado",
      payoutCents: 50, // R$ 0,50 CPM
      minMonthlyViews: 200000,
      accentHex: "#F59E0B",
      perks: [
        "R$ 0,50 a cada 1.000 visualizações (5x base)",
        "Animações exclusivas de temporada",
        "Liquidação Pix prioritária e cargo destaque no Discord",
      ],
    },
  ],
};

export function formatBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatNumberBR(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value);
}

export function getTierBySlug(slug: string): CreatorTier {
  return (
    PROGRAM_CONFIG.tiers.find((tier) => tier.slug === slug) ??
    PROGRAM_CONFIG.tiers[0]
  );
}
