import { ConnectionManagerService } from '../application/services/connection-manager.service';

describe('ConnectionManagerService', () => {
  let connectionManager: ConnectionManagerService;

  beforeEach(() => {
    connectionManager = new ConnectionManagerService();
  });

  describe('registerConnection', () => {
    it('should register a connection with game code and player symbol', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      const connection = connectionManager.getPlayer('conn1')
      expect(connection?.gameCode).toBe('ABC123');
      expect(connection?.playerSymbol).toBe('X');
    });

    it('should allow multiple connections for the same game', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      connectionManager.register('conn2', 'ABC123', 'O');

      const connections = connectionManager.getPlayers('ABC123');
      expect(connections).toContain('conn1');
      expect(connections).toContain('conn2');
      expect(connections.length).toBe(2);
    });

    it('should update connection if re-registered with different game', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      connectionManager.register('conn1', 'XYZ789', 'O');
      expect(connection?.gameCode).toBe('ABC123');
      expect(connection?.playerSymbol).toBe('X');
      expect(connectionManager.getGameCode('conn1')).toBe('XYZ789');
      expect(connectionManager.getPlayerSymbol('conn1')).toBe('O');
      expect(connectionManager.getPlayers('ABC123')).not.toContain('conn1');
      expect(connectionManager.getPlayers('XYZ789')).toContain('conn1');
    });
  });

  describe('getGameCode', () => {
    it('should return game code for registered connection', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      expect(connectionManager.getGameCode('conn1')).toBe('ABC123');
    });

    it('should return undefined for unregistered connection', () => {
      expect(connectionManager.getGameCode('unknown')).toBeUndefined();
    });
  });

  describe('getPlayerSymbol', () => {
    it('should return player symbol for registered connection', () => {
      connectionManager.register('conn1', 'ABC123', 'O');
      expect(connectionManager.getPlayerSymbol('conn1')).toBe('O');
    });

    it('should return undefined for unregistered connection', () => {
      expect(connectionManager.getPlayerSymbol('unknown')).toBeUndefined();
    });
  });

  describe('removeConnection', () => {
    it('should remove connection from all mappings', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      connectionManager.removeConnection('conn1');

      expect(connectionManager.getGameCode('conn1')).toBeUndefined();
      expect(connectionManager.getPlayerSymbol('conn1')).toBeUndefined();
      expect(connectionManager.getPlayers('ABC123')).not.toContain('conn1');
    });

    it('should clean up empty game entry when last connection removed', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      connectionManager.removeConnection('conn1');

      expect(connectionManager.getPlayers('ABC123')).toEqual([]);
    });

    it('should not affect other connections in the same game', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      connectionManager.register('conn2', 'ABC123', 'O');
      connectionManager.removeConnection('conn1');

      expect(connectionManager.getGameCode('conn2')).toBe('ABC123');
      expect(connectionManager.getPlayers('ABC123')).toContain('conn2');
      expect(connectionManager.getPlayers('ABC123')).not.toContain('conn1');
    });
  });

  describe('getConnectionsByGameCode', () => {
    it('should return all connection IDs for a game', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      connectionManager.register('conn2', 'ABC123', 'O');
      connectionManager.register('conn3', 'XYZ789', 'X');

      const connections = connectionManager.getPlayers('ABC123');
      expect(connections).toHaveLength(2);
      expect(connections).toContain('conn1');
      expect(connections).toContain('conn2');
    });

    it('should return empty array for game with no connections', () => {
      expect(connectionManager.getPlayers('UNKNOWN')).toEqual([]);
    });
  });

  describe('removeConnectionFromGame', () => {
    it('should remove connection if it matches the game code', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      connectionManager.removePlayer('conn1', 'ABC123');

      expect(connectionManager.getGameCode('conn1')).toBeUndefined();
    });

    it('should not remove connection if game code does not match', () => {
      connectionManager.register('conn1', 'ABC123', 'X');
      connectionManager.removePlayer('conn1', 'XYZ789');

      expect(connectionManager.getGameCode('conn1')).toBe('ABC123');
    });

    it('should not remove connection if connection is not registered', () => {
      expect(() => {
        connectionManager.removePlayer('unknown', 'ABC123');
      }).not.toThrow();
    });
  });
});
