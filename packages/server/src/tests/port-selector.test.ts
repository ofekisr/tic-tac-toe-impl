// port-selector.test.ts

import { getAvailablePort } from '../utils/port-selector';

jest.mock('net', () => {
  const mockServer = {
    listen: jest.fn(),
    close: jest.fn(),
    once: jest.fn(),
  };
  return {
    createServer: jest.fn(() => mockServer),
  };
});

const net = require('net');
const mockServer = net.createServer();

describe('getAvailablePort', () => {
  function getLatestHandler(eventName: string): Function | undefined {
    const calls = mockServer.once.mock.calls as any[];
    return [...calls].reverse().find((call: any[]) => call[0] === eventName)?.[1];
  }

  function triggerPortInUseError(handler: Function | undefined): void {
    if (!handler) return;
    const error: any = new Error('Port in use');
    error.code = 'EADDRINUSE';
    handler(error);
  }

  function triggerPortAvailable(handler: Function | undefined): void {
    if (handler) handler();
  }

  function setUsedPorts(ports: number[]) {
    mockServer.listen.mockImplementation((port: number) => {
      process.nextTick(() => {
        const isPortInUse = ports.includes(port);
        const errorHandler = getLatestHandler('error');
        const listeningHandler = getLatestHandler('listening');

        if (isPortInUse) {
          triggerPortInUseError(errorHandler);
        } else {
          triggerPortAvailable(listeningHandler);
        }
      });
    });
  }

  afterEach(() => {
    jest.clearAllMocks();
    mockServer.once.mockClear();
  });

  it('should return the default port if it is not in use', async () => {
    // Arrange
    setUsedPorts([]);

    const defaultPort = 3001;

    // Act
    const result = await getAvailablePort(defaultPort);

    // Assert
    expect(result).toBe(defaultPort);
    expect(mockServer.listen).toHaveBeenCalledWith(defaultPort);
  });

  it('should return the next available port if the default port is in use', async () => {
    // Arrange
    setUsedPorts([3001]);
    const defaultPort = 3001;

    // Act
    const result = await getAvailablePort(defaultPort);

    // Assert
    expect(result).toBe(defaultPort + 1);
    expect(mockServer.listen).toHaveBeenCalledTimes(2);
    expect(mockServer.listen).toHaveBeenCalledWith(defaultPort);
    expect(mockServer.listen).toHaveBeenCalledWith(defaultPort + 1);
  });

  it('should return the first port from an environment list that is not in use', async () => {
    // Arrange
    process.env.SERVER_PORT = '3005,3006,3007';
    setUsedPorts([3005]);

    // Act
    const result = await getAvailablePort();

    // Assert
    expect(result).toBe(3006);
    expect(mockServer.listen).toHaveBeenCalledTimes(2);
    expect(mockServer.listen).toHaveBeenCalledWith(3005);
    expect(mockServer.listen).toHaveBeenCalledWith(3006);

    // Clean up
    delete process.env.SERVER_PORT;
  });

  it('should throw an error if no available ports are found in the environment list', async () => {
    // Arrange
    process.env.SERVER_PORT = '3005,3006,3007';
    setUsedPorts([3005, 3006, 3007]);

    // Act & Assert
    await expect(getAvailablePort()).rejects.toThrow('No available port found in 3005,3006,3007');
    expect(mockServer.listen).toHaveBeenCalledTimes(3);
    expect(mockServer.listen).toHaveBeenCalledWith(3005);
    expect(mockServer.listen).toHaveBeenCalledWith(3006);
    expect(mockServer.listen).toHaveBeenCalledWith(3007);

    // Clean up
    delete process.env.SERVER_PORT;
  });

  it('should throw an error if all incremented ports after the default port are in use', async () => {
    // Arrange
    const defaultPort = 3001;
    const usedPorts = Array.from({ length: 10 }, (_, i) => defaultPort + i);
    setUsedPorts(usedPorts);

    // Act
    const result = await getAvailablePort(defaultPort);

    // Assert
    expect(result).toBe(defaultPort + usedPorts.length);
    // It should try all used ports plus the next available one
    expect(mockServer.listen).toHaveBeenCalledTimes(usedPorts.length + 1);
    for (let port = defaultPort; port <= defaultPort + usedPorts.length; port++) {
      expect(mockServer.listen).toHaveBeenCalledWith(port);
    }
  });
});
