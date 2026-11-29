# Transferência internacional (L5c) — Arts. 33–36

Data: 2026-11-29 · Res. CD/ANPD nº 19/2024 (cláusulas-padrão, Anexo II); Res. CD/ANPD nº 32/2026 (adequação UE/EEE).

## Fluxos
| Fluxo | Destino | Adequação? | Mecanismo hoje |
|---|---|---|---|
| Banco (Neon) | EUA | não | **nenhum confirmado** (DPA com cláusulas europeias, sem as da ANPD) |
| API e logs (Vercel) | EUA | não | **nenhum confirmado** |
| Fronts, proxy e logs (Netlify) | EUA / CDN global | não | **nenhum confirmado** (DPA cobre UE/Reino Unido) |
| Rate limit (Redis) | a confirmar | — | só se `REDIS_URL` estiver em uso |

Cláusulas europeias e o Data Privacy Framework **não** valem automaticamente para a LGPD: a ANPD ainda não reconheceu cláusulas estrangeiras como equivalentes. O prazo para incorporar as cláusulas da ANPD aos contratos terminou em agosto de 2025.

**Conclusão:** ⚠️ **bloqueio para operar com dados pessoais reais** até escolher e formalizar um caminho abaixo. Em pré-lançamento, sem usuários reais, ainda não há transferência de dados de titulares.

## Caminhos (decisão do controlador com advogado/a)
1. **Cláusulas-padrão da ANPD com cada fornecedor (Art. 33, II, b).** Texto do Anexo II da Res. 19/2024, sem alteração, preenchendo só partes, descrição da transferência e medidas de segurança. Pedir a Neon, Vercel e Netlify (modelo abaixo). Mantém a infraestrutura atual. Risco: fornecedores grandes podem não assinar para conta pequena.
2. **Mover para a UE (Art. 33, I + Res. 32/2026).** Banco no Neon `eu-central-1` (Frankfurt) e funções da Vercel em `fra1`. A transferência Brasil → UE fica coberta pela decisão de adequação; o envio posterior da UE para os EUA (suporte, subprocessadores) fica coberto pelos mecanismos europeus que esses fornecedores já têm. Custo: novo projeto no Neon + migração; latência maior para usuários no Brasil. Netlify continua precisando do caminho 1 (ou trocar o proxy por chamada direta à API e aceitar só os logs de IP com cláusulas).
3. **Mover para o Brasil.** Neon `aws-sa-east-1` (confirmar disponibilidade) e Vercel `gru1`. Reduz bastante, mas **não elimina** a transferência: suporte e subprocessadores dos fornecedores estão no exterior. Ainda precisa do caminho 1 para o que sobrar.
4. **Art. 33, IX (execução de contrato a pedido do titular):** hipótese restritiva; só com parecer jurídico. Não recomendada como base principal.

Em qualquer caminho, a Política precisa dizer país de destino, finalidade e mecanismo (Res. 19/2024, Art. 16). Hoje ela nomeia fornecedores e EUA; o mecanismo está como placeholder.

## Modelo de pedido aos fornecedores
> Assunto: LGPD — Standard Contractual Clauses (ANPD Resolution 19/2024, Annex II)
>
> We are a Brazilian controller using [service] as a processor for personal data of Brazilian data subjects, stored in [region]. Brazilian law (LGPD Art. 33, II, b and ANPD Resolution CD/ANPD 19/2024) requires the ANPD Standard Contractual Clauses (Annex II), adopted without modification, for transfers to the United States. Please confirm whether [vendor] (a) already incorporates these clauses into its DPA, or (b) can sign them as an addendum to the DPA we accepted on [date]. Account: [e-mail da conta].

## Fontes consultadas (2026-11-29)
- [DPA da Neon](https://neon.com/pdf/DPA.pdf) · [DPA da Netlify](https://www.netlify.com/pdf/netlify-dpa.pdf)
- [Res. CD/ANPD nº 19/2024 (tradução Mattos Filho)](https://www.mattosfilho.com.br/wp-content/uploads/2024/08/anpd-resolution-idt-english.pdf) · [Inside Privacy sobre a Res. 19/2024](https://www.insideprivacy.com/data-transfers/brazil-issues-new-regulation-on-international-data-transfers/)
- [Guia sobre as cláusulas-padrão (lgpdbrazil.com)](https://lgpdbrazil.com/blog/lgpd-standard-contractual-clauses/)
