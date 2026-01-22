import {GameState, GameTurn, Player, PlayerId} from '@fusion-tic-tac-toe/shared';

export interface GameServiceInterface {
    createGame(playerId: PlayerId): Promise<ServiceResult>;
    joinGame(playerId: PlayerId, gameCode: string): Promise<ServiceResult>
    makeTurn(player: Player, turn: GameTurn): Promise<ServiceResult>
    disconnect(playerId: PlayerId): Promise<void>
}

export interface ServiceResult {
    player: Player;
    isPlayerNotified: boolean;
    game: GameState;
}
