import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { formatBRL, getTierBySlug } from "@/config/program";
import { validateVideoSubmission } from "@/lib/video-validator";

const ValidateRequestSchema = z.object({
  url: z.string().trim().min(8, "Cole o link completo do vídeo."),
  tierSlug: z.string().trim().optional().default("recruta"),
  animationSlug: z.string().trim().optional(),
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

  const { url, tierSlug, animationSlug } = parsedInput.data;
  const tier = getTierBySlug(tierSlug);
  const validation = await validateVideoSubmission(url);

  const estimatedRewardCents = validation.valid ? tier.payoutCents : 0;

  return NextResponse.json(
    {
      validation,
      reward: {
        tierSlug: tier.slug,
        tierName: tier.name,
        discordRole: tier.discordRoleLabel,
        amountCents: estimatedRewardCents,
        amountFormatted: formatBRL(estimatedRewardCents),
        animationSlug: animationSlug ?? null,
        creditPolicy:
          "Crédito automático na carteira após aprovação; saque Pix automático a partir de R$ 10,00.",
      },
    },
    { status: validation.valid ? 200 : 422 }
  );
}
