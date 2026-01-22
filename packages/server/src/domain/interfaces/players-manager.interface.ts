import {ServerMessage, Player, PlayerSymbol, PlayerId} from '@fusion-tic-tac-toe/shared';
import {Optional} from 'utility-types';
import {ConnectionId} from './connection-manager.interface';

export interface PlayersManagerInterface {
    sendMessage(playerId: PlayerId, msg: ServerMessage): void
    removePlayer(playerId: PlayerId): Player | undefined
    register(player: Player): void
    getPlayer(connectionId: ConnectionId): Player
    getPlayers(gameCode: string): Optional<Record<PlayerSymbol, Player>>
}