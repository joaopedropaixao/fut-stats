import { Module } from '@nestjs/common';
import { RankingModule } from '../ranking/ranking.module';
import { RoundLockModule } from '../rounds/round-lock.module';
import { GroupsController, InvitesController } from './groups.controller';
import { GroupsService } from './groups.service';
import { GuestClaimsController, GuestsController } from './guests.controller';
import { GuestsService } from './guests.service';

@Module({
  // A nota de referência do Elenco vem do RankingService (mesmo cálculo do ranking e do seletor).
  // Criar convidado escreve na rodada: usa a mesma trava por rodada dos outros.
  imports: [RankingModule, RoundLockModule],
  controllers: [GroupsController, InvitesController, GuestsController, GuestClaimsController],
  providers: [GroupsService, GuestsService],
})
export class GroupsModule {}
