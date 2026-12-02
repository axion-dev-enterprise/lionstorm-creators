# LionStorm Creators

Plataforma de divulgação orgânica por clipes curtos (YouTube Shorts, Instagram Reels e TikTok) da comunidade **LionStorm** (`leãolion.com.br`).

## Módulos Implementados
- **Landing Page oficial do programa** na identidade visual LionStorm (dark obsidian + azul elétrico `#3B82F6`).
- **Biblioteca de Animações Finais (Outros)** com preview vertical 9:16, especificações técnicas e download de guia/template.
- **Validador de Link via API (`POST /api/validate-video`)** com normalização de URL, extração de ID externo e consulta real de metadados públicos (YouTube / TikTok oEmbed + verificação Instagram).
- **Motor de Tiers / Cargos e Simulador de Pagamento Automático** começando em R$ 0,25 base com escalonamento por cargo.
- **Arquitetura & Schema Prisma** completos em `docs/ARCHITECTURE.md` e `prisma/schema.prisma`.

## Desenvolvimento Local
```bash
npm install
npm run dev
```
Acesse `http://localhost:3040`.
