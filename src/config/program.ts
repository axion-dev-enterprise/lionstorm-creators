export type SupportedPlatform = "youtube" | "tiktok" | "instagram";

export interface CreatorTier {
  id: string;
  slug: string;
  name: string;
  rankOrder: number;
  discordRoleLabel: string;
  payoutCents: number;
  minApprovedVideos: number;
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
  payoutUnit: "per_approved_video" | "per_1k_views";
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
  basePayoutCents: 25, // R$ 0,25 base
  minAutoWithdrawCents: 1000, // R$ 10,00 saque automático via Pix
  payoutUnit: "per_approved_video",
  tierSource: "discord_roles",
  validationMode: "api_metadata",
  supportedPlatforms: ["youtube", "tiktok", "instagram"],
  tiers: [
    {
      id: "tier-1",
      slug: "recruta",
      name: "Recruta",
      rankOrder: 1,
      discordRoleLabel: "@Recruta",
      payoutCents: 25,
      minApprovedVideos: 0,
      accentHex: "#64748B",
      perks: [
        "R$ 0,25 por vídeo validado",
        "Acesso às animações oficiais 9:16",
        "Crédito instantâneo na carteira após API",
      ],
    },
    {
      id: "tier-2",
      slug: "estrategista",
      name: "Estrategista",
      rankOrder: 2,
      discordRoleLabel: "@Estrategista",
      payoutCents: 40,
      minApprovedVideos: 25,
      accentHex: "#3B82F6",
      perks: [
        "R$ 0,40 por vídeo validado (+60%)",
        "Prioridade na fila de validação",
        "Saque Pix automático diário",
      ],
    },
    {
      id: "tier-3",
      slug: "capitao",
      name: "Capitão",
      rankOrder: 3,
      discordRoleLabel: "@Capitão",
      payoutCents: 65,
      minApprovedVideos: 75,
      accentHex: "#2563EB",
      perks: [
        "R$ 0,65 por vídeo validado (+160%)",
        "Animações exclusivas de temporada",
        "Bônus por metas semanais de clipes",
      ],
    },
    {
      id: "tier-4",
      slug: "comandante",
      name: "Comandante",
      rankOrder: 4,
      discordRoleLabel: "@Comandante",
      payoutCents: 100,
      minApprovedVideos: 180,
      accentHex: "#0EA5E9",
      perks: [
        "R$ 1,00 por vídeo validado (4x base)",
        "Liquidação Pix sem janela de carência",
        "Cargo destacado no Discord LionStorm",
      ],
    },
    {
      id: "tier-5",
      slug: "lenda",
      name: "Lenda LionStorm",
      rankOrder: 5,
      discordRoleLabel: "@Lenda",
      payoutCents: 150,
      minApprovedVideos: 400,
      accentHex: "#F59E0B",
      perks: [
        "R$ 1,50 por vídeo validado (6x base)",
        "Campanhas fechadas com bônus por viral",
        "Canal direto com liderança da comunidade",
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

export function getTierBySlug(slug: string): CreatorTier {
  return (
    PROGRAM_CONFIG.tiers.find((tier) => tier.slug === slug) ??
    PROGRAM_CONFIG.tiers[0]
  );
}
