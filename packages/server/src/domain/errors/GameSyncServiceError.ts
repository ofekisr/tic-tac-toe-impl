export class GameSyncServiceError extends Error {
    constructor(msg: string, cause?: unknown) {
        super(msg, {cause})
        this.name = 'GameSyncServiceException';
    }
}