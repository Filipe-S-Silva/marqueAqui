# Fornecedores (L5) — Arts. 39 e 42

Data: 2026-11-29 · Inventário por dependências, URLs no código, CSP e variáveis de ambiente. Contratos ficam **fora do repositório**.

| Fornecedor | Papel | Tier | Local | Instrumento | Status | Ficha |
|---|---|---|---|---|---|---|
| Neon | operador | Crítico | EUA (`us-east-2`) | DPA público (cláusulas europeias) | ⚠️ Art. 33 pendente | [neon.md](neon.md) |
| Vercel | operador | Alto | EUA | DPA padrão | ⚠️ Art. 33 pendente | [vercel.md](vercel.md) |
| Netlify | operador | Alto | CDN global / EUA | DPA público (UE/Reino Unido) | ⚠️ Art. 33 pendente | [netlify.md](netlify.md) |
| Redis (Upstash?) | operador | Médio | a confirmar | a confirmar | ❓ só se `REDIS_URL` estiver em uso | [upstash.md](upstash.md) |
| WhatsApp (`wa.me`) | controlador independente | Baixo | — | não se aplica (o visitante inicia o contato) | ✅ | — |

**Sem acesso a dados (bibliotecas locais):** Fastify, Drizzle, postgres.js, argon2, zod, React, Radix, `@fontsource-variable/*` (arquivos servidos pelo próprio site).
**Removido em 2026-11-29:** Google Fonts. **Ainda não integrado:** provedor de e-mail (SMTP); ao escolher, fazer ficha e incluir na Política.

Resumo: 4 operadores (1 crítico, 2 altos, 1 médio), 1 controlador independente. Nenhum tem mecanismo do Art. 33 confirmado para os EUA → ver `../transfers/README.md`.
