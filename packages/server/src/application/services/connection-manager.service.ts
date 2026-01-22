import {Injectable} from '@nestjs/common';
import {WebSocket} from 'ws';
import * as Collections from 'typescript-collections';
import {hasher as nodeHasher} from 'node-object-hash'
import {ServerMessage} from '@fusion-tic-tac-toe/shared';
import {ConnectionId, ConnectionManagerInterface} from '../../domain/interfaces/connection-manager.interface';
import {ExtendedWsClient, validateHasRawAddress} from '../../infrastructure/socket-adapter';
import {ConnectionManagerError} from '../../domain/errors/ConnectionManagerError';

type WebSocketId = string | WebSocket;
type Connection = {id: ConnectionId, client: ExtendedWsClient};

@Injectable()
export class ConnectionManagerService implements ConnectionManagerInterface {
  private readonly hasher =  nodeHasher({
    alg: 'md5', // Use a fast algorithm like MD5 for ID generation
    coerce: false
  });
  private readonly clientToConnection: Collections.Dictionary<WebSocketId, Connection> = new Collections.Dictionary()
  private readonly connections: Collections.Dictionary<ConnectionId, Connection> = new Collections.Dictionary();
  registerClient(client: WebSocket): ConnectionId {
    validateHasRawAddress(client)
    const clientId = this.determineId(client)
    let connection = this.clientToConnection.getValue(clientId)
    if (connection) { return connection.id }
    const id = this.generateConnectionId();
    connection = {id, client}

    this.clientToConnection.setValue(clientId, connection);
    this.connections.setValue(id, connection);

    return id;
  }
  disconnectClient(client: ExtendedWsClient): ConnectionId | undefined {
    const clientId = this.determineId(client)
    const connectionId = this.clientToConnection.getValue(clientId)?.id;
    if (!connectionId) {
      return undefined;
    }
    this.removeConnection(connectionId)
    return connectionId;
  }

  removeConnection(connectionId: ConnectionId): void {
    const connection = this.connections.getValue(connectionId);
    if (!connection) {
      return;
    }

    const { client } = connection;
    if (client) {
      const clientId = this.determineId(client)
      this.clientToConnection.remove(clientId);
    }
    this.connections.remove(connectionId);
  }
  getConnection(connectionId: ConnectionId): Readonly<Connection> {
    const connection = this.connections.getValue(connectionId);
    if (!connection) {
      throw new ConnectionManagerError(`Connection ${connectionId} not found`);
    }
    return {...connection};
  }
  getConnectionId(client: WebSocket): ConnectionId {
    validateHasRawAddress(client)
    const clientId = this.determineId(client)
    let connection = this.clientToConnection.getValue(clientId)
    if (!connection) { throw new ConnectionManagerError(`ConnectionId not found for websocket with clientId=${clientId}`);}
    return connection.id

  }

  private getClient(connectionId: ConnectionId): WebSocket | undefined {
    return this.connections.getValue(connectionId)?.client
  }

  sendMessage(connectionId: ConnectionId, msg: ServerMessage): void {
    const client = this.getClient(connectionId);
    if (client?.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(msg));
    }
  }

  private generateConnectionId(): ConnectionId {
    return `conn-${Date.now()}-${Math.random().toString(36).substring(2, 9)}` as ConnectionId;
  }

  private determineId(client: ExtendedWsClient): WebSocketId {
    return this.hasher.hash(client.rawAddress)
  }
}

