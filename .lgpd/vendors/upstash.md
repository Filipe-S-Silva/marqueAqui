# Ficha de fornecedor — Redis de rate limit (Upstash ou outro)

Data: 2026-11-29

- **Uso no código:** opcional. Só é usado se `REDIS_URL` estiver definida na Vercel (`createRateStore`); sem ela, o limite fica na memória da função.
- **Papel:** operador.
- **Tier:** **Médio** — chaves com IP em claro e e-mail só como hash SHA-256 (`forgotAccount`); expiram em até 1 hora (`PEXPIRE`).
- **Ação:** verificar se `REDIS_URL` existe em produção. Se não existir, **remover este fornecedor da Política**. Se existir, registrar provedor, região e DPA aqui e tratar a transferência como os demais.
