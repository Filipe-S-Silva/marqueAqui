import { useState, type FormEvent } from 'react';
import { Field } from '@/components/common/Field';
import { Alert } from '@/components/common/states';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useConfirmedAction } from '@/contexts/ConfirmContext';
import { useToast } from '@/contexts/ToastContext';
import { errorMessage } from '@/hooks/useAsync';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/format';

interface Row { id: number; shop: string; date: string; startTime: string; service: string; clientName: string; clientPhone: string | null; notes: string | null; status: string }

/** Pedido de acesso ou exclusão de cliente atendido no balcão, sem conta (LGPD, Art. 18), feito pelo canal de privacidade. */
export function WalkInPrivacy() {
  const toast = useToast();
  const confirm = useConfirmedAction();
  const [phone, setPhone] = useState('');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function search(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    try { setRows(await api.get<Row[]>(`/privacy/walk-in?${new URLSearchParams({ phone }).toString()}`)); }
    catch (x) { setRows(null); setErr(errorMessage(x)); }
  }
  const anonymize = () => confirm(`Remover nome, telefone e observações de ${rows?.length ?? 0} agendamento(s) de balcão com este telefone? Não pode ser desfeito.`,
    (adminPassword) => api.post('/privacy/walk-in/anonymize', { adminPassword, phone }),
    () => { toast.push('success', 'Dados do cliente de balcão removidos.'); setRows([]); });

  return (
    <Card className="print:hidden">
      <CardHeader><CardTitle>Pedido de titular sem conta (cliente de balcão)</CardTitle></CardHeader>
      <CardContent className="grid gap-3 text-sm">
        <p className="text-muted-foreground">Busque pelo telefone informado no pedido. Confirme a identidade de quem pediu antes de responder. Prazo: até 15 dias.</p>
        <form onSubmit={search} className="flex flex-wrap items-end gap-2" noValidate>
          <Field label="Telefone"><Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
          <Button type="submit" variant="outline">Buscar</Button>
        </form>
        {err && <Alert tone="error">{err}</Alert>}
        {rows && (!rows.length ? <p className="text-muted-foreground">Nenhum agendamento de balcão com este telefone.</p> : (
          <>
            <ul className="grid gap-1">
              {rows.map((r) => (
                <li key={r.id} className="rounded-md border p-2">{formatDate(r.date)} {r.startTime} · {r.shop} · {r.service} · {r.clientName}{r.notes ? ` · obs.: ${r.notes}` : ''}</li>
              ))}
            </ul>
            <div><Button variant="outline" onClick={anonymize}>Anonimizar estes {rows.length} registro(s)</Button></div>
          </>
        ))}
      </CardContent>
    </Card>
  );
}
