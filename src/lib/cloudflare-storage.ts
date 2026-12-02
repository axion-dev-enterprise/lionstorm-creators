export interface R2ObjectItem {
  key: string;
  folder: string;
  name: string;
  size: number;
  etag: string;
  uploaded: string;
  contentType: string;
  customMetadata?: Record<string, string>;
  publicUrl: string;
  downloadUrl: string;
}

export interface R2ListResponse {
  bucket: string;
  count: number;
  totalBytes: number;
  truncated: boolean;
  objects: R2ObjectItem[];
}

export interface R2HealthResponse {
  configured: boolean;
  reachable: boolean;
  bucket: string;
  workerUrl: string | null;
  status: string;
}

const DEFAULT_STORAGE_URL =
  "https://lionstorm-creators-storage.reserva-iagobarreto.workers.dev";

export function getStorageConfig() {
  const baseUrl = (
    process.env.CLOUDFLARE_STORAGE_URL || DEFAULT_STORAGE_URL
  ).replace(/\/+$/, "");
  const token = process.env.CLOUDFLARE_STORAGE_TOKEN || "";
  return {
    baseUrl,
    token,
    configured: Boolean(baseUrl && token),
  };
}

export function sanitizeFilename(filename: string): string {
  const normalized = filename
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return normalized || `arquivo-${Date.now()}`;
}

export const ALLOWED_FOLDERS = new Set(["animations", "submissions", "assets"]);

export const ALLOWED_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "image/png",
  "image/webp",
  "image/jpeg",
  "image/svg+xml",
  "application/json",
  "application/pdf",
  "text/plain",
]);

export const MAX_SERVERLESS_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (limite seguro Vercel Function)

export async function checkR2Health(): Promise<R2HealthResponse> {
  const { baseUrl, configured } = getStorageConfig();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(`${baseUrl}/health`, {
      headers: {
        "User-Agent": "LionStorm-Creators/1.0",
      },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      return {
        configured,
        reachable: false,
        bucket: "lionstorm-creators-media",
        workerUrl: baseUrl,
        status: `http_${res.status}`,
      };
    }
    const data = (await res.json()) as { bucket?: string; status?: string };
    return {
      configured,
      reachable: true,
      bucket: data.bucket || "lionstorm-creators-media",
      workerUrl: baseUrl,
      status: data.status || "ok",
    };
  } catch {
    return {
      configured,
      reachable: false,
      bucket: "lionstorm-creators-media",
      workerUrl: baseUrl,
      status: "unreachable",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function listR2Objects(
  prefix?: string
): Promise<R2ListResponse> {
  const { baseUrl, token, configured } = getStorageConfig();
  if (!configured) {
    throw new Error("CLOUDFLARE_STORAGE_TOKEN não configurado no ambiente.");
  }

  const query = new URLSearchParams();
  if (prefix) query.set("prefix", prefix);
  query.set("limit", "100");

  const res = await fetch(`${baseUrl}/api/objects?${query.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": "LionStorm-Creators/1.0",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Falha ao listar objetos no R2 (HTTP ${res.status}).`);
  }

  return (await res.json()) as R2ListResponse;
}

export async function uploadBufferToR2(params: {
  folder: string;
  filename: string;
  contentType: string;
  buffer: ArrayBuffer;
}): Promise<{ ok: boolean; object: R2ObjectItem }> {
  const { baseUrl, token, configured } = getStorageConfig();
  if (!configured) {
    throw new Error("CLOUDFLARE_STORAGE_TOKEN não configurado no ambiente.");
  }

  if (!ALLOWED_FOLDERS.has(params.folder)) {
    throw new Error("Pasta inválida. Use animations, submissions ou assets.");
  }

  const safeName = sanitizeFilename(params.filename);
  const key = `${params.folder}/${safeName}`;

  const res = await fetch(`${baseUrl}/api/objects/${encodeURI(key)}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": params.contentType,
      "X-Original-Filename": safeName,
      "User-Agent": "LionStorm-Creators/1.0",
    },
    body: params.buffer,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Falha ao enviar para o bucket R2 (HTTP ${res.status}): ${errText}`
    );
  }

  return (await res.json()) as { ok: boolean; object: R2ObjectItem };
}

export async function deleteR2Object(key: string): Promise<{ ok: boolean; deletedKey: string }> {
  const { baseUrl, token, configured } = getStorageConfig();
  if (!configured) {
    throw new Error("CLOUDFLARE_STORAGE_TOKEN não configurado no ambiente.");
  }

  const res = await fetch(`${baseUrl}/api/objects/${encodeURI(key)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": "LionStorm-Creators/1.0",
    },
  });

  if (!res.ok) {
    throw new Error(`Falha ao remover objeto do R2 (HTTP ${res.status}).`);
  }

  return (await res.json()) as { ok: boolean; deletedKey: string };
}
