import {GameSessionInterface} from '../interfaces/game-session.interface';
import {
    FinishedState,
    GameCode,
    GameResult,
    GameState,
    GameStatus,
    GameTurn,
    Player,
    PlayerId,
    Players,
    PlayerSymbol,
    PlayingState
} from '@fusion-tic-tac-toe/shared';
import {BoardInterface} from '../interfaces/board.interface';
import {Board} from './board';

type TurnResult = 'win' | 'next' | 'draw'
export class GameSession implements GameSessionInterface {
    readonly gameCode: GameCode;
    private readonly createdAt: Date
    private updatedAt: Date
    private currentPlayer: PlayerSymbol
    private playerX?: PlayerId
    private playerO?: PlayerId
    private result?: GameResult
    private board: BoardInterface
    private status: GameStatus

    constructor(gameState: GameState) {
        const status = gameState.status;
        this.gameCode = gameState.gameCode;
        this.createdAt = gameState.createdAt;
        this.updatedAt = gameState.updatedAt || gameState.createdAt;
        this.currentPlayer = gameState.currentPlayer || 'X';
        this.playerX = status !== 'empty' ? gameState.players.X : undefined;
        this.playerO = status === 'playing' || status === 'finished' ?  gameState.players.O : undefined;
        this.result = gameState.result;
        this.board = new Board(gameState.board);
        this.status = gameState.status;
    }

    addPlayer(playerId: PlayerId): Player {
        let symbol = this.determinePlayerSymbol(playerId);
        this.setPlayer(playerId, symbol);
        return {
            id: playerId,
            playerSymbol: symbol,
            gameCode: this.gameCode,
        }
    }

    private setPlayer(playerId: PlayerId, symbol: "X" | "O"): void {
        this.updatedAt = new Date(Date.now())
        if (symbol === 'X') {
            this.playerX = playerId;
            this.status = 'waiting';
        } else {
            this.playerO = playerId;
            this.status = 'playing'
        }
    }

    private determinePlayerSymbol(playerId: PlayerId): PlayerSymbol {
        switch (this.status) {
            case "empty": return 'X'
            case "waiting": {
                if (this.playerX !== playerId) {
                    return 'O'
                } else {
                    throw new AddPlayerException("Player already assigned as X")
                }
            }
            default: {
                throw new AddPlayerException(`Game status=${this.status}: Invalid game state`);
            }
        }
    }

    makeTurn(turn: GameTurn): PlayingState | FinishedState {
        this.validateCanRunTurn(turn);
        const status = this.applyTurn(turn);
        if (status === 'next') {
            return this.getState() as PlayingState;
        } else {
            return this.getState() as FinishedState;
        }
    }

    private applyTurn({position}: GameTurn): TurnResult  {
        const player = this.currentPlayer;
        this.board.setCell(position, player);
        const state = this.board.calculateState(position, player);
        this.update(state);
        return state;
    }

    private update(effect: TurnResult): void {
        switch (effect) {
            case 'next': {
                this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X'
                return
            }
            case 'win': {
                this.result = this.currentPlayer
                this.status = 'finished'
                return
            }
            case 'draw': {
                this.result = 'draw'
                this.status = 'finished'
            }
        }
    }

    private validateCanRunTurn(this: GameSession, turn: GameTurn): asserts this is GameSession & {__status: 'playing'} {
        if (this.status === 'playing') throw new PlayerTurnException(`gameStatus=${this.gameCode} is not playing`)
        if (this.currentPlayer !== turn.player) throw new PlayerTurnException(`current player is no ${turn.player}`);
    }

    getState(): GameState {
        const base = {
            gameCode: this.gameCode,
            status: this.status,
            board: this.board.toArray(),
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            currentPlayer: this.currentPlayer,
            result: this.result,
            players: {
                X: this.playerX,
                O: this.playerO,
            }
        }
        switch (base.status) {
            case 'empty': {
                return {...base, status:'empty',  players: {}}
            }
            case 'waiting':{
                if (this.playerX) {
                    return {...base, status:'waiting',  players: { X: this.playerX}}
                } else {
                    throw new GameSessionError(`Invalid game state: Game status is waiting but playerX is empty`);
                }
            }
            case 'playing': {
                if (this.playerX && this.playerO) {
                    return {...base, status:'playing', players: {'X': this.playerX, 'O': this.playerO} as Players}
                } else {
                    throw new GameSessionError(`Invalid game state: Game status is playing, X=${this.playerX}, O=${this.playerO}: missing players`);
                }
            }
            case 'finished': {
                if (!this.result) {
                    throw new GameSessionError(`Invalid game state: Game status is finished but missing result`);
                } else {
                    return {...base, status:'finished', result : this.result}
                }
            }
            case 'error': return {...base, status:'error'};
        }
    }
}

export class GameSessionError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'GameSessionError';
    }
}

export class AddPlayerException extends GameSessionError {
    constructor(message: string) {
        super(message);
        this.name = 'GameSession.AddPlayerException';
    }
}

export class PlayerTurnException extends GameSessionError {
    constructor(message: string) {
        super(message);
        this.name = 'GameSession.PlayerMoveException';
    }
}

