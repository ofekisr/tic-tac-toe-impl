import {ClientMessage, ServerMessage, guards, schemas} from '@fusion-tic-tac-toe/shared';
import { Logger } from './LoggerUtility';
const logger = Logger.build()

const messageSchema = schemas.ServerMessageSchema

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private messageHandlers: Array<(message: ServerMessage) => void> = [];
  private errorHandlers: Array<(error: Event) => void> = [];
  private closeHandlers: Array<() => void> = [];

  async connect(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(url);

        this.ws.addEventListener('open', () => {
          resolve();
        });

        this.ws.addEventListener('error', (event: Event) => {
          this.errorHandlers.forEach((handler) => handler(event));
          reject(event);
        });

        this.ws.addEventListener('close', () => {
          this.closeHandlers.forEach((handler) => handler());
        });

        this.ws.addEventListener('message', (event: MessageEvent) => {
          try {
            const message = JSON.parse(event.data);

            if (guards.isServerMessage(message)) {
              this.messageHandlers.forEach((handler) => handler(message));
            } else {
              console.error('Invalid server message received:', message);
            }
          } catch (error) {
            console.error('Error parsing message:', error);
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  async disconnect(): Promise<void> {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(message: ClientMessage): void {
    const serializedMessage = JSON.stringify({event: "player_messages", data: message});
    logger.debug(JSON.stringify(serializedMessage));
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    this.ws.send(serializedMessage);
  }

  onMessage(handler: (message: ServerMessage) => void): void {
    this.messageHandlers.push(handler);
  }


  onError(handler: (error: Event) => void): void {
    this.errorHandlers.push(handler);
  }


  onClose(handler: () => void): void {
    this.closeHandlers.push(handler);
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}
