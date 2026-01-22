import {GameCode, GameState} from '@fusion-tic-tac-toe/shared';
import {GameSessionInterface} from '../../domain/interfaces/game-session.interface';
import {GameBuilderInterface} from '../../domain/interfaces/game-builder.interface';
import {GameSession} from '../../domain/entities/gameSession';
import {BoardUtils} from '../../utils/board-utils';

export class GameBuilderService implements GameBuilderInterface {
    build(initial: GameState): GameSessionInterface {
        return new GameSession(initial);
    }

    buildNew(gameCode: GameCode): GameSessionInterface {
        const now = Date.now();
        const state: GameState = {
            gameCode,
            createdAt: new Date(now),
            updatedAt: new Date(now),
            status: 'empty',
            board: BoardUtils.createEmptyBoard(),
            players: {}
        }
        return new GameSession(state);
    }
}