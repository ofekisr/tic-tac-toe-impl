import {Optional} from 'utility-types';
import * as Collections from 'typescript-collections';
import {Inject, Injectable} from '@nestjs/common';
import {GameCode, Player, PlayerId, PlayerSymbol, ServerMessage} from '@fusion-tic-tac-toe/shared';
import {PlayersManagerInterface} from '../../domain/interfaces/players-manager.interface';
import {Connection, ConnectionId, ConnectionManagerInterface} from '../../domain/interfaces/connection-manager.interface';
import {PlayersManagerError} from '../../domain/errors/PlayersManagerError';
import {GameSessionError} from '../../domain/entities/gameSession';

@Injectable()
export class PlayersManagerService implements PlayersManagerInterface {
    private readonly gameToPlayers: Collections.Dictionary<GameCode, Set<Player>> = new Collections.Dictionary<GameCode, Set<Player>>();
    private readonly players: Collections.Dictionary<PlayerId, Player> = new Collections.Dictionary<PlayerId, Player>();

    constructor(
        @Inject('ConnectionManagerInterface')
        private readonly connectionManager: ConnectionManagerInterface
    ) {
    }

    sendMessage(playerId: PlayerId, msg: ServerMessage): void {
        const connectionId = this.toConnectionId(playerId);
        this.connectionManager.sendMessage(connectionId, msg);
    }

    register(player: Player): void {
        const {id, gameCode} = player
        if (!this.gameToPlayers.containsKey(gameCode)) {
            this.gameToPlayers.setValue(gameCode, new Set());
        }
        this.gameToPlayers.getValue(gameCode)!.add(player);
        this.players.setValue(id, player);
    }

    getPlayers(gameCode: GameCode): Optional<Record<PlayerSymbol, Player>> {
        const solution: Optional<Record<PlayerSymbol, Player>> = {}
        const players = Array.from(this.gameToPlayers.getValue(gameCode) ?? new Set<Player>())
        for (let player of players) {
            solution[player.playerSymbol] = player
        }
        return solution
    }

    getPlayer(playerId: PlayerId): Readonly<Player> {
        const player = this.players.getValue(playerId);
        if (!player) {
            throw new GameSessionError(`Player ${playerId} not found`);
        }
        return player;
    }

    removePlayer(playerId: PlayerId): Player | undefined {
        const player = this.players.remove(playerId);
        const gameCode = player?.gameCode;
        if (gameCode) {
            const removed = this.gameToPlayers.getValue(gameCode)?.delete(player)
            if (removed && this.gameToPlayers.getValue(gameCode)?.size === 0) {
                this.gameToPlayers.remove(gameCode);
            }
        }
        return player
    }

    private toConnectionId(playerId: PlayerId): ConnectionId {
        return String(playerId) as ConnectionId
    }
}
