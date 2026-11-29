import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { errorMessage } from '@/hooks/useAsync';
import { api } from '@/lib/api';

/**
 * Aceite obrigatório dos Termos e da Política quando a conta foi criada pela equipe (profissional, gestor)
 * ou quando a versão mudou desde o último aceite. O backend guarda a versão e a data (prova do aceite).
 */
export function TermsDialog() {
  const { user, patchUser, logout } = useAuth();
  const [isAdult, setIsAdult] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function accept() {
    setBusy(true); setError(null);
    try {
      await api.post('/auth/accept-terms', { acceptTerms, isAdult });
      patchUser({ termsAccepted: true });
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  }

  const link = 'font-semibold text-primary hover:underline';
  return (
    <Dialog open={!!user && !user.termsAccepted}>
      <DialogContent blocking>
        <DialogTitle>Termos de Uso e Política de Privacidade</DialogTitle>
        <DialogDescription>Para continuar usando o MarqueAqui, leia e aceite a versão atual.</DialogDescription>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={isAdult} onChange={(e) => setIsAdult(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" />
          <span>Tenho 18 anos ou mais.</span>
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" />
          <span>Li e aceito os <Link className={link} to="/termos" target="_blank">Termos de Uso</Link> e a <Link className={link} to="/privacidade" target="_blank">Política de Privacidade</Link>.</span>
        </label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => void logout()}>Sair</Button>
          <Button loading={busy} disabled={!acceptTerms || !isAdult} onClick={() => void accept()}>Aceitar e continuar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
