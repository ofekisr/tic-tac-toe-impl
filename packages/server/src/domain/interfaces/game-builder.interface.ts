import {GameCode, GameState} from '@fusion-tic-tac-toe/shared';
import {GameSessionInterface} from './game-session.interface';

export interface GameBuilderInterface {
    build(initial: GameState): GameSessionInterface;
    buildNew(gameCode: GameCode): GameSessionInterface;
}


