import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis, {RedisOptions} from 'ioredis';
import {getLogger} from '../logging';

const logger = getLogger('RedisService');

@Injectable()
export class RedisService implements OnModuleDestroy {
  private redis: Redis;
  private subscriber: Redis;
  private readonly channelCallbacks = new Set<(channel: string, message: string) => void>();

  constructor() {
    const redisOptions = this.buildRedisOptions();
    const {host, port} = redisOptions
    // Main Redis client for regular operations
    this.redis = new Redis(redisOptions);
    // Separate subscriber client for pub/sub (required by Redis)
    this.subscriber = new Redis(redisOptions);

    this.redis.on('connect', () => {
      logger.info(`Connected to Redis at ${host}:${port}`);
    });

    this.redis.on('error', (error) => {
      logger.error(`Redis connection error: ${error.message}`, error.stack);
    });

    this.subscriber.on('connect', () => {
      logger.info(`Redis subscriber connected at ${host}:${port}`);
    });

    this.subscriber.on('error', (error) => {
      logger.error(`Redis subscriber error: ${error.message}`, error.stack);
    });
    this.subscriber.on('message', (channel, message) => {
      for (let callback of this.channelCallbacks) {
        callback(channel, message);
      }
    });
  }
  private buildRedisOptions(): RedisOptions {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = parseInt(process.env.REDIS_PORT || '6379', 10);
    const password = process.env.REDIS_PASSWORD;

    const redisOptions = {
      host,
      port,
      password,
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        logger.warn(`Redis connection retry attempt ${times}, delay ${delay}ms`);
        return delay;
      },
    };
    return redisOptions
  }

  onModuleDestroy() {
    this.redis.disconnect();
    this.subscriber.disconnect();
  }

  async get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  async set(key: string, value: string, ttl? : number): Promise<void> {
    if (ttl) {
      await this.redis.set(key, value, 'EX', ttl);
    } else {
      await this.redis.set(key, value);
    }
  }

  async hget(key: string, field: string): Promise<string | null> {
    return this.redis.hget(key, field);
  }

  async hset(key: string, value: object, ttl?: number): Promise<void> {
    await this.redis.hset(key, value);
    if (ttl) {
      await this.redis.expire(key, ttl);
    }
  }

  async exists(key: string): Promise<boolean> {
    return !!(await this.redis.exists(key));
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    return this.redis.hgetall(key);
  }

  async publish(channel: string, message: string): Promise<void> {
    try {
      await this.redis.publish(channel, message);
      logger.debug(`Published message to channel: ${channel}`);
    } catch (error) {
      throw new RedisServiceException(`Error publishing to channel ${channel}`, error);
    }
  }

  onMessage(this: RedisService ,callback: (channel: string, message: string) => void) {
    this.channelCallbacks.add(callback);
    return () => this.channelCallbacks.delete(callback)

  }

  async subscribeChannel(channel: string): Promise<void> {
    try {
      await this.subscriber.subscribe(channel);
      logger.info(`Subscribed to channel: ${channel}`);
    } catch (error) {
      throw new RedisServiceException(`Error subscribe to channel ${channel}`, error);
    }
  }

  async unsubscribe(channel: string): Promise<void> {
    await this.subscriber.unsubscribe(channel);
    logger.info(`Unsubscribed from pattern: ${channel}`);
  }

}

export class RedisServiceException extends Error {
  constructor(msg: string, cause?: unknown) {
    super(msg, {cause})
    this.name = 'RedisServiceException';
  }

}