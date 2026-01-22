import {Client, Player, PromiseResult} from '@fusion-tic-tac-toe/shared';
import {ConnectionId} from './connection-manager.interface';
import {Required} from 'utility-types'
import {ServiceResult} from './game-service.interface';

export interface ClientMessageProcessorInterface {
    processCreateGame(message: Client.CreateGameMessage, connectionId: ConnectionId): PromiseResult<ProcessResult>
    processJoinGame(message: Client.JoinGameMessage, connectionId: ConnectionId) : PromiseResult<ProcessResult>
    processMakeTurn(message: Client.MakeTurnMessage, playerCtx: Required<Player>): PromiseResult<ProcessResult>
}

export interface ProcessResult extends ServiceResult {
    type: 'Created' | 'Joined' | 'Updated'
}