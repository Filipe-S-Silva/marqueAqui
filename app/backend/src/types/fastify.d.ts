import type { AppContext, AuthContext } from './app-context.ts';

declare module 'fastify' {
  interface FastifyInstance {
    ctx: AppContext;
  }
  interface FastifyRequest {
    auth?: AuthContext;
    /** IP real do visitante (null quando desconhecido atrás do proxy); preenchido no onRequest */
    clientIp: string | null;
  }
}
