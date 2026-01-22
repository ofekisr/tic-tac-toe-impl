import {logging} from '@fusion-tic-tac-toe/shared/'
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
