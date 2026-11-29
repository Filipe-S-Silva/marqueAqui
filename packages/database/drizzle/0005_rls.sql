-- Row Level Security (defesa em profundidade). Vale SÓ para o papel marqueaqui_app: o dono do banco (neondb_owner)
-- tem BYPASSRLS, então ADM, migrações e jobs com o dono não mudam. Para ativar na API do APP:
--   ALTER ROLE marqueaqui_app WITH LOGIN PASSWORD '...';  e trocar o DATABASE_URL da Vercel por esse usuário.
-- O contexto vem da API por transação (set_config local): app.scope = 'shop' (rotas /staff e /manager, empresa ativa),
-- 'user' (dados pessoais do próprio usuário) ou vazio (rotas públicas, login, agendamento do cliente, jobs: sem filtro).
-- Protege contra erro de autorização no código (IDOR). NÃO protege contra SQL injection: quem injeta SQL pode mudar o contexto.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'marqueaqui_app') THEN CREATE ROLE marqueaqui_app NOLOGIN; END IF;
END $$;
--> statement-breakpoint
GRANT USAGE ON SCHEMA public TO marqueaqui_app;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON shops, users, shop_managers, barbers, services, barber_services, working_hours,
  breaks, appointments, notifications, sessions, password_reset_tokens, audit_logs, platform_feedbacks, shop_reviews,
  support_tickets, ticket_messages, user_photos, rate_limits TO marqueaqui_app;
--> statement-breakpoint
-- Tabelas do ADM ficam fora do alcance do APP; a trilha do ADM só é lida/apagada pela retenção (5 anos)
GRANT SELECT, DELETE ON admin_audit TO marqueaqui_app;
--> statement-breakpoint
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO marqueaqui_app;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION rls_scope() RETURNS text LANGUAGE sql STABLE AS
  $$ SELECT coalesce(nullif(current_setting('app.scope', true), ''), 'none') $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION rls_user_id() RETURNS integer LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('app.user_id', true), '')::integer $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION rls_shop_id() RETURNS integer LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('app.shop_id', true), '')::integer $$;
--> statement-breakpoint

-- Catálogo da empresa: no escopo 'shop', só a empresa ativa; no 'user', leitura livre (é público na vitrine)
CREATE POLICY rls_rw ON shops FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR (rls_scope() = 'shop' AND id = rls_shop_id()))
  WITH CHECK (rls_scope() = 'none' OR (rls_scope() = 'shop' AND id = rls_shop_id()));
--> statement-breakpoint
CREATE POLICY rls_read_user ON shops FOR SELECT TO marqueaqui_app USING (rls_scope() = 'user');
--> statement-breakpoint
CREATE POLICY rls_rw ON services FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()))
  WITH CHECK (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()));
--> statement-breakpoint
CREATE POLICY rls_read_user ON services FOR SELECT TO marqueaqui_app USING (rls_scope() = 'user');
--> statement-breakpoint
CREATE POLICY rls_rw ON barbers FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()) OR (rls_scope() = 'user' AND user_id = rls_user_id()))
  WITH CHECK (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()) OR (rls_scope() = 'user' AND user_id = rls_user_id()));
--> statement-breakpoint
CREATE POLICY rls_read_user ON barbers FOR SELECT TO marqueaqui_app USING (rls_scope() = 'user');
--> statement-breakpoint
CREATE POLICY rls_rw ON shop_managers FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()) OR (rls_scope() = 'user' AND user_id = rls_user_id()))
  WITH CHECK (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()) OR (rls_scope() = 'user' AND user_id = rls_user_id()));
--> statement-breakpoint
CREATE POLICY rls_rw ON barber_services FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR (rls_scope() = 'shop' AND barber_id IN (SELECT id FROM barbers WHERE shop_id = rls_shop_id())))
  WITH CHECK (rls_scope() = 'none' OR (rls_scope() = 'shop' AND barber_id IN (SELECT id FROM barbers WHERE shop_id = rls_shop_id())));
--> statement-breakpoint
CREATE POLICY rls_read_user ON barber_services FOR SELECT TO marqueaqui_app USING (rls_scope() = 'user');
--> statement-breakpoint
CREATE POLICY rls_rw ON working_hours FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR (rls_scope() = 'shop' AND barber_id IN (SELECT id FROM barbers WHERE shop_id = rls_shop_id())))
  WITH CHECK (rls_scope() = 'none' OR (rls_scope() = 'shop' AND barber_id IN (SELECT id FROM barbers WHERE shop_id = rls_shop_id())));
--> statement-breakpoint
CREATE POLICY rls_read_user ON working_hours FOR SELECT TO marqueaqui_app USING (rls_scope() = 'user');
--> statement-breakpoint
-- Pausas têm motivo em texto livre: no escopo 'user', só as do próprio profissional
CREATE POLICY rls_rw ON breaks FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none'
    OR (rls_scope() = 'shop' AND barber_id IN (SELECT id FROM barbers WHERE shop_id = rls_shop_id()))
    OR (rls_scope() = 'user' AND barber_id IN (SELECT id FROM barbers WHERE user_id = rls_user_id())))
  WITH CHECK (rls_scope() = 'none'
    OR (rls_scope() = 'shop' AND barber_id IN (SELECT id FROM barbers WHERE shop_id = rls_shop_id()))
    OR (rls_scope() = 'user' AND barber_id IN (SELECT id FROM barbers WHERE user_id = rls_user_id())));
