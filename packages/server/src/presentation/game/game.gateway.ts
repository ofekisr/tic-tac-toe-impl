import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import {Inject, Injectable} from '@nestjs/common';
import { WebSocket } from 'ws';
import { Client, constants, Return, IResult, ServerMessage} from '@fusion-tic-tac-toe/shared';
import { ClientMessageParser } from '../../application/services/message-parser.service';
import { ErrorResponseBuilder } from '../../domain/errors/ErrorResponseBuilder';
import {ClientMessageProcessorInterface, ProcessResult} from '../../domain/interfaces/client-message-processor.interface';
import {Connection, ConnectionId, ConnectionManagerInterface} from '../../domain/interfaces/connection-manager.interface';
import {GameStateMapperInterface} from '../../domain/interfaces/game-state-mapper.interface';
import {PlayersManagerInterface} from '../../domain/interfaces/players-manager.interface';
import {getLogger} from '../../infrastructure/logging';

const logger = getLogger("GameGateway")

@WebSocketGateway()
@Injectable()
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {

  constructor(
      private readonly messageParser: ClientMessageParser,
      @Inject('ConnectionManagerInterface')
      private readonly connectionManager: ConnectionManagerInterface,
      @Inject('IMessageProcessor')
      private readonly clientMessageProcessor: ClientMessageProcessorInterface,
      @Inject('PlayersManagerInterface')
      private readonly playersManager: PlayersManagerInterface,
      @Inject('IGameStateMapper')
      private readonly resultMapper: GameStateMapperInterface,
  ) {}

  @SubscribeMessage('player_messages')
  async handleMessage(client: WebSocket, payload: unknown): Promise<void> {
    logger.debug(`Received player_message to handle: ${payload}`);
    let connectionId = '' as ConnectionId;
    try {
      connectionId = this.connectionManager.getConnectionId(client);
      let result = await this.processMessage(payload, connectionId);
      this.handleResult(result, connectionId);
    } catch (error: unknown) {
      this.handleError(error, client, connectionId);
    }
  }

  private async processMessage(payload: unknown, connectionId: ConnectionId): Promise<IResult<ProcessResult>> {
    const parseResult = this.messageParser.safeParse(payload);
    if (!parseResult.success) {
      return Return.error<ProcessResult>(parseResult.error)
    }
    const message = parseResult.data
    switch (message.type) {
      case "create":
        return this.clientMessageProcessor.processCreateGame(message, connectionId);
      case 'join':
        return this.clientMessageProcessor.processJoinGame(message, connectionId);
      case 'turn':
        return this.handleTurn(message, connectionId);
    }
  }

  private async handleTurn(message: Client.MakeTurnMessage, connectionId: ConnectionId): Promise<IResult<ProcessResult>> {
    const playerCtx = this.playersManager.getPlayer(connectionId);
    return this.clientMessageProcessor.processMakeTurn(message, playerCtx);
  }

  private handleResult(result: IResult<ProcessResult>, connectionId: ConnectionId) {
    let msg: ServerMessage | undefined = undefined;
    if (result.success && !result.data.isPlayerNotified) {
      msg = this.resultMapper.map(result.data)
    } else if (!result.success) {
      msg = {
        type: 'error',
        code: 'SERVER_ERROR',
        details: result.error,
      }
    }
    if (msg) {
      this.connectionManager.sendMessage(connectionId, msg);
    }

  }


  handleConnection(client: WebSocket, ...args: any[]): void {
    logger.info('got client');
    const connectionId = this.connectionManager.registerClient(client)
    logger.info(`Client connected: ${connectionId}`);
  }

  async handleDisconnect(client: WebSocket): Promise<void> {
    logger.info('got client disconnected');
    const connectionId = this.connectionManager.disconnectClient(client);
    if (!connectionId) {
      logger.warn('Client disconnected but no connectionId found');
      return;
    }
    this.playersManager.removePlayer(connectionId);
  }


  private handleError(error: unknown, client: WebSocket, connectionId: ConnectionId) {
    logger.error(
      `Unexpected error handling message: ${error instanceof Error ? error.message : String(error)}`,
      error instanceof Error ? error.stack : undefined
    );
    const errorMessage = ErrorResponseBuilder.build(
        constants.ERROR_CODE.SERVER_ERROR,
        'An unexpected error occurred while processing your message',
      error
    );
    this.connectionManager.sendMessage(connectionId, errorMessage);
  }
}
