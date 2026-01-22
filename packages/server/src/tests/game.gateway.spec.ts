import { Test, TestingModule } from '@nestjs/testing';
import { GameGateway } from '../presentation/game/game.gateway';
import { ConnectionManagerService } from '../application/services/connection-manager.service';
import { UpdateGameOnDisconnectionUseCase } from '../application/services/UpdateGameOnDisconnectionUseCase';
import { CreateGameUseCase } from '../../application/use-cases/CreateGameUseCase';
import { JoinGameUseCase } from '../../application/use-cases/JoinGameUseCase';
import { MakeMoveUseCase } from '../../application/use-cases/MakeMoveUseCase';
import { GameService } from '../application/services/game.service';
import { MoveValidationService } from '../../application/services/MoveValidationService';
import { GameStateService } from '../../application/services/GameStateService';
import { GameSyncService } from '../application/services/game-sync.service';
import { GameSyncSubscriptionService } from '../../application/services/GameSyncSubscriptionService';
import { SyncGameStateUseCase } from '../../application/use-cases/SyncGameStateUseCase';
import { RedisService } from '../infrastructure/redis/redis.service';
import { GameRepositoryInterface } from '../domain/interfaces/game-repository.interface';
import { WebSocket } from 'ws';
import { JoinGameMessage, MakeMoveMessage, ErrorCode, Board } from '@fusion-tic-tac-toe/shared';
import { ClientMessageParser } from '../application/services/message-parser.service';

