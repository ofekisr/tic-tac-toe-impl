import {WsAdapter} from '@nestjs/platform-ws';
import {INestApplicationContext, Logger} from '@nestjs/common';
import {WebSocket} from 'ws';

export interface WsAdapterOptions {
  messageParser?: (data: any) => any;
}

export type RawAddressDetails = {
  remoteAddress: string;
  remotePort: number;
  localAddress?: string;
  localPort?: number;
  family?: string;
  url?: string;
};

export type ExtendedWsClient = WebSocket & { rawAddress: RawAddressDetails };

export function validateHasRawAddress(client: WebSocket): asserts client is ExtendedWsClient {
  if (!('rawAddress' in client) ) {
    throw new Error("No rawAddress found.");
  }
  validateRawAddress(client.rawAddress);
}

function validateRawAddress(rawAddress: any): asserts rawAddress is RawAddressDetails {
  if (typeof rawAddress !== 'object' || rawAddress === null) {
    throw new Error("rawAddress must be an object.");
  }
  if (typeof rawAddress.remoteAddress !== 'string') {
    throw new Error("rawAddress.remoteAddress is required and must be a string.");
  }
  if (typeof rawAddress.remotePort !== 'number') {
    throw new Error("rawAddress.remotePort is required and must be a number.");
  }
}

// The extended WebSocket instance will carry `rawAddress`
export class SocketAdapter extends WsAdapter {
  protected readonly logger = new Logger(SocketAdapter.name);

  constructor(
    appOrHttpServer?: INestApplicationContext | object,
    options?: WsAdapterOptions,
  ) {
    super(appOrHttpServer as any, options as any);
  }

  // Create a WS server and make sure every client gets `rawAddress` attached
  create(
    port: number,
    options?: Record<string, any> & {
      namespace?: string;
      server?: any;
      path?: string;
    },
  ): any {
    const wsServer = super.create(port as any, options as any);

    // Decorate connection events so each client contains raw address details
    if (wsServer && typeof wsServer.on === 'function') {
      wsServer.on('connection', (ws: ExtendedWsClient, req?: any) => {
        try {
          const socket = (req?.socket ?? req?.connection) as any;
          ws.rawAddress = {
            remoteAddress: socket?.remoteAddress,
            remotePort: socket?.remotePort,
            localAddress: socket?.localAddress,
            localPort: socket?.localPort,
            family: socket?.remoteFamily,
            url: req?.url,
          };
        } catch (err) {
          this.logger.warn(`Failed to attach raw address to WS client: ${err}`);
        }
      });
    }

    return wsServer;
  }
}

export class WebSocketAdapterException extends Error {}