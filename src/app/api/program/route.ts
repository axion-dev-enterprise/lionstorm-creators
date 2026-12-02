import { NextResponse } from "next/server";
import { PROGRAM_CONFIG } from "@/config/program";
import { END_ANIMATIONS } from "@/data/animations";

export async function GET() {
  return NextResponse.json(
    {
      program: PROGRAM_CONFIG,
      animations: END_ANIMATIONS,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
