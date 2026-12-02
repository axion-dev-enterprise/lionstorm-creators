import { NextRequest, NextResponse } from "next/server";
import {
  ALLOWED_FOLDERS,
  ALLOWED_MIME_TYPES,
  MAX_SERVERLESS_UPLOAD_BYTES,
  uploadBufferToR2,
} from "@/lib/cloudflare-storage";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "animations").trim();

    if (!ALLOWED_FOLDERS.has(folderRaw)) {
      return NextResponse.json(
        { error: "Pasta inválida. Escolha animations, submissions ou assets." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Selecione um arquivo para envio ao bucket Cloudflare R2." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "O arquivo enviado está vazio." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SERVERLESS_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            "Arquivo acima de 4 MB no proxy preview. Para vídeos grandes (MP4/MOV até 500 MB), use upload direto via URL assinada R2.",
        },
        { status: 413 }
      );
    }

    const contentType = file.type || "application/octet-stream";
    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      return NextResponse.json(
        {
          error: `Tipo de arquivo não permitido (${contentType}). Use MP4, WebM, MOV, PNG, WebP, JPG, SVG, JSON ou PDF.`,
        },
        { status: 415 }
      );
    }

    const buffer = await file.arrayBuffer();
    const stored = await uploadBufferToR2({
      folder: folderRaw,
      filename: file.name,
      contentType,
      buffer,
    });

    return NextResponse.json(stored, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Falha ao enviar arquivo para o Cloudflare R2.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
