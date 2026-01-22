import { ClientMessageParser } from '../application/services/message-parser.service';
import { Messages  } from '@fusion-tic-tac-toe/shared';
type JoinGameMessage = Messages.Client.JoinGameMessage
type MakeMoveMessage = Messages.Client.MakeMoveMessage

describe('MessageParser', () => {
  let parser: ClientMessageParser;

  beforeEach(() => {
    parser = new ClientMessageParser();
  });

  describe('parseMessage', () => {
    describe('null/undefined handling', () => {
      it('should reject null message', () => {
        expect(() => parser.parse(null)).toThrow();
      });

      it('should reject undefined message', () => {
        expect(() => parser.parse(undefined)).toThrow();
      });
    });

    describe('JSON parsing', () => {
      it('should parse valid JSON object', () => {
        const message = { type: 'join', gameCode: 'ABC123' };
        const result = parser.parse(message);

        expect(result).toEqual({ type: 'join', gameCode: 'ABC123' });
      });

      it('should reject string input (not a parsed object)', () => {
        expect(() => parser.parse('{ "type": "join", "gameCode": "ABC123" }')).toThrow();
      });
    });

    describe('message type validation', () => {
      it('should reject message without type field', () => {
        expect(() => parser.parse({ gameCode: 'ABC123' })).toThrow();
      });

      it('should reject message with invalid type', () => {
        expect(() => parser.parse({ type: 'invalid', gameCode: 'ABC123' })).toThrow();
      });
    });

    describe('JoinGameMessage validation', () => {
      it('should accept valid JoinGameMessage', () => {
        const message = { type: 'join', gameCode: 'ABC123' };
        const result = parser.parse(message);

        expect(result).toEqual({ type: 'join', gameCode: 'ABC123' } as JoinGameMessage);
      });

      it('should reject JoinGameMessage without gameCode', () => {
        expect(() => parser.parse({ type: 'join' })).toThrow();
      });

      it('should reject JoinGameMessage with non-string gameCode', () => {
        expect(() => parser.parse({ type: 'join', gameCode: 123 })).toThrow();
      });
    });

    describe('MakeMoveMessage validation', () => {
      it('should accept valid MakeMoveMessage', () => {
        const message = { type: 'move', gameCode: 'ABC123', row: 0, col: 1 };
        const result = parser.parse(message);

        expect(result).toEqual({
          type: 'move',
          gameCode: 'ABC123',
          row: 0,
          col: 1,
        } as MakeMoveMessage);
      });

      it('should reject MakeMoveMessage without gameCode', () => {
        expect(() => parser.parse({ type: 'move', row: 0, col: 1 })).toThrow();
      });

      it('should reject MakeMoveMessage with non-string gameCode', () => {
        expect(() =>
          parser.parse({ type: 'move', gameCode: 123, row: 0, col: 1 })
        ).toThrow();
      });

      it('should reject MakeMoveMessage without row', () => {
        expect(() => parser.parse({ type: 'move', gameCode: 'ABC123', col: 1 })).toThrow();
      });

      it('should reject MakeMoveMessage with non-number row', () => {
        expect(() =>
          parser.parse({ type: 'move', gameCode: 'ABC123', row: '0', col: 1 })
        ).toThrow();
      });

      it('should reject MakeMoveMessage without col', () => {
        expect(() => parser.parse({ type: 'move', gameCode: 'ABC123', row: 0 })).toThrow();
      });

      it('should reject MakeMoveMessage with non-number col', () => {
        expect(() =>
          parser.parse({ type: 'move', gameCode: 'ABC123', row: 0, col: '1' })
        ).toThrow();
      });
    });

    describe('edge cases', () => {
      it('should handle empty object', () => {
        expect(() => parser.parse({})).toThrow();
      });

      it('should handle object with extra fields', () => {
        const message = { type: 'join', gameCode: 'ABC123', extraField: 'ignored' };
        const result = parser.parse(message);

        expect(result.type).toBe('join');
        expect((result as JoinGameMessage).gameCode).toBe('ABC123');
      });
    });
  });
});
