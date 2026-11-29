# Comunicação de incidente à ANPD — rascunho (Res. CD/ANPD nº 15/2024, Art. 6º, § 2º)

Enviar pelo formulário oficial no site da ANPD. Prazo: 3 dias úteis da ciência (6 para ATPP, salvo risco à integridade física ou moral). Preencher os 12 itens:

1. **Natureza e categorias dos dados afetados:** {ex.: nome, e-mail, telefone; hash de senha (argon2id + pepper)}
2. **Número de titulares afetados, discriminando crianças e adolescentes:** {total} · {menores: nº de agendamentos com nome de menor, se identificável}
3. **Medidas técnicas e de segurança anteriores ao incidente:** HTTPS/HSTS; TLS verificado até o banco; senhas argon2id + pepper; tokens só em hash; bloqueio por tentativas; 2FA no ADM; trilha de auditoria; retenção curta (agendamentos 3 meses, registros de acesso 6 meses).
4. **Riscos relacionados ao incidente:** {ex.: phishing, uso indevido do telefone}
5. **Motivos da demora, se a comunicação não foi imediata:** {N/A | motivo}
6. **Medidas adotadas para reverter ou mitigar:** {contenção, troca de segredos, revogação de sessões, correção}
7. **Data do incidente e data da ciência:** {AAAA-MM-DD HH:MM -03:00} / {AAAA-MM-DD HH:MM -03:00}
8. **Dados do canal de privacidade (ATPP, sem Encarregado):** {e-mail do canal}
9. **Identificação do controlador:** {nome completo}, pessoa física, sem CNPJ; agente de tratamento de pequeno porte (Res. CD/ANPD nº 2/2022).
10. **Identificação do operador, se houver:** {Neon | Vercel | Netlify | não se aplica}
11. **Descrição do incidente e causa principal:** {o que aconteceu, como foi detectado}
12. **Total de titulares cujos dados são tratados na plataforma:** {nº de contas + nº de agendamentos de balcão no período de retenção}
