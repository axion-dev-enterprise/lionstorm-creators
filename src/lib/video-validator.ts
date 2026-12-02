import { SupportedPlatform } from "@/config/program";

export interface ParsedVideoUrl {
  platform: SupportedPlatform;
  externalVideoId: string;
  canonicalUrl: string;
  originalUrl: string;
  formatHint: "short" | "reel" | "video" | "unknown";
}

export interface ValidationCheckItem {
  key: string;
  label: string;
  status: "passed" | "warning" | "failed" | "pending_production_key";
  detail: string;
}

export interface VideoMetadata {
  title: string | null;
  authorName: string | null;
  authorUrl: string | null;
  thumbnailUrl: string | null;
  providerName: string;
}

export interface VideoValidationResult {
  valid: boolean;
  status: "APPROVED_PREVIEW" | "NEEDS_API_KEY" | "REJECTED";
  parsed: ParsedVideoUrl | null;
  metadata: VideoMetadata | null;
  checks: ValidationCheckItem[];
  validatedAt: string;
  latencyMs: number;
}

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

const TIKTOK_HOSTS = new Set([
  "tiktok.com",
  "www.tiktok.com",
  "m.tiktok.com",
  "vm.tiktok.com",
  "vt.tiktok.com",
]);

const INSTAGRAM_HOSTS = new Set([
  "instagram.com",
  "www.instagram.com",
  "m.instagram.com",
]);

export function parseVideoUrl(rawUrl: string): ParsedVideoUrl | null {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return null;
  }

  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split("/").filter(Boolean);

  // YouTube (Shorts, watch, youtu.be)
  if (YOUTUBE_HOSTS.has(host)) {
    let videoId: string | null = null;
    let formatHint: ParsedVideoUrl["formatHint"] = "video";

    if (host === "youtu.be" && segments[0]) {
      videoId = segments[0];
    } else if (segments[0] === "shorts" && segments[1]) {
      videoId = segments[1];
      formatHint = "short";
    } else if (segments[0] === "watch") {
      videoId = url.searchParams.get("v");
    } else if (segments[0] === "embed" && segments[1]) {
      videoId = segments[1];
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return null;
    }

    return {
      platform: "youtube",
      externalVideoId: videoId,
      canonicalUrl:
        formatHint === "short"
          ? `https://www.youtube.com/shorts/${videoId}`
          : `https://www.youtube.com/watch?v=${videoId}`,
      originalUrl: rawUrl.trim(),
      formatHint,
    };
  }

  // TikTok (@user/video/ID or short links vm.tiktok.com/CODE)
  if (TIKTOK_HOSTS.has(host)) {
    const videoIndex = segments.indexOf("video");
    let videoId: string | null = null;

    if (videoIndex !== -1 && segments[videoIndex + 1]) {
      videoId = segments[videoIndex + 1];
    } else if ((host === "vm.tiktok.com" || host === "vt.tiktok.com") && segments[0]) {
      videoId = segments[0];
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{5,32}$/.test(videoId)) {
      return null;
    }

    return {
      platform: "tiktok",
      externalVideoId: videoId,
      canonicalUrl: rawUrl.trim().split("?")[0],
      originalUrl: rawUrl.trim(),
      formatHint: "short",
    };
  }

  // Instagram (/reel/CODE, /reels/CODE, /p/CODE)
  if (INSTAGRAM_HOSTS.has(host)) {
    const first = segments[0];
    const code = segments[1];
    if (
      (first === "reel" || first === "reels" || first === "p") &&
      code &&
      /^[a-zA-Z0-9_-]{5,32}$/.test(code)
    ) {
      return {
        platform: "instagram",
        externalVideoId: code,
        canonicalUrl: `https://www.instagram.com/reel/${code}/`,
        originalUrl: rawUrl.trim(),
        formatHint: "reel",
      };
    }
  }

  return null;
}

async function fetchJsonWithTimeout(
  endpoint: string,
  timeoutMs = 4500
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": "LionStorm-Creators-Validator/1.0",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      return { ok: false, status: response.status, data: null };
    }

    const data = (await response.json()) as Record<string, unknown>;
    return { ok: true, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
}

