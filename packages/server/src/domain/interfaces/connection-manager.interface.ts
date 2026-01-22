import {WebSocket} from 'ws';
import {ServerMessage, PlayerId} from '@fusion-tic-tac-toe/shared';

export type ConnectionId = PlayerId

export type Connection = {id: ConnectionId}

export interface ConnectionManagerInterface {
    registerClient(client: WebSocket): ConnectionId
    disconnectClient(client: WebSocket): ConnectionId | undefined
    removeConnection(connectionId: ConnectionId): void
    getConnectionId(client: WebSocket): ConnectionId
    getConnection(connectionId: ConnectionId): Readonly<Connection>
    sendMessage(connectionId: ConnectionId, msg: ServerMessage): void
}
