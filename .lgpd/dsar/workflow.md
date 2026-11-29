# Atendimento aos titulares (DSAR) — L9

Data: 2026-11-29 · LGPD Arts. 18–19; Res. CD/ANPD nº 2/2022 (prazos de ATPP).

## Prazos (ATPP)
- Confirmação simplificada de tratamento / acesso: até **15 dias**.
- Declaração completa: até **30 dias** (a política promete 15; cumprir os 15).
- Contar a partir do recebimento no canal ou no Suporte. Registrar cada pedido abaixo.

## Autoatendimento (sem a equipe)
| Direito | Onde | Código |
|---|---|---|
| Acesso / portabilidade (Art. 18, II e V) | Meu perfil → Baixar meus dados (JSON) | `GET /auth/account/export` |
| Correção (Art. 18, III) | Meu perfil | rotas de perfil |
| Exclusão (Art. 18, VI) — cliente | Meu perfil → Excluir minha conta (senha) | `POST /auth/account/delete` |

## Pelo canal ou Suporte (equipe do ADM)
1. **Confirmar identidade:** pedido vindo do e-mail da conta, ou do telefone usado no agendamento de balcão. Na dúvida, pedir um dado que só o titular tem (data e serviço do último atendimento). Não pedir documento além do necessário.
2. **Exclusão de profissional ou gestor:** ADM → Usuários → conta → Desativar → **Anonimizar dados pessoais**. Se for o último gestor da empresa, a desativação é bloqueada: resolver a gestão com o estabelecimento antes.
3. **Cliente de balcão (sem conta):** ADM → Usuários → bloco "Pedido de titular sem conta" → buscar pelo telefone → responder com a lista (acesso) ou **Anonimizar** (exclusão).
4. **Remoção de avaliação:** anonimizar a conta, ou apagar o comentário direto no banco e registrar aqui. (Sem tela própria ainda.)
5. **Responder** ao titular pelo mesmo canal, dentro do prazo, dizendo o que foi feito e o que fica guardado por obrigação legal (registros de acesso por 6 meses).

Toda ação fica na auditoria do ADM (`user.anonymize`, `user.walkin_lookup`, `user.walkin_anonymize`).

## Registro de pedidos
| Data recebida | Canal | Titular (sem dados de contato) | Pedido | Resposta em | Ação |
|---|---|---|---|---|---|
