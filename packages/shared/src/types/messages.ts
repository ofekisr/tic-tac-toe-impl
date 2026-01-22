// Import schemas and infer types from them
import type { z } from 'zod';
import {ServerMessageSchema, ServerSchemas, ServerMessageType, base} from '../schemas/server-messages';
import {ClientMessageSchema, ClientMessageType, ClientSchemas} from '../schemas/client-messages';

export namespace Client {
  export type MessageType = z.infer<typeof ClientMessageType>;
  export type CreateGameMessage = z.infer<typeof ClientSchemas.CreateGameMessageSchema>;
  export type JoinGameMessage = z.infer<typeof ClientSchemas.JoinGameMessageSchema>;
  export type MakeTurnMessage = z.infer<typeof ClientSchemas.MakeTurnMessageSchema>;
}

export namespace Server {
  export type Base = z.infer<typeof base>
  export type MessageType = z.infer<typeof ServerMessageType>;
  export type CreatedMessage = z.infer<typeof ServerSchemas.CreatedMessageSchema>;
  export type JoinedMessage = z.infer<typeof ServerSchemas.JoinedMessageSchema>;
  export type UpdateMessage = z.infer<typeof ServerSchemas.UpdateMessageSchema>;
  export type GameResultMessage = z.infer<typeof ServerSchemas.WinMessageSchema> | z.infer<typeof ServerSchemas.DrawMessageSchema>
  export type ErrorMessage = z.infer<typeof ServerSchemas.ErrorMessageSchema>;
}

  export type ClientMessage = z.infer<typeof ClientMessageSchema>;
  export type ServerMessage = z.infer<typeof ServerMessageSchema>;


