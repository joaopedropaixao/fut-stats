import type { Ranking } from '@fut-stats/shared';
import { RecordCard } from './record-card';

/**
 * A aba Recordes do Ranking: uma coluna de cartões, um por recorde, na ordem que a API mandou (Artilharia, Garçom,
 * Paredão, Mais vitórias, Mais Craques, Mais Pernas de Pau). Carregada sob demanda (`lazy`), fora do JS inicial.
 */
export function RecordsTab({ ranking }: { ranking: Ranking }) {
  return (
    <div className="flex flex-col gap-5">
      {ranking.records.map((record, index) => (
        <RecordCard
          key={record.category}
          record={record}
          players={ranking.players}
          myId={ranking.me.membershipId}
          minGoalkeeperGames={ranking.minGoalkeeperGames}
          index={index}
        />
      ))}
    </div>
  );
}
