import {Injectable} from '@nestjs/common';
import {ClientMessage, IResult, Return, schemas} from '@fusion-tic-tac-toe/shared';
import {getLogger} from '../../infrastructure/logging';
import {MessageParserError} from '../../domain/errors/MessageParserError';

const logger = getLogger('MessageParser');

@Injectable()
export class ClientMessageParser {
  parse(message: unknown): ClientMessage {
    try {
      return schemas.ClientMessageSchema.parse(message);
    } catch (e: unknown) {
      throw this.buildError(e);
    }
  }

  private buildError(e: unknown) {
    let errorMessage = 'Failed to parse message format';
    return new MessageParserError(errorMessage, e);
  }

  safeParse(message: unknown): IResult<ClientMessage> {
    const result = schemas.ClientMessageSchema.safeParse(message);
    return result.success ? Return.success(result.data) : Return.error(this.buildError(result.error))
  }
}

