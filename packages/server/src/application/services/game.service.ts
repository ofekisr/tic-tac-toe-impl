import {Inject, Injectable} from '@nestjs/common';
import {constants, guards, GameTurn, Player, PlayerId, GameState, GameCode} from '@fusion-tic-tac-toe/shared';
import {GameBuilderInterface} from '../../domain/interfaces/game-builder.interface';
import {GameRepositoryInterface} from '../../domain/interfaces/game-repository.interface';
import {GameServiceInterface, ServiceResult} from '../../domain/interfaces/game-service.interface';
import {GameSessionInterface} from '../../domain/interfaces/game-session.interface';
import {SyncingGameServiceInterface} from '../../domain/interfaces/syncing-game-service.interface';
import {PlayersManagerInterface} from '../../domain/interfaces/players-manager.interface';
import {GameNotFoundError} from '../../domain/errors/GameNotFoundError';
import {GameCodeGenerator} from '../../utils/GameCodeGenerator';
import {SyncEvent} from '../../infrastructure/sync-message.types';
import {ConnectionId} from '../../domain/interfaces/connection-manager.interface';
import {getLogger} from '../../infrastructure/logging';

const logger = getLogger('GameService');

@Injectable()
export class GameService implements GameServiceInterface {
    constructor(
        @Inject('GameRepositoryInterface')
        private readonly gameRepository: GameRepositoryInterface,
        @Inject('PlayersManagerInterface')
        private readonly playersManager: PlayersManagerInterface,
        @Inject('GameBuilderInterface')
        private readonly gameBuilder: GameBuilderInterface,
        @Inject('SyncingGameServiceInterface')
        private readonly syncService: SyncingGameServiceInterface
    ) {}

    async disconnect(playerId: PlayerId): Promise<void> {
        try {
            const player = this.playersManager.removePlayer(playerId)
            if (player) {
                if (player?.gameCode) {
                    let game = await this.gameRepository.findByCode(player.gameCode);
                    if (game) {
                        game.status = 'error';
                        game.players[player.playerSymbol] = undefined;
                        await this.syncService.publishUpdate(game, 'player-left')
                        await this.gameRepository.store(game)
                    }
                }
            }
            this
        } catch (error) {
            logger.error(error)
        }


    }

    async createGame(connectionId: ConnectionId): Promise<ServiceResult> {
        logger.info(`Creating new game for player (connectionId): ${connectionId}`);
        const game = await this.buildGame();
        const player = this.createPlayer(connectionId, game);
        const state = game.getState();
        guards.validateIsWaiting(state);
        await this.gameRepository.store(state);
        await this.syncService.subscribe(state.gameCode)
        return { player, game: state, isPlayerNotified: false };
    }

    async joinGame(connectionId: ConnectionId, gameCode: string): Promise<ServiceResult> {
        logger.info(`Joining game: gameCode=${gameCode}, connectionId=${connectionId}`);
        const game = await this.getGame(gameCode);
        const player = this.createPlayer(connectionId, game);
        const state = game.getState();
        guards.validateIsPlaying(state);
        await this.gameRepository.store(state);
        await this.syncService.publishUpdate(state, "player-joined");
        await this.syncService.subscribe(state.gameCode)
        return { player, game: state, isPlayerNotified: false };
    }

    async makeTurn(player: Player, move: GameTurn): Promise<ServiceResult> {
        const game = await this.getGame(player.gameCode);
        const state = game.makeTurn(move)
        let eventName: SyncEvent;
        if (state.status === constants.GAME_STATUS.enum.playing) {
            guards.validateIsPlaying(state);
            eventName = 'game-update'
        } else {
            guards.validateIsFinished(state);
            eventName = 'game-end'
        }
        await this.gameRepository.store(state);
        await this.syncService.publishUpdate(state, eventName);
        return { player, game: state, isPlayerNotified: true };
    }

    private createPlayer(connectionId: ConnectionId, game: GameSessionInterface): Player  {
        const playerId = this.toPlayerId(connectionId);
        const player = game.addPlayer(playerId);
        this.playersManager.register(player);
        return player;
    }

    toPlayerId(connectionId: ConnectionId): PlayerId {
        return String(connectionId) as PlayerId;
    }

    private async buildGame() {
        const gameCode = await this.generateUniqueGameCode()
        return this.gameBuilder.buildNew(gameCode)
    }

    private async getGame(gameCode: string): Promise<GameSessionInterface> {
        const game = await this.getGameState(gameCode);
        return this.gameBuilder.build(game)
    }

    private async getGameState(gameCode: string) {
        const game = await this.gameRepository.findByCode(gameCode);
        if (!game) {
            logger.warn(`Game not found: gameCode=${gameCode}`);
            throw new GameNotFoundError(gameCode);
        }
        return game;
    }

    private async generateUniqueGameCode(): Promise<GameCode> {
        for (let attempt = 0 ; attempt < constants.MAX_RETRIES ; attempt++) {
            const code = GameCodeGenerator.generate();
            const exists = await this.gameRepository.exists(code);
            if (!exists) {
                return code;
            }
        }
        throw new Error(
            `Failed to generate unique game code after ${constants.MAX_RETRIES} attempts`
        );
    }
}
