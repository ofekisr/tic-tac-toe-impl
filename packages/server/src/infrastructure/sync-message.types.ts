import {z} from 'zod';
import {schemas} from '@fusion-tic-tac-toe/shared'

export const SyncEventType = z.enum(['player-joined', 'game-update', 'game-end','player-left'])
export const SyncMessagePlayingParser = z.object({
  gameCode: z.string(),
  event: SyncEventType.extract(['player-joined', 'game-update']),
  state: schemas.PlayingStateSchema,
})
export  const GameEndMessageSchema = z.object({
  gameCode: z.string(),
  event: z.literal('game-end'),
  state: schemas.FinishedStateSchema,
})
export  const SyncMessageParser = z.discriminatedUnion('event',[SyncMessagePlayingParser, GameEndMessageSchema])
export type SyncEvent = z.infer<typeof SyncEventType>;
export type SyncMessage = z.infer<typeof SyncMessageParser>;
