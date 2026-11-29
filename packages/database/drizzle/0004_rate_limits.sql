CREATE TABLE "rate_limits" (
	"key" varchar(64) PRIMARY KEY NOT NULL,
	"hits" integer NOT NULL,
	"reset_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "rate_limits_reset_idx" ON "rate_limits" USING btree ("reset_at");--> statement-breakpoint
-- Contas que ainda esperam o primeiro acesso estavam com a senha padrão compartilhada (qualquer gestor a conhecia).
-- O hash vira um valor que nunca confere; o ADM gera uma senha provisória única para quem precisar entrar.
UPDATE "users" SET "password_hash" = '!senha-provisoria-expirada' WHERE "must_change_password" = true;
