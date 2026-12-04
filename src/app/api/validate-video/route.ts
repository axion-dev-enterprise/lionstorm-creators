import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { formatBRL, getTierBySlug } from "@/config/program";
import { calculateCpmRewardCents } from "@/lib/payout-engine";
import { validateVideoSubmission } from "@/lib/video-validator";

const ValidateRequestSchema = z.object({
  url: z.string().trim().min(8, "Cole o link completo do vídeo."),
  tierSlug: z.string().trim().optional().default("iniciante"),
  animationSlug: z.string().trim().optional(),
  viewsCount: z.coerce.number().int().min(1000).max(50000000).optional().default(10000),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON inválido." },
      { status: 400 }
    );
  }

  const parsedInput = ValidateRequestSchema.safeParse(body);
  if (!parsedInput.success) {
    return NextResponse.json(
      {
        error:
          parsedInput.error.issues[0]?.message ?? "Dados de validação inválidos.",
      },
      { status: 400 }
    );
  }

  const { url, tierSlug, animationSlug, viewsCount } = parsedInput.data;
  const tier = getTierBySlug(tierSlug);
  const validation = await validateVideoSubmission(url);

  const estimatedRewardCents = validation.valid
    ? calculateCpmRewardCents(tier.slug, viewsCount)
    : 0;

  return NextResponse.json(
    {
      validation,
      reward: {
        tierSlug: tier.slug,
        tierName: tier.name,
        discordRole: tier.discordRoleLabel,
        cpmCents: tier.payoutCents,
        cpmFormatted: formatBRL(tier.payoutCents),
        viewsCount,
        amountCents: estimatedRewardCents,
        amountFormatted: formatBRL(estimatedRewardCents),
        animationSlug: animationSlug ?? null,
        creditPolicy:
          "Cálculo CPM por 1.000 visualizações válidas (TikTok, Instagram Reels e YouTube Shorts). Saque Pix automático a partir de R$ 10,00.",
      },
    },
    { status: validation.valid ? 200 : 422 }
  );
}
