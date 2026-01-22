import {Optional} from 'utility-types';
import * as R from 'ramda'
import {Inject, Injectable, OnModuleInit} from '@nestjs/common';
import {GameState, Player, PlayerSymbol, ServerMessage} from '@fusion-tic-tac-toe/shared';
import {RedisService} from '../../infrastructure/redis/redis.service';
import {SyncEvent, SyncMessage, SyncMessageParser} from '../../infrastructure/sync-message.types';
import {SyncingGameServiceInterface} from '../../domain/interfaces/syncing-game-service.interface';
import {PlayersManagerInterface} from '../../domain/interfaces/players-manager.interface';
import {getLogger} from '../../infrastructure/logging';
import {GameSyncServiceError} from '../../domain/errors/GameSyncServiceError';

type PlayerId = Player['id']

const logger = getLogger('GameSyncService');

@Injectable()
export class GameSyncService implements SyncingGameServiceInterface, OnModuleInit {
  constructor(
      private readonly redisService: RedisService,
      @Inject('PlayersManagerInterface')
      private readonly playersManager: PlayersManagerInterface,
  ) {}

  onModuleInit() {
    this.redisService.onMessage(this.onMessage.bind(this));
  }

  private async onMessage(this:GameSyncService, channel: string, msg: string): Promise<void> {
    const syncMsg: SyncMessage = SyncMessageParser.parse(msg);
    const players = this.playersManager.getPlayers(syncMsg.gameCode)
    const playersUpdates = this.buildServerMessages(players, syncMsg);
    await this.send(playersUpdates);
  }

  async publishUpdate(gameState: GameState, event: SyncEvent): Promise<void> {
    const gameCode = gameState.gameCode;
    try {
      const syncMessage = this.buildMessage(gameState, event);
      const channel = this.getSyncKey(gameCode);
      await this.redisService.publish(channel, syncMessage);
      logger.debug(`Published sync message: gameCode=${gameCode}, event=${event}, channel=${channel}`);
    } catch (error) {
      throw new GameSyncServiceError(`Failed to publish game update: gameCode=${gameCode}, event=${event}`, error);
    }
  }

  private getSyncKey(gameCode: string) {
    return `game:sync:${gameCode}`;
  }

  private buildMessage(gameState: GameState, event: string) {
    return JSON.stringify({gameState, event});
  }

  subscribe(gameCode: string): Promise<void> {
    const channel = this.getSyncKey(gameCode);
    return this.redisService.subscribeChannel(channel)
  }

  private buildServerMessages(players: Optional<Record<PlayerSymbol,Player>>, syncMsg: SyncMessage): Record<PlayerId,ServerMessage> {
    const messages: Record<string, ServerMessage> = {};
    R.keys(players).forEach((playerSymbol) => {
      let player = players[playerSymbol];
      if (player && this.isShouldNotified(syncMsg.event, playerSymbol)) {
        messages[player.id] = this.buildServerMessage(syncMsg)
      }
    })
    return messages;
  }

  isShouldNotified(event: SyncEvent, playerSymbol: string) {
    return event !== 'player-joined' || playerSymbol === 'X'
    }

  private buildServerMessage(syncMsg: SyncMessage): ServerMessage {
    switch (syncMsg.event) {
      case 'player-joined': return  {
        type: 'joined',
        game: syncMsg.state,
        playerSymbol: 'O'
      }
      case 'game-update': return  {
        type: 'update',
        game: syncMsg.state,
      }
      case 'game-end': return  {
        type: syncMsg.state.result === 'draw' ? 'draw' : 'win',
        game:  syncMsg.state,
      }
    }
  }

  unsubscribe(gameCode: string): Promise<void> {
    return this.redisService.unsubscribe(this.getSyncKey(gameCode))
  }

  private async send(messages: Record<PlayerId,ServerMessage>): Promise<void> {
    R.forEachObjIndexed((value,key) => this.playersManager.sendMessage(key, value) ,messages)
  }
}
