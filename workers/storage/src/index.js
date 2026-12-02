const ALLOWED_PREFIXES = ["animations/", "submissions/", "assets/"];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Original-Filename",
};

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function sanitizeKey(rawKey) {
  const decoded = decodeURIComponent(rawKey).replace(/^\/+/, "");
  if (!decoded || decoded.includes("..") || decoded.includes("\\")) {
    return null;
  }
  const hasAllowedPrefix = ALLOWED_PREFIXES.some((prefix) =>
    decoded.startsWith(prefix)
  );
  if (!hasAllowedPrefix) {
    return null;
  }
  return decoded;
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isAuthorized(request, env) {
  const expected = env.STORAGE_API_KEY;
  if (!expected) return false;
  const header = request.headers.get("Authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  return timingSafeEqual(match[1].trim(), expected);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const { pathname } = url;

    // 1. Health check
    if (pathname === "/health" && request.method === "GET") {
      return jsonResponse({
        service: "lionstorm-creators-storage",
        status: "ok",
        provider: "cloudflare-r2",
        bucket: env.BUCKET_NAME || "lionstorm-creators-media",
        environment: env.ENVIRONMENT || "production",
        timestamp: new Date().toISOString(),
      });
    }

    // 2. Public CDN file delivery with HTTP Range support (for video streaming)
    if (pathname.startsWith("/files/") && (request.method === "GET" || request.method === "HEAD")) {
      const key = sanitizeKey(pathname.slice("/files/".length));
      if (!key) {
        return jsonResponse({ error: "Chave de objeto inválida." }, 400);
      }

      const rangeHeader = request.headers.get("Range");
      const object = await env.MEDIA_BUCKET.get(
        key,
        rangeHeader ? { range: request.headers } : undefined
      );

      if (!object) {
        return jsonResponse({ error: "Arquivo não encontrado no bucket R2." }, 404);
      }

      const headers = new Headers(CORS_HEADERS);
      object.writeHttpMetadata(headers);
      headers.set("etag", object.httpEtag);
      headers.set("Accept-Ranges", "bytes");
      headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400");

      if (url.searchParams.get("download") === "1") {
        const filename = key.split("/").pop() || "lionstorm-file";
        headers.set(
          "Content-Disposition",
          `attachment; filename="${filename.replace(/"/g, "")}"`
        );
      }

      if (request.method === "HEAD") {
        return new Response(null, { status: 200, headers });
      }

      if (rangeHeader && object.range) {
        const offset = object.range.offset ?? 0;
        const length = object.range.length ?? object.size - offset;
        const end = offset + length - 1;
        headers.set("Content-Range", `bytes ${offset}-${end}/${object.size}`);
        headers.set("Content-Length", String(length));
        return new Response(object.body, { status: 206, headers });
      }

      return new Response(object.body, { status: 200, headers });
    }

    // 3. Authenticated R2 Management API
    if (pathname.startsWith("/api/objects")) {
      if (!isAuthorized(request, env)) {
        return jsonResponse({ error: "Não autorizado." }, 401);
      }

      // List objects: GET /api/objects?prefix=animations/&limit=50
      if (pathname === "/api/objects" && request.method === "GET") {
        const prefix = url.searchParams.get("prefix") || "";
        const limitRaw = Number(url.searchParams.get("limit") || "100");
        const limit = Math.max(1, Math.min(200, Number.isFinite(limitRaw) ? limitRaw : 100));

        const listed = await env.MEDIA_BUCKET.list({
          prefix: prefix || undefined,
          limit,
          include: ["httpMetadata", "customMetadata"],
        });

        const objects = listed.objects.map((obj) => ({
          key: obj.key,
          folder: obj.key.includes("/") ? obj.key.split("/")[0] : "root",
          name: obj.key.split("/").pop() || obj.key,
          size: obj.size,
          etag: obj.etag,
          uploaded: obj.uploaded.toISOString(),
          contentType: obj.httpMetadata?.contentType || "application/octet-stream",
          customMetadata: obj.customMetadata || {},
          publicUrl: `${url.origin}/files/${encodeURI(obj.key)}`,
          downloadUrl: `${url.origin}/files/${encodeURI(obj.key)}?download=1`,
        }));

        const totalBytes = objects.reduce((acc, item) => acc + item.size, 0);

        return jsonResponse({
          bucket: env.BUCKET_NAME || "lionstorm-creators-media",
          count: objects.length,
          totalBytes,
          truncated: listed.truncated,
          objects,
        });
      }

      // Upload object: PUT /api/objects/<key>
      if (pathname.startsWith("/api/objects/") && request.method === "PUT") {
        const key = sanitizeKey(pathname.slice("/api/objects/".length));
        if (!key) {
          return jsonResponse(
            {
              error:
                "Prefixo inválido. Use animations/, submissions/ ou assets/.",
            },
            400
          );
        }

        const contentType =
          request.headers.get("Content-Type") || "application/octet-stream";
        const originalName =
          request.headers.get("X-Original-Filename") || key.split("/").pop() || key;

        const stored = await env.MEDIA_BUCKET.put(key, request.body, {
          httpMetadata: { contentType },
          customMetadata: {
            originalName,
            uploadedAt: new Date().toISOString(),
          },
        });

        return jsonResponse(
          {
            ok: true,
            object: {
              key: stored.key,
              size: stored.size,
              etag: stored.etag,
              uploaded: stored.uploaded.toISOString(),
              contentType,
              publicUrl: `${url.origin}/files/${encodeURI(stored.key)}`,
              downloadUrl: `${url.origin}/files/${encodeURI(stored.key)}?download=1`,
            },
          },
          201
        );
      }

      // Delete object: DELETE /api/objects/<key>
      if (pathname.startsWith("/api/objects/") && request.method === "DELETE") {
        const key = sanitizeKey(pathname.slice("/api/objects/".length));
        if (!key) {
          return jsonResponse({ error: "Chave de objeto inválida." }, 400);
        }

        await env.MEDIA_BUCKET.delete(key);
        return jsonResponse({ ok: true, deletedKey: key });
      }
    }

    return jsonResponse({ error: "Rota não encontrada." }, 404);
  },
};
