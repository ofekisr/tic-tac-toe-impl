import * as net from 'net';

/**
 * Parses SERVER_PORT environment variable and returns the first available port
 * If ports is a list (comma-separated), returns the first unused port from the list
 * If ports is a single value, increments until an unused port is found
 *
 * @param defaultPort - Default port to use if SERVER_PORT is not set (default: 3001)
 * @returns The first available port
 */
export async function getAvailablePort(defaultPort: number = 3001): Promise<number> {
  const serverPortEnv = getFromEnv();
  const ports = getPortsIterator(serverPortEnv, defaultPort);
  for (const port of ports) {
    if (!(await isPortInUse(port))) {
      return port;
    }
  }
  throw new Error(`No available port found in ${serverPortEnv}`);
}

async function isPortInUse(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        resolve(true);
      } else {
        resolve(false);
      }
    });

    server.once('listening', () => {
      server.close();
      resolve(false);
    });

    server.listen(port);
  });
}

function getFromEnv() {
  return (
    process.env.SERVER_PORT ?? process.env.PORT ?? process.env.SERVER_PORTS ?? process.env.PORTS
  );
}

function getPortsIterator(serverPortEnv: string | undefined, defaultPort: number) {
  const seedPort = detectSeedPort(serverPortEnv, defaultPort);
  return myGenerator(seedPort);
}

function detectSeedPort(serverPortEnv: string | undefined, defaultPort: number): number | number[] {
  if (!serverPortEnv) return defaultPort;
  if (!isNaN(Number(serverPortEnv))) return Number(serverPortEnv);
  try {
    if (serverPortEnv.startsWith('[') && serverPortEnv.endsWith(']')) {
      return JSON.parse(serverPortEnv);
    }
    return serverPortEnv.split(/,\s*|\s+/).map((port) => parseInt(port));
  } catch {
    return defaultPort;
  }
}

function* myGenerator(ports: number[] | number): Generator<number> {
  if (Array.isArray(ports)) {
    for (const item of ports) {
      yield item;
    }
  } else {
    let currentPort = ports;
    while (true) {
      yield currentPort;
      currentPort++;
    }
  }
}

export default getAvailablePort;
