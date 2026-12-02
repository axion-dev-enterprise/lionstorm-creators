export interface EndAnimationAsset {
  id: string;
  slug: string;
  title: string;
  category: "outro" | "cta-discord" | "vinheta" | "lower-third";
  durationSeconds: number;
  aspectRatio: "9:16" | "16:9";
  resolution: string;
  codec: string;
  recommendedFor: string;
  ctaCopy: string;
  subCopy: string;
  placementRule: string;
  accentColor: string;
}

export const END_ANIMATIONS: EndAnimationAsset[] = [
  {
    id: "anim-01",
    slug: "outro-coroa-classic",
    title: "Outro Coroa LionStorm — Clássico",
    category: "outro",
    durationSeconds: 5,
    aspectRatio: "9:16",
    resolution: "1080x1920 @ 60fps",
    codec: "MP4 (H.264) + MOV Alpha",
    recommendedFor: "Shorts, Reels e TikTok de jogadas rápidas",
    ctaCopy: "ENTRE PARA A LIONSTORM",
    subCopy: "Squads competitivos e scrims 24/7 no Discord",
    placementRule: "Inserir nos últimos 5s do vídeo sem cortes",
    accentColor: "#3B82F6",
  },
  {
    id: "anim-02",
    slug: "cta-discord-squad",
    title: "CTA Pare de Jogar Sozinho — Discord",
    category: "cta-discord",
    durationSeconds: 6,
    aspectRatio: "9:16",
    resolution: "1080x1920 @ 60fps",
    codec: "MP4 (H.264) + Chroma Verde",
    recommendedFor: "Clipes de clutch, ranked e highlight de time",
    ctaCopy: "PARE DE JOGAR SOZINHO",
    subCopy: "Link na bio • Comunidade competitiva por elo",
    placementRule: "Inserir nos últimos 6s com áudio original da vinheta",
    accentColor: "#2563EB",
  },
  {
    id: "anim-03",
    slug: "vinheta-subida-elo",
    title: "Vinheta Subida de Elo — Impacto",
    category: "vinheta",
    durationSeconds: 4,
    aspectRatio: "9:16",
    resolution: "1080x1920 @ 60fps",
    codec: "MP4 (H.264)",
    recommendedFor: "Edits curtos (15s–30s) de alto ritmo",
    ctaCopy: "SUBA DE ELO DE VERDADE",
    subCopy: "leãolion.com.br • 500 vagas",
    placementRule: "Inserir nos últimos 4s sem sobreposição de texto",
    accentColor: "#0EA5E9",
  },
  {
    id: "anim-04",
    slug: "lower-third-scrim",
    title: "Overlay Final Scrim & Treinos",
    category: "lower-third",
    durationSeconds: 5,
    aspectRatio: "9:16",
    resolution: "1080x1920 @ 60fps",
    codec: "MOV ProRes 4444 (Transparente)",
    recommendedFor: "VODs comentados e treinos ao vivo",
    ctaCopy: "TREINE COM QUEM JOGA PARA VENCER",
    subCopy: "Comunidade LionStorm • Planos a partir de R$ 9,90",
    placementRule: "Sobrepor nos últimos 5s no terço inferior",
    accentColor: "#60A5FA",
  },
];
