import {SyncEvent} from '../../infrastructure/sync-message.types';
import { GameState } from '@fusion-tic-tac-toe/shared';

export interface SyncingGameServiceInterface {
    publishUpdate(gameState: GameState, event: SyncEvent): Promise<void>;
    subscribe(gameCode: string): Promise<void>;
    unsubscribe(gameCode: string): Promise<void>;
}