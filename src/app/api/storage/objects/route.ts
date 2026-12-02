import { NextRequest, NextResponse } from "next/server";
import { deleteR2Object, listR2Objects } from "@/lib/cloudflare-storage";

export async function GET(request: NextRequest) {
  try {
    const prefix = request.nextUrl.searchParams.get("prefix") || undefined;
    const data = await listR2Objects(prefix);
    return NextResponse.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erro ao consultar o bucket Cloudflare R2.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key")?.trim();
  if (!key) {
    return NextResponse.json(
      { error: "Informe o parâmetro key do objeto." },
      { status: 400 }
    );
  }

  try {
    const result = await deleteR2Object(key);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erro ao remover objeto no Cloudflare R2.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
