import { WebSocketClient } from '../../infrastructure/websocket/WebSocketClient';
import { BoardRenderer } from './BoardRenderer';
import { InputHandler } from './InputHandler';
import {GameCode, PlayerSymbol,Client, Server, ServerMessage} from '@fusion-tic-tac-toe/shared';
import {getLogger} from '../../infrastructure/logging';

const logger = getLogger('GameClient')

export class GameClient {
  private client: WebSocketClient;
  private boardRenderer: BoardRenderer;
  private inputHandler: InputHandler;
  private gameCode: string | null = null;
  private playerSymbol: PlayerSymbol | null = null;
  private currentPlayer: PlayerSymbol | null = null;
  private gameFinished: boolean = false;

  constructor() {
    this.client = new WebSocketClient();
    this.boardRenderer = new BoardRenderer();
    this.inputHandler = new InputHandler();

    this.setupMessageHandlers();
    this.setupErrorHandlers();
  }

  async connect(url: string): Promise<void> {
    logger.info(`Connecting to ${url}...`);
    await this.client.connect(url);
    logger.info('Connected!');
  }

  async disconnect(): Promise<void> {
    await this.client.disconnect();
    this.inputHandler.close();
    logger.debug('Disconnected');
  }

  joinGame(gameCode: GameCode): void {
    if (!this.client.isConnected()) {
      logger.error('Not connected to server');
      return;
    }

    this.client.send({
      type: 'join',
      gameCode,
    });
  }

  private setupMessageHandlers(): void {
    this.client.onMessage((message: ServerMessage) => {
      logger.debug(()=>{return `Got Message to handle: ${JSON.stringify(message)}`})
      switch (message.type) {
        case "created":
          this.handleCreated(message);
          break
        case 'joined':
          this.handleJoinedMessage(message);
          break;
        case 'update':
          this.handleUpdateMessage(message);
          break;
        case 'win':
          this.handleWinMessage(message);
          break;
        case 'draw':
          this.handleDrawMessage(message);
          break;
        case 'error':
          this.handleErrorMessage(message);
          break;
      }
    });
  }

  private setupErrorHandlers(): void {
    this.client.onError((error: Event) => {
     logger.error("[WebSocket] Error event:", error?.type, error);
    });

    this.client.onClose(() => {
      console.log('Connection closed');
      process.exit(0);
    });
  }

  private handleCreated(message: string): void {}

  private handleJoinedMessage(message: Server.CreatedMessage): void {
    const game = message.game
    this.gameCode = game.gameCode;
    this.currentPlayer = game.currentPlayer ?? 'X';
    this.playerSymbol = message.playerSymbol;

    console.log(`\nGame ${this.gameCode} - You are player ${message.playerSymbol}`);
    console.log(`Status: ${game.status}`);
    console.log(`Current player: ${this.currentPlayer}\n`);

    // Display initial board
    this.boardRenderer.displayBoard(game.board);

    if (this.isMyTurn()) {
      this.promptForMove();
    } else {
      console.log("Waiting for opponent's move...");
    }
  }

  isMyTurn(): boolean {
    return !this.gameFinished && !!this.currentPlayer && this.currentPlayer === this.playerSymbol;
    }

  private handleUpdateMessage(message: Server.UpdateMessage): void {
    const game = message.game
    this.currentPlayer =game.currentPlayer;

    this.boardRenderer.displayBoard(game.board);

    if (this.isMyTurn()) {
      this.promptForMove();
    } else {
      console.log("Waiting for opponent's move...");
    }
  }

  private handleWinMessage(message: Server.GameResultMessage): void {
    this.gameFinished = true;
    const game = message.game
    console.log(`\n=== Game Over ===`);
    this.boardRenderer.displayBoard(game.board);

    if (game.result === this.playerSymbol) {
      console.log('🎉 You won!');
    } else {
      console.log(`😞 You lost! Winner: ${game.result}`);
    }
    console.log('');
  }

  private handleDrawMessage(message: Server.DrawMessage): void {
    this.gameFinished = true;

    console.log(`\n=== Game Over ===`);
    this.boardRenderer.displayBoard(message.game.board);
    console.log("🤝 It's a draw!");
    console.log('');
  }

  private handleErrorMessage(message: Server.ErrorMessage): void {
    console.error(`Error: ${message.message}`);
    if (this.isMyTurn()) {
      this.promptForMove();
    }
  }

  private promptForMove(): void {
    if (!this.gameCode || !this.playerSymbol || this.gameFinished) {
      return;
    }

    try {
      const { row, col } = await this.inputHandler.promptForMove(this.playerSymbol);

      // Validate we still have required data before sending
      if (!this.gameCode || !this.playerSymbol) {
        console.error('Game state lost, cannot send move');
        return;
      }

      const moveMessage: Client.MakeTurnMessage = {
        type: 'turn',
        gameCode: this.gameCode,
        row,
        col,
      };

      this.client.send(moveMessage);
      console.log(`Move sent: row=${row}, col=${col}`);
    } catch (error) {
      console.error('Error getting input:', error);
      // If there's an error, don't retry automatically to avoid infinite loops
    }
  }

    createGame() {
      if (!this.client.isConnected()) {
        console.error('Not connected to server');
        return;
      }

      this.client.send({
        type: 'create',
      });
    }
}
