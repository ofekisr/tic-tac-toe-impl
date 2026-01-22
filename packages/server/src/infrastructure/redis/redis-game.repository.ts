import {Injectable} from '@nestjs/common';
import {GameRepositoryInterface} from '../../domain/interfaces/game-repository.interface';
import {constants, GameState, schemas} from '@fusion-tic-tac-toe/shared';
import {getLogger} from '../logging';
import {RedisService} from './redis.service';

const logger= getLogger('RedisGameRepository');

@Injectable()
export class RedisGameRepository implements GameRepositoryInterface {

  constructor(private readonly redisService: RedisService) {}

  async store(game: GameState): Promise<GameState> {
    const gameKey = this.getGameKey(game.gameCode);
    const stringifyGame = this.stringifyGame(game);
    await this.redisService.set(gameKey, stringifyGame, constants.GAME_TTL_SECONDS)
    logger.info(`Game stored in Redis: ${gameKey}, TTL=${constants.GAME_TTL_SECONDS}s`);
    return { ...game };
  }

  private stringifyGame(game: GameState) {
    const serializedGame = this.serializeGame(game);
    return JSON.stringify(serializedGame);
  }

  private getGameKey(gameCode: string): string {
    return `game:${gameCode}`;
  }
  private serializeGame(game: GameState): Record<string, string> {
    const boardDTO = game.board;
    const winner = 'result' in game ? String(game.result) : '';
    return {
      gameCode: game.gameCode,
      board: JSON.stringify(boardDTO),
      currentPlayer: game.currentPlayer || 'X',
      status: game.status,
      winner,
      players: JSON.stringify(game.players),
      createdAt: game.createdAt.toISOString(),
      updatedAt: game.updatedAt.toISOString(),
    };
  }

  async findByCode(gameCode: string): Promise<GameState | null> {
    try {
      const rawGameState = await this.getGame(gameCode);
      return rawGameState ? this.deserializeGame(rawGameState) : null;
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error)
      logger.error(`Error deserializing game ${gameCode}: ${errMsg}`);
      return null;
    }
  }

  private async getGame(gameCode: string) {
    const key = this.getGameKey(gameCode);
    return this.redisService.get(key);
  }

  private deserializeGame(rawGameState: string): GameState {
    return  schemas.GameStateSchema.parse(rawGameState)
  }

  async update(game: GameState): Promise<GameState> {
    await this.validateExists(game.gameCode)
    return this.store(game)
  }

  private async validateExists(gameCode: string): Promise<void> {
    if (!(await this.exists(gameCode))) {
      throw new Error(`Game not found: ${gameCode}`);
    }
  }

  async exists(gameCode: string): Promise<boolean> {
    const key = this.getGameKey(gameCode);
    return await this.redisService.exists(key);
  }

}
