import {z} from 'zod';
import {ColSchema, GameCodeSchema, PlayerIdSchema, PlayersSchema, PositionSchema, RowSchema} from '../schemas/core';
import {
  EmptyStateSchema,
  FinishedStateSchema,
  GameStateSchema,
  PlayingStateSchema,
  WaitingStateSchema
} from '../schemas/games-states';
import {BOARD_CELL, GAME_RESULT, GAME_STATUS, PLAYER_SYMBOL_ENUM} from '../constants/game';
import {BoardSchema} from '../schemas/board';

export type GameCode = z.infer<typeof GameCodeSchema>;
export type PlayerSymbol = z.infer<typeof PLAYER_SYMBOL_ENUM>
export type BoardCell = z.infer<typeof BOARD_CELL>
export type GameStatus = z.infer<typeof GAME_STATUS>
export type GameResult = z.infer<typeof GAME_RESULT>
export type Players = z.infer<typeof PlayersSchema>
export type BoardDTO = z.infer<typeof BoardSchema>
export type PlayerId = z.infer<typeof PlayerIdSchema>
export type Row = z.infer<typeof RowSchema>
export type Col = z.infer<typeof ColSchema>
export type Position = z.infer<typeof PositionSchema>

export type GameState = z.infer<typeof GameStateSchema>
export type EmptyState = z.infer<typeof EmptyStateSchema>
export type WaitingState = z.infer<typeof WaitingStateSchema>
export type PlayingState = z.infer<typeof PlayingStateSchema>
export type FinishedState = z.infer<typeof FinishedStateSchema>

export interface Player {
  id: PlayerId
  gameCode: GameCode
  playerSymbol: PlayerSymbol
}

export interface GameTurn {
  position: Position
  player: PlayerSymbol,
}