--> statement-breakpoint

-- Dados de clientes: empresa vê os da empresa ativa; o titular vê os próprios
CREATE POLICY rls_rw ON appointments FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()) OR (rls_scope() = 'user' AND client_id = rls_user_id()))
  WITH CHECK (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()) OR (rls_scope() = 'user' AND client_id = rls_user_id()));
--> statement-breakpoint
CREATE POLICY rls_rw ON shop_reviews FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()) OR (rls_scope() = 'user' AND client_id = rls_user_id()))
  WITH CHECK (rls_scope() = 'none' OR (rls_scope() = 'shop' AND shop_id = rls_shop_id()) OR (rls_scope() = 'user' AND client_id = rls_user_id()));
--> statement-breakpoint

-- Contas: leitura livre (nomes aparecem em agendas e vitrines); escrever só a própria, exceto a equipe criando contas
CREATE POLICY rls_read ON users FOR SELECT TO marqueaqui_app USING (true);
--> statement-breakpoint
CREATE POLICY rls_insert ON users FOR INSERT TO marqueaqui_app WITH CHECK (rls_scope() IN ('none', 'shop'));
--> statement-breakpoint
CREATE POLICY rls_update ON users FOR UPDATE TO marqueaqui_app
  USING (rls_scope() = 'none' OR id = rls_user_id()) WITH CHECK (rls_scope() = 'none' OR id = rls_user_id());
--> statement-breakpoint
CREATE POLICY rls_delete ON users FOR DELETE TO marqueaqui_app USING (rls_scope() = 'none');
--> statement-breakpoint
CREATE POLICY rls_read ON user_photos FOR SELECT TO marqueaqui_app USING (true);
--> statement-breakpoint
CREATE POLICY rls_own ON user_photos FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR user_id = rls_user_id()) WITH CHECK (rls_scope() = 'none' OR user_id = rls_user_id());
--> statement-breakpoint

-- Dados que pertencem a um usuário: com escopo, só os do próprio
CREATE POLICY rls_own ON notifications FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR user_id = rls_user_id()) WITH CHECK (rls_scope() = 'none' OR user_id = rls_user_id());
--> statement-breakpoint
-- A equipe avisa clientes e gestores (cancelamentos, desativações)
CREATE POLICY rls_insert_shop ON notifications FOR INSERT TO marqueaqui_app WITH CHECK (rls_scope() = 'shop');
--> statement-breakpoint
CREATE POLICY rls_own ON sessions FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR user_id = rls_user_id()) WITH CHECK (rls_scope() = 'none' OR user_id = rls_user_id());
--> statement-breakpoint
CREATE POLICY rls_own ON password_reset_tokens FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR user_id = rls_user_id()) WITH CHECK (rls_scope() = 'none' OR user_id = rls_user_id());
--> statement-breakpoint
CREATE POLICY rls_own ON platform_feedbacks FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR user_id = rls_user_id()) WITH CHECK (rls_scope() = 'none' OR user_id = rls_user_id());
--> statement-breakpoint
CREATE POLICY rls_own ON support_tickets FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR user_id = rls_user_id()) WITH CHECK (rls_scope() = 'none' OR user_id = rls_user_id());
--> statement-breakpoint
CREATE POLICY rls_own ON ticket_messages FOR ALL TO marqueaqui_app
  USING (rls_scope() = 'none' OR ticket_id IN (SELECT id FROM support_tickets WHERE user_id = rls_user_id()))
  WITH CHECK (rls_scope() = 'none' OR ticket_id IN (SELECT id FROM support_tickets WHERE user_id = rls_user_id()));
--> statement-breakpoint

-- Trilha: qualquer contexto grava; só sem escopo (jobs) lê, anula IP ou apaga
CREATE POLICY rls_insert ON audit_logs FOR INSERT TO marqueaqui_app WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY rls_system ON audit_logs FOR ALL TO marqueaqui_app USING (rls_scope() = 'none') WITH CHECK (rls_scope() = 'none');
--> statement-breakpoint
CREATE POLICY rls_system ON admin_audit FOR ALL TO marqueaqui_app USING (rls_scope() = 'none');
--> statement-breakpoint
-- Contadores do limitador: chaves já são hash, sem dono
CREATE POLICY rls_all ON rate_limits FOR ALL TO marqueaqui_app USING (true) WITH CHECK (true);
--> statement-breakpoint

ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE shop_managers ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE barber_services ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE working_hours ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE breaks ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE shop_reviews ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE user_photos ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE password_reset_tokens ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform_feedbacks ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE ticket_messages ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE admin_audit ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
