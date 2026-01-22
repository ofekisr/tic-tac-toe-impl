export class PlayersManagerError extends Error {
    constructor(msg: string, cause?: unknown) {
        super(msg, {cause})
        this.name = 'PlayersManagerService';
    }
}