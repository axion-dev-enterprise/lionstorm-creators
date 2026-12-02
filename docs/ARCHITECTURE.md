# LionStorm Creators — Arquitetura Técnica

Plataforma de divulgação orgânica por clipes curtos (UGC / Video Bounty) para a comunidade **LionStorm** (`leãolion.com.br`).

## 1. Visão Geral dos 4 Pilares

| Pilar | Responsabilidade | Estado Atual (Preview) | Evolução Produção |
| :--- | :--- | :--- | :--- |
| **1. Landing Page & Painel** | Apresentação do programa, regras, biblioteca de animações e calculadora de cargos | Implementado (Next.js 15 App Router) | Login OAuth Discord + Painel autenticado |
| **2. Biblioteca de Animações** | Catálogo oficial de vinhetas/outros para o final dos vídeos (9:16) | Catálogo interativo + preview + pacote de spec | Storage CDN (Cloudflare R2) com MP4/MOV alpha |
| **3. Validação via API** | Receber link do YouTube Shorts, TikTok ou Instagram Reels e validar via API | Parser real + consulta oEmbed ao vivo (YT/TikTok) + checagem de URL | YouTube Data API v3 + TikTok Display API + Instagram Graph API + Worker de fingerprint de frames finais (opcional) |
| **4. Pagamento Automático + Tiers** | Cálculo de remuneração a partir de R$ 0,25 com progressão por cargo/tier | Engine de cálculo + tabela de tiers + simulador | Ledger PostgreSQL + Pix automático via AXION Pay (saque mínimo configurável) |

## 2. Topologia do Sistema (Produção)

```
[Criador / Membro Discord]
        │
        ▼
[Next.js App (Vercel)] ──► [Discord OAuth2 + Bot Role Sync]
        │
        ├──► [Biblioteca de Animações (R2 / CDN)]
        │
        ├──► [POST /api/validate-video] ──► [Fila BullMQ / Redis]
        │                                          │
        │                                          ▼
        │                               [Validation Worker]
        │                                 ├── YouTube Data API v3
        │                                 ├── TikTok API (OAuth Creator)
        │                                 ├── Instagram Graph API
        │                                 └── (Opcional) Outro Frame Hash Check
        │
        └──► [Wallet Ledger (PostgreSQL)] ──► [AXION Pay Pix Payout]
```

## 3. Pontos de Decisão Configuráveis (`src/config/program.ts`)

As 3 decisões pendentes de alinhamento com o cliente já estão modeladas como parâmetros de configuração para permitir virada rápida sem refatoração estrutural:

1. **Unidade de Remuneração (`payoutUnit`)**:
   - `per_approved_video` (padrão inicial: R$ 0,25 por vídeo validado no tier base)
   - `per_1k_views` (CPM: R$ 0,25 a cada 1.000 visualizações válidas)
2. **Origem dos Cargos / Tiers (`tierSource`)**:
   - `discord_roles` (sincronização direta com roles do servidor Discord da LionStorm)
   - `platform_milestones` (subida automática por metas de vídeos aprovados)
3. **Profundidade da Validação (`validationMode`)**:
   - `api_metadata` (validação via API oficial: existência, visibilidade pública, autoria, hashtag/descrição, deduplicação)
   - `api_plus_outro_fingerprint` (adiciona verificação perceptual dos últimos 4–6 segundos do vídeo contra o catálogo oficial de animações)

## 4. Regras Antifraude e Financeiras

- **Deduplicação canônica**: normalização de URL e chave única `(platform, external_video_id)` no banco impede envio duplicado do mesmo vídeo.
- **Acumulação em Carteira (Ledger)**: micro-pagamentos de R$ 0,25 são creditados instantaneamente no ledger interno após validação e liquidados via Pix automático ao atingir o piso operacional (padrão R$ 10,00), evitando erosão por taxa bancária por transação.
- **Janela de Retenção**: revalidação automática (D+3) para detectar vídeos apagados ou privatizados logo após o crédito.
