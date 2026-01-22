import { Module } from '@nestjs/common';
import { GameGateway } from './game.gateway';
import { ConnectionManagerService } from '../../application/services/connection-manager.service';
import { GameSyncService } from '../../application/services/game-sync.service';
import { RedisModule } from '../../infrastructure/redis/redis.module';
import { RedisGameRepository } from '../../infrastructure/redis/redis-game.repository';
import { ClientMessageParser } from '../../application/services/message-parser.service';
import {ClientMessageProcessorService} from '../../application/services/client-message-processor.service';

import {GameService} from '../../application/services/game.service';
import {GameBuilderService} from '../../application/services/game-builder.service';
import {PlayersManagerService} from '../../application/services/players-manager.service';
import {GameStateMapperService} from '../../application/services/game-state-mapper.service';

/**
 * GameModule provides WebSocket gateway and game-related services.
 *
 * Uses RedisGameRepository for game state persistence.
 */
@Module({
  imports: [RedisModule],
  providers: [
    GameGateway,
    ClientMessageParser,
    GameSyncService,
    {
      provide: 'PlayersManagerInterface',
      useClass: PlayersManagerService
    },
    {
      provide: 'ConnectionManagerInterface',
      useClass: ConnectionManagerService,
    },
    {
      provide: 'PlayersManagerInterface',
      useClass: PlayersManagerService
    },
    {
      provide: 'IMessageProcessor',
      useClass: ClientMessageProcessorService
    },
    {
      provide: 'GameRepositoryInterface',
      useClass: RedisGameRepository,
    },
    {
      provide: "IMessageService",
      useClass: ClientMessageProcessorService
    },
    {
      provide: "GameBuilderInterface",
      useClass: GameBuilderService
    },
    {
      provide: "GameServiceInterface",
      useClass: GameService
    },
    {
      provide: "SyncingGameServiceInterface",
      useClass: GameSyncService
    },
    {
      provide: 'IGameStateMapper',
      useClass: GameStateMapperService
    }
  ],
})
export class GameModule {}
