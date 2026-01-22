import {z} from "zod";

export const ERROR_CODE = z.enum([
    'INVALID_MESSAGE',
    'GAME_NOT_FOUND',
    'GAME_FULL',
    'INVALID_MOVE',
    'NOT_YOUR_TURN',
    'CELL_OCCUPIED',
    'INVALID_POSITION',
    'GAME_ALREADY_FINISHED',
    'CONNECTION_ERROR',
    'SERVER_ERROR',
]);





