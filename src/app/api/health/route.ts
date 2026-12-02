import { NextResponse } from "next/server";
import { PROGRAM_CONFIG } from "@/config/program";

export async function GET() {
  return NextResponse.json(
    {
      service: "lionstorm-creators",
      status: "ok",
      timestamp: new Date().toISOString(),
      config: {
        payoutUnit: PROGRAM_CONFIG.payoutUnit,
        tierSource: PROGRAM_CONFIG.tierSource,
        validationMode: PROGRAM_CONFIG.validationMode,
        basePayoutCents: PROGRAM_CONFIG.basePayoutCents,
        minAutoWithdrawCents: PROGRAM_CONFIG.minAutoWithdrawCents,
      },
      integrations: {
        youtubeOEmbed: "live",
        tiktokOEmbed: "live",
        instagramGraphApi: process.env.META_APP_ID ? "configured" : "awaiting_credentials",
        discordRoleSync: process.env.DISCORD_BOT_TOKEN ? "configured" : "awaiting_credentials",
        axionPayPix: process.env.AXION_PAY_API_KEY ? "configured" : "awaiting_credentials",
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
