import {Inject, Injectable} from '@nestjs/common';
import {
  Client,
  constants,
  ErrorCode,
  FinishedState,
  GameTurn,
  Player,
  PlayingState,
  PromiseResult,
  Return,
  Server
} from '@fusion-tic-tac-toe/shared';
import {GameServiceInterface} from '../../domain/interfaces/game-service.interface';
import {ClientMessageProcessorInterface, ProcessResult} from '../../domain/interfaces/client-message-processor.interface';
import {ErrorResponseBuilder} from '../../domain/errors/ErrorResponseBuilder';
import {GameNotFoundError} from '../../domain/errors/GameNotFoundError';
import {ErrorDetails, JoinGameException} from '../../domain/errors/GameApplicationError';
import {getLogger} from '../../infrastructure/logging';
import {ConnectionId} from '../../domain/interfaces/connection-manager.interface';
import {GameMessageProcessorError} from '../../domain/errors/GameMessageProcessorError';

type TurnResultMessage = Server.UpdateMessage | Server.GameResultMessage
const logger = getLogger('GameMessageProcessor');

@Injectable()
export class ClientMessageProcessorService implements ClientMessageProcessorInterface {

  constructor(
      @Inject('GameServiceInterface') private readonly gameService: GameServiceInterface) {}

  async processCreateGame(message: Client.CreateGameMessage, connectionId: ConnectionId):  PromiseResult<ProcessResult> {
    try {
      const result = await this.gameService.createGame(connectionId)
      return Return.success<ProcessResult>({
        type: 'Created',
        ...result,
      })
    } catch (error: unknown) {
      return Return.error<ProcessResult>(new GameMessageProcessorError(`Failed to process create-game message from connectionId=${connectionId}`, {cause: error}))
    }
  }

  async processJoinGame(message: Client.JoinGameMessage, connectionId: ConnectionId): PromiseResult<ProcessResult> {
    try {
      const result = await this.gameService.joinGame(connectionId, message.gameCode)
      return Return.success({
        type: 'Joined',
        ...result,
      })
    } catch (error) {
      return Return.error(this.buildJoinError(error, connectionId, message.gameCode));
    }
  }

  async processMakeTurn(message: Client.MakeTurnMessage, playerContext: Player): PromiseResult<ProcessResult> {
    const { id: connectionId, playerSymbol } = playerContext;
    try {
      const move: GameTurn = {position: {row: message.row, col: message.col}, player: playerSymbol}
      const result = await this.gameService.makeTurn(playerContext, move)
      return Return.success({
        type: 'Joined',
        ...result,
      })
    } catch (error) {
      const errMsg = this.handleMoveError(error, connectionId).message
      return Return.error(new Error(errMsg));
    }
  }

  private buildJoinResult(gameState: PlayingState, connectionId: string): Server.JoinedMessage {
    return {
      type: 'joined',
      game: {...gameState},
      playerSymbol: 'O'
    }
  }

  private buildTurnResult(gameState: PlayingState | FinishedState): TurnResultMessage {
    let resultMessage: Server.UpdateMessage | Server.GameResultMessage;
    if (gameState.status === 'finished' && "result" in gameState) {
      resultMessage = {
        type: gameState.result === 'draw' ? 'draw' : 'win',
        game: {...gameState},
      };
    } else {
      resultMessage = {
        type: 'update',
        game: {...gameState},
      };
    }

    return resultMessage
  }

  private buildJoinError(error: unknown, connectionId: string, gameCode?: string): JoinGameException {
    const errorDetails: ErrorDetails = {
      cause: error,
      gameCode,
      connectionId,
    }
    if (error instanceof GameNotFoundError) {
      errorDetails.errorCode = constants.ERROR_CODE.GAME_NOT_FOUND;
    } else if (error instanceof Error && (error.message === 'Game already has two players' || error.message.includes('Game is not in waiting status')) ) {
      errorDetails.errorCode = constants.ERROR_CODE.GAME_FULL
      logger.warn(`Game is full: gameCode=${gameCode}, connectionId=${connectionId}`);
    } else {
      errorDetails.errorCode = constants.ERROR_CODE.SERVER_ERROR
    }
    return new JoinGameException(errorDetails)
  }

  private handleMoveError(error: unknown, connectionId: string): { error: true; message: any } {
    if (error instanceof Error) {
      const errorCode = this.getErrorCodeFromMessage(error.message);
      const errorMessage = ErrorResponseBuilder.build(errorCode, error.message);
      logger.warn(`Move validation failed: ${error.message}, connectionId=${connectionId}`);
      return { error: true, message: errorMessage };
    } else {
      logger.error(
        `Error processing move: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined
      );
      return {
        error: true,
        message: ErrorResponseBuilder.build(
            constants.ERROR_CODE.SERVER_ERROR,
          'Failed to process move',
          error instanceof Error ? { message: error.message } : { error: String(error) }
        ),
      };
    }
  }

  private getErrorCodeFromMessage(message: string): ErrorCode {
    if (message.includes('Not your turn')) {
      return constants.ERROR_CODE.NOT_YOUR_TURN;
    }
    if (message.includes('already occupied')) {
      return constants.ERROR_CODE.CELL_OCCUPIED;
    }
    if (message.includes('Position must be')) {
      return constants.ERROR_CODE.INVALID_POSITION;
    }
    if (message.includes('already finished')) {
      return constants.ERROR_CODE.GAME_ALREADY_FINISHED;
    }
    if (message.includes('not in playing status')) {
      return constants.ERROR_CODE.INVALID_MOVE;
    }
    return constants.ERROR_CODE.INVALID_MOVE;
  }
}

