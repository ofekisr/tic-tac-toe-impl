import {z} from 'zod';
import {EmptyPlayers, GameCodeSchema, HostPlayerState, PlayersSchema} from './core';
import {GAME_RESULT, GAME_STATUS, PLAYER_SYMBOL_ENUM} from '../constants/game';
import {BoardSchema, EmptyBoardSchema} from './board';

export const baseGameSchema = z.object({
    gameCode: GameCodeSchema,
    status: GAME_STATUS,
    board: BoardSchema,
    currentPlayer: PLAYER_SYMBOL_ENUM.optional(),
    players: PlayersSchema.partial(),
    createdAt: z.date(),
    updatedAt: z.date(),
    result: GAME_RESULT.optional(),

})
export const EmptyStateSchema = baseGameSchema.extend({
    status: GAME_STATUS.extract(['empty']),
    board: EmptyBoardSchema,
    players: EmptyPlayers
})
export const WaitingStateSchema = baseGameSchema.extend({
    status:GAME_STATUS.extract(['waiting']),
    board: EmptyBoardSchema,
    players: HostPlayerState
})
export const PlayingStateSchema = baseGameSchema.extend({
    status: GAME_STATUS.extract(['playing']),
    currentPlayer: PLAYER_SYMBOL_ENUM,
    players: PlayersSchema
})
export const FinishedStateSchema = baseGameSchema.extend({
    status: GAME_STATUS.extract(['finished']),
    result: GAME_RESULT
})
export const ErrorStateSchema = baseGameSchema.extend({
    status: GAME_STATUS.extract(['error']),
})
export const GameStateSchema = z.discriminatedUnion('status', [
    EmptyStateSchema,
    WaitingStateSchema,
    PlayingStateSchema,
    FinishedStateSchema,
    ErrorStateSchema
])