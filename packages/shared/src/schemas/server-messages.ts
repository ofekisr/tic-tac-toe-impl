import {z} from 'zod';
import {
  baseGameSchema,
  ErrorStateSchema,
  FinishedStateSchema,
  PlayingStateSchema,
  WaitingStateSchema
} from './games-states';
import {PLAYER_SYMBOL_ENUM} from '../constants/game';
import {GameErrorSchema} from './core';

export const ServerMessageType = z.enum(['created', 'joined', 'update', 'win', 'draw', 'error'])

export const base = z.object({
  type: ServerMessageType,
  game: baseGameSchema,
  playerSymbol: PLAYER_SYMBOL_ENUM.optional()
})

const CreatedMessageSchema = base.extend({
  type: z.literal(ServerMessageType.enum.created),
  game:WaitingStateSchema,
  playerSymbol: PLAYER_SYMBOL_ENUM,
});
const JoinedMessageSchema = base.extend({
  type: z.literal(ServerMessageType.enum.joined),
  game: PlayingStateSchema,
  playerSymbol: PLAYER_SYMBOL_ENUM,
});
const UpdateMessageSchema = base.extend({
  type: z.literal(ServerMessageType.enum.update),
  game:PlayingStateSchema,
  playerSymbol: PLAYER_SYMBOL_ENUM.optional(),
});
const FinishedBase = base.extend({
  type: z.literal([ServerMessageType.enum.win, ServerMessageType.enum.draw]),
  game:FinishedStateSchema
});
const WinMessageSchema = FinishedBase.extend({
  type: z.literal(ServerMessageType.enum.win),
});

const DrawMessageSchema = FinishedBase.extend({
  type: z.literal(ServerMessageType.enum.draw),
});
const ErrorMessageSchema = base.extend({
  type: z.literal(ServerMessageType.enum.error),
  game: ErrorStateSchema.optional(),
  ...GameErrorSchema.shape
});

export const ServerMessageSchema = z.discriminatedUnion('type', [  CreatedMessageSchema,
  JoinedMessageSchema,
  UpdateMessageSchema,
  WinMessageSchema,
  DrawMessageSchema,
  ErrorMessageSchema]
);

export const ServerSchemas = {
  CreatedMessageSchema,
  JoinedMessageSchema,
  UpdateMessageSchema,
  WinMessageSchema,
  DrawMessageSchema,
  ErrorMessageSchema
}

