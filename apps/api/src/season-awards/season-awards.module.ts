import { Module } from '@nestjs/common';
import { PushModule } from '../push/push.module';
import { SeasonAwardsController } from './season-awards.controller';
import { SeasonAwardsService } from './season-awards.service';

@Module({
  imports: [PushModule],
  controllers: [SeasonAwardsController],
  providers: [SeasonAwardsService],
  // O despertador (`tick`) fecha as votações vencidas.
  exports: [SeasonAwardsService],
})
export class SeasonAwardsModule {}
