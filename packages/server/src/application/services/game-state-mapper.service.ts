import {Injectable} from '@nestjs/common';
import {ProcessResult} from '../../domain/interfaces/client-message-processor.interface';
import {GameState, Player, Server, ServerMessage, guards} from '@fusion-tic-tac-toe/shared';
import {GameStateMapperInterface} from '../../domain/interfaces/game-state-mapper.interface';

@Injectable()
export class GameStateMapperService implements GameStateMapperInterface {
    map(state: ProcessResult): ServerMessage {
        const {type, player, game} = state;
        switch (type) {
            case 'Created':
                return this.mapCreated(player, game);
            case 'Joined':
                return this.mapJoined(player, game);
            case 'Updated':
                return this.mapUpdated(player, game);
        }
    }

    mapCreated(player: Player, game: GameState): Server.CreatedMessage {
        guards.validateIsWaiting(game)
        return {
            type: 'created',
            game,
            playerSymbol: player.playerSymbol,
        }
    }

    mapJoined(player: Player, game: GameState): Server.JoinedMessage {
        guards.validateIsPlaying(game)
        return {
            type: 'joined',
            game,
            playerSymbol: player.playerSymbol,
        }
    }

    mapUpdated(player: Player, game: GameState): Server.UpdateMessage {
        guards.validateIsUpdatable(game)
        return {
            type: 'update',
            game,
            playerSymbol: player.playerSymbol,

        }
    }

}