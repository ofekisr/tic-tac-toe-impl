import {z} from 'zod'
import {ColSchema, GameCodeSchema, RowSchema} from './core';

export const ClientMessageType = z.enum(['create', 'join', 'turn'])

const CreateGameMessageSchema = z.object({type: ClientMessageType.extract(['create'])});
const JoinGameMessageSchema = z.object({
    type: ClientMessageType.extract(['join']),
    gameCode: GameCodeSchema,
});
const MakeTurnMessageSchema = z.object({
    type: ClientMessageType.extract(['turn']),
    gameCode: GameCodeSchema,
    row: RowSchema,
    col: ColSchema,
});

export const ClientSchemas = {
    CreateGameMessageSchema,
    JoinGameMessageSchema,
    MakeTurnMessageSchema
}
export const ClientMessageSchema = z.discriminatedUnion('type', [
    CreateGameMessageSchema,
    JoinGameMessageSchema,
    MakeTurnMessageSchema
]);