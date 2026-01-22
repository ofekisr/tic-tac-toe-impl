import {ErrorCode} from '@fusion-tic-tac-toe/shared';

export interface ErrorDetails {
    errorCode?: ErrorCode;
    gameCode?: string;
    connectionId?: string;
    cause?: unknown
}

function isErrorDetails(errorDetails: ErrorDetails | unknown): errorDetails is ErrorDetails {
    return !!errorDetails && typeof errorDetails === 'object' && ('errorCode' in errorDetails || 'gameCode' in errorDetails || 'connectionId' in errorDetails || 'cause' in errorDetails);
}

export class GameApplicationError extends Error {
    private errorDetails: ErrorDetails;

    constructor(message: string, errorDetails: ErrorDetails) {
        super(message, {cause: errorDetails.cause});
        this.errorDetails = errorDetails
        this.name = 'GameServiceException';
    }

    static create(message: string, errorDetails?: ErrorDetails | unknown) {
        const finalErrorDetails = GameApplicationError.handleErrorDetails(errorDetails)
        message = GameApplicationError.buildMessage(message, GameApplicationError.handleErrorDetails(errorDetails));
        return new GameApplicationError(message, finalErrorDetails);
    }

    private static handleErrorDetails(errorDetails?: ErrorDetails | unknown) : ErrorDetails{
        if (isErrorDetails(errorDetails)) {
            const causeError = errorDetails.cause;
            if (causeError && causeError instanceof GameApplicationError) {
                return {
                    ...causeError.errorDetails,
                    ...errorDetails
                };
            }
        }

        return {cause: errorDetails};
    }

    private static buildMessage(message: string, errorDetails: ErrorDetails) : string {
        if (errorDetails.errorCode) {
            message = `${errorDetails.errorCode} ERROR: `+ message;
        }
        if (errorDetails.connectionId) {
            message += ` connectionId=${errorDetails.connectionId}`
        }
        if (errorDetails.gameCode) {
            message += ` gameCode=${errorDetails.gameCode}`
        }
        return message;
    }
}

export class JoinGameException extends GameApplicationError {
    constructor(errorDetails: ErrorDetails) {
        super("Failed to join game", errorDetails);
    }
}

export class MoveGameException extends GameApplicationError {
    constructor(errorDetails: ErrorDetails) {
        super("Failed to process player move", errorDetails);
    }
}