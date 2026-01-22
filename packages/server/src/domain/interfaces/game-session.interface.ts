import {GameTurn, GameState, Player, PlayingState, FinishedState, PlayerId} from '@fusion-tic-tac-toe/shared';

export interface GameSessionInterface {
    readonly gameCode: string;

    addPlayer(playerId: PlayerId): Player;
    makeTurn(turn: GameTurn): PlayingState | FinishedState;
    getState(): GameState
}