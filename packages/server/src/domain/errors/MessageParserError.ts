import {GameApplicationError} from './GameApplicationError';

export class MessageParserError extends GameApplicationError {
    constructor(message: string, public readonly cause?: unknown) {
        super(message, {cause});
    }
}