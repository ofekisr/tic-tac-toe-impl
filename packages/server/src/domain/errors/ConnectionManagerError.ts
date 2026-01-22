import {ErrorDetails, GameApplicationError} from './GameApplicationError';

export class ConnectionManagerError extends GameApplicationError {
    constructor(message: string, errorDetails: ErrorDetails = {}) {
        super(message, errorDetails)
        this.name = 'ConnectionManagerError';
    }
}