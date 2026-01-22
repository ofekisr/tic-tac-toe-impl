import {logging} from '@fusion-tic-tac-toe/shared/'
import {WinstonLoggerService} from './winston.logger.service';
import {LoggerService} from '@nestjs/common';
import async_hooks from 'node:async_hooks';
import {format} from 'logform';

const DEFAULT_CATEGORY = logging.consts.DEFAULT_CATEGORY
export let loggerFactory: logging.LoggerFactory;

function createLoggerFactory(): logging.LoggerFactory {
    return new logging.LoggerFactoryBuilder()
        .setEnricher(formatBuilder => formatBuilder.setTimeStamp()
            .addErrors()
            .addCustom(addAsyncId(),'asyncId')
            )
        .addConsoleTransport()
        .build()
}

export function buildNestService(): LoggerService {
    const logger = loggerFactory('nestjs');
    return new WinstonLoggerService(logger);
}

export function getLogger(category: string = DEFAULT_CATEGORY): logging.Logger {
    if (!loggerFactory) {
        loggerFactory = createLoggerFactory();
    }
    return loggerFactory(category);
}


export const addAsyncId = format((info) => {
    info.asyncId = async_hooks.triggerAsyncId();
    return info;
});