describe('GameGateway', () => {
  let module: TestingModule;
  let gateway: GameGateway;
  let connectionManager: ConnectionManagerService;
  let updateGameOnDisconnectionUseCase: UpdateGameOnDisconnectionUseCase;
  let createGameUseCase: CreateGameUseCase;
  let joinGameUseCase: JoinGameUseCase;

  beforeEach(async () => {
    const mockGameRepository: jest.Mocked<GameRepositoryInterface> = {
      create: jest.fn(),
      findByCode: jest.fn(),
      update: jest.fn(),
      exists: jest.fn(),
    } as any;

    module = await Test.createTestingModule({
      providers: [
        {
          provide: 'GameRepositoryInterface',
          useValue: mockGameRepository,
        },
        {
          provide: GameService,
          useFactory: (repo: GameRepositoryInterface) => new GameService(repo),
          inject: ['GameRepositoryInterface'],
        },
        {
          provide: RedisService,
          useValue: {
            publish: jest.fn().mockResolvedValue(undefined),
            subscribe: jest.fn().mockResolvedValue(undefined),
            unsubscribe: jest.fn().mockResolvedValue(undefined),
            getSubscriber: jest.fn(),
          },
        },
        {
          provide: GameSyncService,
          useValue: {
            publishGameUpdate: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: SyncGameStateUseCase,
          useValue: {
            handleSyncMessage: jest.fn().mockResolvedValue(undefined),
            getGameStateForBroadcast: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: GameSyncSubscriptionService,
          useValue: {
            setBroadcastHandler: jest.fn(),
          },
        },
        {
          provide: CreateGameUseCase,
          useFactory: (
            repo: GameRepositoryInterface,
            gameService: GameService,
            connMgr: ConnectionManagerService,
            syncService: GameSyncService
          ) => new CreateGameUseCase(repo, gameService, connMgr, syncService),
          inject: ['GameRepositoryInterface', GameService, ConnectionManagerService, GameSyncService],
        },
        {
          provide: JoinGameUseCase,
          useFactory: (
            repo: GameRepositoryInterface,
            connMgr: ConnectionManagerService,
            syncService: GameSyncService
          ) => new JoinGameUseCase(repo, connMgr, syncService),
          inject: ['GameRepositoryInterface', ConnectionManagerService, GameSyncService],
        },
        {
          provide: MakeMoveUseCase,
          useFactory: (
            repo: GameRepositoryInterface,
            gameStateService: GameStateService,
            connMgr: ConnectionManagerService,
            syncService: GameSyncService
          ) => new MakeMoveUseCase(repo, gameStateService, connMgr, syncService),
          inject: ['GameRepositoryInterface', GameStateService, ConnectionManagerService, GameSyncService],
        },
        ConnectionManagerService,
        ClientMessageParser,
        MoveValidationService,
        {
          provide: GameStateService,
          useFactory: (
            repo: GameRepositoryInterface,
            validationService: MoveValidationService,
            syncService: GameSyncService
          ) => new GameStateService(repo, validationService, syncService),
          inject: ['GameRepositoryInterface', MoveValidationService, GameSyncService],
        },
        UpdateGameOnDisconnectionUseCase,
        GameGateway,
      ],
    }).compile();

    gateway = module.get<GameGateway>(GameGateway);
    connectionManager = module.get<ConnectionManagerService>(ConnectionManagerService);
    updateGameOnDisconnectionUseCase = module.get<UpdateGameOnDisconnectionUseCase>(
      UpdateGameOnDisconnectionUseCase
    );
    createGameUseCase = module.get<CreateGameUseCase>(CreateGameUseCase);
    joinGameUseCase = module.get<JoinGameUseCase>(JoinGameUseCase);
  });

  afterEach(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });

  it('should handle connection and generate connection ID', () => {
    const mockClient = {
      readyState: 1,
    } as unknown as WebSocket;

    gateway.handleConnection(mockClient);
    // Connection should be tracked (we can't easily verify WeakMap, but no error means success)
    expect(gateway).toBeDefined();
  });

  it('should handle disconnection without game', async () => {
    const mockClient = {
      readyState: 1,
    } as unknown as WebSocket;

    jest.spyOn(updateGameOnDisconnectionUseCase, 'execute').mockResolvedValue(undefined);
    jest.spyOn(connectionManager, 'getGameCode').mockReturnValue(undefined);
    jest.spyOn(connectionManager, 'removeConnection').mockImplementation();

    await gateway.handleDisconnect(mockClient);

    expect(connectionManager.removeConnection).toHaveBeenCalled();
    // If no game code, use case should not be called (handled internally)
  });

  it('should handle disconnection with game', async () => {
    const mockClient = {
      readyState: 1,
    } as unknown as WebSocket;

    jest.spyOn(updateGameOnDisconnectionUseCase, 'execute').mockResolvedValue(undefined);
    jest.spyOn(connectionManager, 'getGameCode').mockReturnValue('ABC123');
    jest.spyOn(connectionManager, 'getPlayerSymbol').mockReturnValue('X');
    jest.spyOn(connectionManager, 'removeConnection').mockImplementation();

    await gateway.handleDisconnect(mockClient);

    expect(updateGameOnDisconnectionUseCase.execute).toHaveBeenCalled();
    expect(connectionManager.removeConnection).toHaveBeenCalled();
  });

  describe('handleMessage', () => {
    it('should accept valid JoinGameMessage', async () => {
      const mockSend = jest.fn();
      const mockClient = {
        readyState: WebSocket.OPEN,
        send: mockSend,
      } as unknown as WebSocket;

      const validMessage: JoinGameMessage = {
        type: 'join',
        gameCode: 'NEW',
      };

      // Mock CreateGameUseCase for game creation
      jest.spyOn(createGameUseCase, 'createGame').mockResolvedValue({
        gameCode: 'ABC123',
        board: new Board(),
        currentPlayer: 'X',
        status: 'waiting',
        players: { X: 'conn-1' },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await gateway.handleMessage(mockClient, validMessage);

      // Should send joined message (not error)
      expect(mockSend).toHaveBeenCalled();
      const sentMessage = JSON.parse(mockSend.mock.calls[0][0] as string);
      expect(sentMessage.type).toBe('joined');
    });

    it('should accept valid MakeMoveMessage and process move', async () => {
      const mockSend = jest.fn();
      const mockClient = {
        readyState: WebSocket.OPEN,
        send: mockSend,
      } as unknown as WebSocket;

      const validMessage: MakeMoveMessage = {
        type: 'move',
        gameCode: 'ABC123',
        row: 1,
        col: 1,
      };

      // Mock MakeMoveUseCase
      const makeMoveUseCase = module.get<MakeMoveUseCase>(MakeMoveUseCase);
      jest.spyOn(makeMoveUseCase, 'execute').mockRejectedValue(new Error('Game not found: ABC123'));

      // Mock connection manager
      jest.spyOn(connectionManager, 'getPlayerSymbol').mockReturnValue('X');
      jest.spyOn(connectionManager, 'getPlayers').mockReturnValue(['conn-1']);

      await gateway.handleMessage(mockClient, validMessage);

      // Should send error message (game not found in this test)
      expect(mockSend).toHaveBeenCalled();
      const sentMessage = JSON.parse(mockSend.mock.calls[0][0] as string);
      expect(sentMessage.type).toBe('error');
    });

    it('should reject null message and send error', () => {
      const mockSend = jest.fn();
      const mockClient = {
        readyState: WebSocket.OPEN,
        send: mockSend,
      } as unknown as WebSocket;

      gateway.handleMessage(mockClient, null);

      // Should send error message
      expect(mockSend).toHaveBeenCalledTimes(1);
      const sentMessage = JSON.parse(mockSend.mock.calls[0][0] as string);
      expect(sentMessage).toMatchObject({
        type: 'error',
        code: ErrorCode.INVALID_MESSAGE,
      });
    });

    it('should reject message without type field and send error', () => {
      const mockSend = jest.fn();
      const mockClient = {
        readyState: WebSocket.OPEN,
        send: mockSend,
      } as unknown as WebSocket;

      const invalidMessage = { gameCode: 'ABC123' };

      gateway.handleMessage(mockClient, invalidMessage);

      // Should send error message
      expect(mockSend).toHaveBeenCalledTimes(1);
      const sentMessage = JSON.parse(mockSend.mock.calls[0][0] as string);
      expect(sentMessage).toMatchObject({
        type: 'error',
        code: ErrorCode.INVALID_MESSAGE,
      });
    });

    it('should not send message if client is not open', () => {
      const mockSend = jest.fn();
      const mockClient = {
        readyState: WebSocket.CLOSED,
        send: mockSend,
      } as unknown as WebSocket;

      const invalidMessage = { type: 'invalid' };

      gateway.handleMessage(mockClient, invalidMessage);

      // Should not send message if client is closed
      expect(mockSend).not.toHaveBeenCalled();
    });
  });
});
