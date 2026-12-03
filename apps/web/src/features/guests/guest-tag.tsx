import { Badge } from '../../components/ui/badge';
import { cn } from '../../lib/cn';

/** Selo pequeno "CONVIDADO" ao lado do nome do jogador sem conta (listas do admin). */
export function GuestTag({ className }: { className?: string }) {
  return (
    <Badge label="Convidado" variant="neutral" className={cn('h-5! shrink-0 px-1.5', className)} />
  );
}
