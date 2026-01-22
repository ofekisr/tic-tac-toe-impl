import { NestFactory } from '@nestjs/core';
import { getAvailablePort } from './utils/port-selector';
import {buildNestService, getLogger} from './infrastructure/logging';

const logger = getLogger('bootstrap');
async function bootstrap() {
  logger.info(`Going to create an NestApplication`);
  const {AppModule} = await import('./presentation/app.module')
  const {SocketAdapter} = await import('./infrastructure/socket-adapter')
  const app = await NestFactory.create(AppModule, {logger: buildNestService()});
  app.useWebSocketAdapter(new SocketAdapter(app));
  const port = await getAvailablePort(3001);
  const serverId = process.env.SERVER_ID || `server-${port}`;
  await app.listen(port);
  logger.info(`Server ${serverId} is running on port ${port}`);
}

(async()=> await bootstrap())()
