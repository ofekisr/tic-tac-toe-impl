import {ServerMessageSchema} from '../schemas/server-messages';
import type {ClientMessage, ServerMessage} from '../types/messages';
import {GameState, EmptyState, WaitingState, PlayingState, FinishedState, GameStatus} from '../types/game';
import {ClientMessageSchema} from '../schemas/client-messages';

export function isClientMessage(msg: unknown): msg is ClientMessage {
  const result = ClientMessageSchema.safeParse(msg);
  return result.success;
}

export function isServerMessage(msg: unknown): msg is ServerMessage {
  const result = ServerMessageSchema.safeParse(msg);
  return result.success;
}

export function isEmpty(state: GameState): state is EmptyState {
  return state.status === 'empty'
}


export function validateIsEmpty(state: GameState): asserts state is EmptyState {
  if (!isEmpty(state)) {
    throw new GameStateValidationError(state, 'empty');
  }
}

export function isWaiting(state: GameState): state is EmptyState {
  return state.status === 'waiting'
}

export function validateIsWaiting(state: GameState): asserts state is WaitingState {
  if (!isWaiting(state)) {
    throw new GameStateValidationError(state, 'waiting');
  }
}


export function isPlaying(state: GameState): state is PlayingState {
  return state.status === 'playing' && state.currentPlayer !== undefined
}
export function validateIsPlaying(state: GameState): asserts state is PlayingState {
  if (!isPlaying(state)) {
    throw new GameStateValidationError(state, 'playing');
  }
}
export function isFinished(state: GameState): state is PlayingState {
  return state.status === 'finished' && state.result !== undefined
}
export function validateIsFinished(state: GameState): asserts state is FinishedState {
  if (!isFinished(state)) {
    throw new GameStateValidationError(state, 'finished');
  }
}
export function validateIsUpdatable(state: GameState): asserts state is PlayingState {
  if (!(isPlaying(state) || isFinished(state))) {
    throw new GameStateValidationError(state, 'playing', 'finished');
  }
}

export class GameStateValidationError extends Error {
  constructor(state: GameState, status: GameStatus, ...statuses: GameStatus[] ) {
    super(`GameState Validation Error (${Array.from([status, ...status]).concat(', ')} : gameCode=${state.gameCode} is with status=${state.status}`);
  }
}