import {ErrorDetails, GameApplicationError} from './GameApplicationError';

export class GameMessageProcessorError extends GameApplicationError {
    constructor(msg: string, errorDetails: ErrorDetails) {
        super(msg, errorDetails)
        this.name = 'GameMessageProcessorError';
    }
}