export async function validateVideoSubmission(
  rawUrl: string
): Promise<VideoValidationResult> {
  const startedAt = Date.now();
  const parsed = parseVideoUrl(rawUrl);

  if (!parsed) {
    return {
      valid: false,
      status: "REJECTED",
      parsed: null,
      metadata: null,
      checks: [
        {
          key: "url_format",
          label: "Formato da URL suportada",
          status: "failed",
          detail:
            "Informe um link válido de YouTube Shorts/Watch, TikTok ou Instagram Reels.",
        },
      ],
      validatedAt: new Date().toISOString(),
      latencyMs: Date.now() - startedAt,
    };
  }

  const checks: ValidationCheckItem[] = [
    {
      key: "url_format",
      label: "Plataforma e ID externo extraídos",
      status: "passed",
      detail: `${parsed.platform.toUpperCase()} • ID ${parsed.externalVideoId}`,
    },
    {
      key: "dedup_key",
      label: "Chave canônica anti-duplicidade",
      status: "passed",
      detail: `Chave única: ${parsed.platform}:${parsed.externalVideoId}`,
    },
  ];

  let metadata: VideoMetadata | null = null;
  let remoteVerified = false;

  if (parsed.platform === "youtube") {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      parsed.canonicalUrl
    )}&format=json`;
    const res = await fetchJsonWithTimeout(oembedUrl);

    if (res.ok && res.data) {
      remoteVerified = true;
      metadata = {
        title: typeof res.data.title === "string" ? res.data.title : null,
        authorName:
          typeof res.data.author_name === "string" ? res.data.author_name : null,
        authorUrl:
          typeof res.data.author_url === "string" ? res.data.author_url : null,
        thumbnailUrl:
          typeof res.data.thumbnail_url === "string"
            ? res.data.thumbnail_url
            : null,
        providerName: "YouTube",
      };
      checks.push({
        key: "public_api_probe",
        label: "Consulta ao vivo YouTube API (oEmbed)",
        status: "passed",
        detail: `Vídeo público encontrado • Canal: ${metadata.authorName ?? "N/A"}`,
      });
    } else {
      checks.push({
        key: "public_api_probe",
        label: "Consulta ao vivo YouTube API (oEmbed)",
        status: "failed",
        detail:
          res.status === 404 || res.status === 401
            ? "Vídeo não encontrado ou configurado como privado."
            : "Não foi possível confirmar o vídeo no YouTube no momento.",
      });
    }
  } else if (parsed.platform === "tiktok") {
    const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(
      parsed.canonicalUrl
    )}`;
    const res = await fetchJsonWithTimeout(oembedUrl);

    if (res.ok && res.data) {
      remoteVerified = true;
      metadata = {
        title: typeof res.data.title === "string" ? res.data.title : null,
        authorName:
          typeof res.data.author_name === "string" ? res.data.author_name : null,
        authorUrl:
          typeof res.data.author_url === "string" ? res.data.author_url : null,
        thumbnailUrl:
          typeof res.data.thumbnail_url === "string"
            ? res.data.thumbnail_url
            : null,
        providerName: "TikTok",
      };
      checks.push({
        key: "public_api_probe",
        label: "Consulta ao vivo TikTok API (oEmbed)",
        status: "passed",
        detail: `Vídeo público encontrado • Perfil: ${metadata.authorName ?? "N/A"}`,
      });
    } else {
      checks.push({
        key: "public_api_probe",
        label: "Consulta ao vivo TikTok API (oEmbed)",
        status: "warning",
        detail:
          "URL válida no TikTok. Para leitura completa de métricas/views, conectar TikTok Display API (OAuth).",
      });
    }
  } else if (parsed.platform === "instagram") {
    metadata = {
      title: `Instagram Reel (${parsed.externalVideoId})`,
      authorName: null,
      authorUrl: null,
      thumbnailUrl: null,
      providerName: "Instagram",
    };
    checks.push({
      key: "public_api_probe",
      label: "Instagram Graph API (Meta OAuth)",
      status: "pending_production_key",
      detail:
        "URL de Reel validada. A Meta exige token Graph API / OAuth do criador para ler status e views em produção.",
    });
  }

  checks.push({
    key: "outro_verification",
    label: "Regra de animação final & métricas",
    status: "pending_production_key",
    detail:
      "Worker de produção validará views/hashtags e (se habilitado) assinatura visual da animação LionStorm nos últimos 5s.",
  });

  const hasHardFailure = checks.some((check) => check.status === "failed");
  const status: VideoValidationResult["status"] = hasHardFailure
    ? "REJECTED"
    : remoteVerified
      ? "APPROVED_PREVIEW"
      : "NEEDS_API_KEY";

  return {
    valid: !hasHardFailure,
    status,
    parsed,
    metadata,
    checks,
    validatedAt: new Date().toISOString(),
    latencyMs: Date.now() - startedAt,
  };
}
