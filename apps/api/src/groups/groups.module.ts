import { Module } from '@nestjs/common';
import { RankingModule } from '../ranking/ranking.module';
import { GroupsController, InvitesController } from './groups.controller';
import { GroupsService } from './groups.service';

@Module({
  // A nota de referência do Elenco vem do RankingService (mesmo cálculo do ranking e do seletor).
  imports: [RankingModule],
  controllers: [GroupsController, InvitesController],
  providers: [GroupsService],
})
export class GroupsModule {}
