import { KeyRound } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

/** Senha provisória única da conta: só existe nesta resposta da API e não é guardada em lugar nenhum. */
export function TemporaryPasswordDialog({ password, onClose }: { password: string | null; onClose: () => void }) {
  return (
    <Dialog open={password !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle className="flex items-center gap-2"><KeyRound className="size-5 text-primary" aria-hidden /> Senha provisória</DialogTitle>
        <DialogDescription>Repasse à pessoa por um canal privado. Ela aparece só agora e precisa ser trocada no primeiro acesso.</DialogDescription>
        <code className="rounded-md bg-secondary px-3 py-2 text-center font-mono text-lg font-bold tracking-wider select-all">{password}</code>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => void navigator.clipboard?.writeText(password ?? '')}>Copiar</Button>
          <Button onClick={onClose}>Já anotei</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Senha vinda de outra tela pelo estado da navegação (criar empresa/usuário e abrir o detalhe). */
export function useRouteTemporaryPassword() {
  const loc = useLocation();
  const nav = useNavigate();
  const password = (loc.state as { temporaryPassword?: string | null } | null)?.temporaryPassword ?? null;
  return [password, () => nav(loc.pathname, { replace: true, state: null })] as const;
}
