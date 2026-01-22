import {LoggerService} from '@nestjs/common';
import * as winston from 'winston';

export class WinstonLoggerService implements LoggerService {
    private context?: string;

    constructor(private readonly logger: winston.Logger) {
    }

    public setContext(context: string) {
        this.context = context;
    }

    public log(message: any, context?: string): any {
        this.logger.info(message, {context});
    }

    public fatal(message: any, trace?: string, context?: string): any {
        return this._error('fatal', message, trace, context);
    }

    public error(message: any, trace?: string, context?: string): any {
        return this._error('error', message, trace, context);
    }

    private _error(level: 'error' | 'fatal', message: any, trace?: string, context?: string): any {
        context = context || this.context;

        if (message instanceof Error) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const {message: msg, name, stack, ...meta} = message;

            return this.logger.log({level, message: msg, context, stack: [trace || stack], error: message, ...meta});
        }

        if (!!message && 'object' === typeof message) {
            const {message: msg, ...meta} = message;

            return this.logger.log({level, message: msg, context, stack: [trace], ...meta});
        }

        return this.logger.log({level, message, context, stack: [trace]});

    }

    public warn(message: any, context?: string): any {
        return this._log('warn', message, context);
    }

    private _log(level: 'warn' | 'info' | 'debug' | 'verbose', message: any, context?: string) {
        context = context || this.context;

        if (!!message && 'object' === typeof message) {
            const {message: msg, ...meta} = message;

            return this.logger.log(level, msg as string, {context, ...meta});
        }

        return this.logger.log(level, message, {context});
    }

    public debug?(message: any, context?: string): any {
        return this._log('debug', message, context);
    }

    public verbose?(message: any, context?: string): any {
        return this._log('verbose', message, context);
    }

    public getWinstonLogger(): winston.Logger {
        return this.logger;
    }
}