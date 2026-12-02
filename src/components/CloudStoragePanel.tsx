"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  Cloud,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Film,
  FolderOpen,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import type { R2ListResponse, R2ObjectItem } from "@/lib/cloudflare-storage";

interface CloudStoragePanelProps {
  onNotify: (message: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileIcon(contentType: string) {
  if (contentType.startsWith("video/")) return Film;
  if (contentType.startsWith("image/")) return ImageIcon;
  if (contentType.includes("json")) return FileCode2;
  return FileText;
}

export function CloudStoragePanel({ onNotify }: CloudStoragePanelProps) {
  const [data, setData] = useState<R2ListResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [folderFilter, setFolderFilter] = useState<string>("all");

  // Upload state
  const [uploadFolder, setUploadFolder] = useState<string>("animations");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Inline delete confirmation state (zero native confirm)
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const fetchObjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/storage/objects", { cache: "no-store" });
      const payload = (await res.json()) as R2ListResponse | { error?: string };
      if (!res.ok || !("objects" in payload)) {
        setError(
          "error" in payload && payload.error
            ? payload.error
            : "Não foi possível carregar os objetos do bucket Cloudflare R2."
        );
        setData(null);
        return;
      }
      setData(payload);
    } catch {
      setError("Erro de rede ao consultar /api/storage/objects.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchObjects();
  }, [fetchObjects]);

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUploadError(null);

    if (!selectedFile) {
      setUploadError("Selecione um arquivo antes de enviar para a nuvem.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("folder", uploadFolder);

      const res = await fetch("/api/storage/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        object?: R2ObjectItem;
        error?: string;
      };

      if (!res.ok || !payload.ok) {
        setUploadError(
          payload.error || "Falha ao enviar arquivo para o bucket R2."
        );
        return;
      }

      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onNotify(`Arquivo enviado ao Cloudflare R2: ${payload.object?.key}`);
      await fetchObjects();
    } catch {
      setUploadError("Erro de conexão durante o upload para o bucket R2.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (key: string) => {
    setDeletingKey(key);
    try {
      const res = await fetch(
        `/api/storage/objects?key=${encodeURIComponent(key)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        onNotify("Não foi possível excluir o arquivo no bucket R2.");
        return;
      }
      setConfirmDeleteKey(null);
      onNotify(`Objeto removido do R2: ${key}`);
      await fetchObjects();
    } catch {
      onNotify("Erro de conexão ao remover objeto do R2.");
    } finally {
      setDeletingKey(null);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      onNotify("Link CDN Cloudflare copiado para a área de transferência.");
    } catch {
      onNotify("Não foi possível copiar o link automaticamente.");
    }
  };

  const filteredObjects =
    data?.objects.filter((item) =>
      folderFilter === "all" ? true : item.folder === folderFilter
    ) ?? [];

  return (
    <section
      id="nuvem"
      className="border-t border-slate-800/80 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-storm-400">
              Infraestrutura Cloud • Cloudflare R2 + Edge Worker
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Nuvem & Bucket de Mídia (Zero Egress)
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Bucket oficial{" "}
              <code className="rounded bg-obsidian-900 px-1.5 py-0.5 font-mono text-xs text-storm-400">
                lionstorm-creators-media
              </code>{" "}
              conectado ao Cloudflare Edge Worker com streaming HTTP Range para
              animações finais, assets da marca e envios dos criadores — sem
              tarifa de tráfego de saída.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-obsidian-900 px-3.5 py-2 font-mono text-xs text-slate-300">
              <HardDrive className="h-4 w-4 text-storm-400" aria-hidden="true" />
              <span>
                {data
                  ? `${data.count} arquivos • ${formatBytes(data.totalBytes)}`
                  : "Conectando R2..."}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void fetchObjects()}
              disabled={loading}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-obsidian-900 px-3.5 text-xs font-medium text-slate-200 transition hover:border-storm-500 hover:text-white disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Atualizar
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Painel de Upload */}
          <div className="rounded-xl border border-slate-800 bg-obsidian-900 p-6 lg:col-span-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
              <Cloud className="h-4 w-4 text-storm-400" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-white">
                Enviar arquivo para o R2
              </h3>
            </div>

            <form onSubmit={handleUpload} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="r2-folder-select"
                  className="block text-sm font-medium text-slate-200"
                >
                  Pasta de destino no bucket
                </label>
                <select
                  id="r2-folder-select"
                  value={uploadFolder}
                  onChange={(e) => setUploadFolder(e.target.value)}
                  className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-700 bg-obsidian-950 px-3 text-sm text-white focus:border-storm-500 focus:outline-none focus:ring-2 focus:ring-storm-500/30"
                >
                  <option value="animations">
                    animations/ (Vinhetas e Outros 9:16)
                  </option>
                  <option value="submissions">
                    submissions/ (Clipes e Evidências)
                  </option>
                  <option value="assets">assets/ (Logos e Kits LionStorm)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="r2-file-input"
                  className="block text-sm font-medium text-slate-200"
                >
                  Arquivo (MP4, WebM, MOV, PNG, WebP, JPG, JSON)
                </label>
                <input
                  ref={fileInputRef}
                  id="r2-file-input"
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,image/png,image/webp,image/jpeg,image/svg+xml,application/json,application/pdf"
                  onChange={(e) => {
                    setSelectedFile(e.target.files?.[0] ?? null);
                    setUploadError(null);
                  }}
                  className="mt-2 block w-full cursor-pointer rounded-lg border border-slate-700 bg-obsidian-950 p-2.5 text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-storm-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-storm-500"
                />
                <p className="mt-1.5 font-mono text-[11px] text-slate-400">
                  Até 4 MB no proxy preview • Streaming direto via Edge CDN.
                </p>
              </div>

              {uploadError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200"
                >
                  <XCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                    aria-hidden="true"
                  />
                  <span>{uploadError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-storm-600 px-4 text-sm font-semibold text-white transition hover:bg-storm-500 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-400"
              >
                {uploading ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Enviando ao R2...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    Enviar para nuvem Cloudflare
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Explorador do Bucket */}
          <div className="rounded-xl border border-slate-800 bg-obsidian-900 p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <FolderOpen
                  className="h-4 w-4 text-storm-400"
                  aria-hidden="true"
                />
                <h3 className="font-display text-base font-semibold text-white">
                  Arquivos no Bucket R2
                </h3>
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filtrar pasta do bucket"
              >
                {["all", "animations", "assets", "submissions"].map((tab) => {
                  const active = folderFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFolderFilter(tab)}
                      className={`min-h-[36px] rounded-md border px-3 font-mono text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500 ${
                        active
                          ? "border-storm-500 bg-storm-600/20 text-white"
                          : "border-slate-800 bg-obsidian-950 text-slate-400 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      {tab === "all" ? "Todos" : `${tab}/`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              {loading ? (
                <div className="space-y-3" aria-busy="true">
                  <div className="h-14 w-full animate-pulse rounded-lg bg-slate-800/60" />
                  <div className="h-14 w-full animate-pulse rounded-lg bg-slate-800/60" />
                  <div className="h-14 w-full animate-pulse rounded-lg bg-slate-800/60" />
                </div>
              ) : error ? (
                <div className="rounded-lg border border-red-500/40 bg-red-950/20 p-5 text-sm text-red-200">
                  <p className="font-semibold">Erro ao conectar ao bucket R2</p>
                  <p className="mt-1 text-xs text-red-300">{error}</p>
                  <button
                    type="button"
                    onClick={() => void fetchObjects()}
                    className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-red-400/40 px-3 text-xs font-medium text-white hover:bg-red-900/30"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : filteredObjects.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-800 bg-obsidian-950/60 p-8 text-left">
                  <p className="font-display text-sm font-semibold text-white">
                    Nenhum arquivo nesta pasta
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Envie uma animação, imagem ou clipe pelo formulário ao lado
                    para gravar imediatamente no bucket Cloudflare R2.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-800/80">
                  {filteredObjects.map((item) => {
                    const Icon = getFileIcon(item.contentType);
                    const isConfirming = confirmDeleteKey === item.key;
                    const isDeleting = deletingKey === item.key;

                    return (
                      <li
                        key={item.key}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-obsidian-950 text-storm-400">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-mono text-xs font-semibold text-white">
                              {item.name}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400">
                              <span className="rounded bg-obsidian-950 px-1.5 py-0.5 text-storm-400">
                                {item.folder}/
                              </span>
                              <span>{formatBytes(item.size)}</span>
                              <span>{item.contentType}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleCopyUrl(item.publicUrl)}
                            aria-label={`Copiar URL CDN de ${item.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-800 bg-obsidian-950 text-slate-300 transition hover:border-storm-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-storm-500"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <a
                            href={item.publicUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Abrir ${item.name} no CDN Cloudflare`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-800 bg-obsidian-950 text-slate-300 transition hover:border-storm-500 hover:text-white"
                          >
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                          <a
                            href={item.downloadUrl}
                            aria-label={`Baixar ${item.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-800 bg-obsidian-950 text-slate-300 transition hover:border-storm-500 hover:text-white"
                          >
                            <Download
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>

                          {isConfirming ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => void handleDelete(item.key)}
                                className="inline-flex h-9 items-center rounded-md bg-red-600 px-2.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
                              >
                                {isDeleting ? "..." : "Confirmar"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="inline-flex h-9 items-center rounded-md border border-slate-700 px-2 text-xs text-slate-300 hover:text-white"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(item.key)}
                              aria-label={`Excluir ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-800 bg-obsidian-950 text-slate-400 transition hover:border-red-500/60 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
