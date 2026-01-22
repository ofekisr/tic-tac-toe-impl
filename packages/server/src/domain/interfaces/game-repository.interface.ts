import { GameState } from '@fusion-tic-tac-toe/shared';

export interface GameRepositoryInterface {
  store(game: GameState): Promise<GameState>;
  findByCode(gameCode: string): Promise<GameState | null>;
  update(game: GameState): Promise<GameState>;
  exists(gameCode: string): Promise<boolean>;
}
