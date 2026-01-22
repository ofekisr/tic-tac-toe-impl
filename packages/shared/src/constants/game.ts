import {z} from 'zod';
export const BOARD_SIZE = 3;
export const GAME_TTL_SECONDS = 3600; // 1 hour
export const MAX_RETRIES = 10;
export const X_PLAYER = 'X' as const;
export const O_PLAYER = 'O' as const;
export const EMPTY_CELL = "_" as const;
export const HOST_PLAYER = X_PLAYER;
export const PLAYER_SYMBOL_ENUM = z.enum([X_PLAYER, O_PLAYER])
export const BOARD_CELL = z.enum([...PLAYER_SYMBOL_ENUM.options, EMPTY_CELL])
export const GAME_STATUS = z.enum(['empty', 'waiting', 'playing', 'finished', 'error'])
export const GAME_RESULT = z.enum([...PLAYER_SYMBOL_ENUM.options, 'draw'])