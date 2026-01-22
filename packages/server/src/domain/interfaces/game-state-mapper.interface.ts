import {ServerMessage} from '@fusion-tic-tac-toe/shared';
import {ProcessResult} from './client-message-processor.interface';

export interface GameStateMapperInterface {
    map(state: ProcessResult): ServerMessage
}
