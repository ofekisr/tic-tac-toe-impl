import {z} from 'zod';
import {BOARD_SIZE, HOST_PLAYER, PLAYER_SYMBOL_ENUM} from '../constants/game';
import {ERROR_CODE} from '../constants/errors';
import R from 'ramda';

export const GameCodeSchema = z.string().brand<'GameCode'>()
export const PlayerIdSchema = z.string().brand('PlayerId')

export const playerShape = R.fromPairs(
    PLAYER_SYMBOL_ENUM.options.map((key) => [key, PlayerIdSchema])
);

export const PlayersSchema = z.object(playerShape).brand('Players')
export const EmptyPlayers = PlayersSchema.partial().superRefine((val, ctx) => {
    if (Object.keys(val).length > 0) {
        ctx.addIssue({code: 'custom', message: "Players should be empty"});
    }
})

export const HostPlayerState = PlayersSchema.partial().required({[HOST_PLAYER]: true})

export const GameErrorSchema = z.object({
    code: ERROR_CODE,
    message: z.string().optional(),
    details: z.unknown().optional(),
})

export const RowSchema = z.number().brand('Row').min(0).max(BOARD_SIZE - 1)
export const ColSchema = z.number().brand('Col').min(0).max(BOARD_SIZE - 1)
export const PositionSchema = z.object({
    row: RowSchema,
    col: ColSchema,
})
