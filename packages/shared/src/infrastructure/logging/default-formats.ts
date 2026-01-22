import {format} from 'logform';
import {DEFAULT_CONTEXT_NAME, DEFAULT_TIMESTAMP_FORMAT} from './consts';
import {Format, TransformableInfo} from './types';

export function buildConsoleTransportFormat(): Format {
    return format.combine(
        format.printf(buildMessage),
        format.colorize({all: true})
    );
}

export function createLoggerFormat(): Format {
    return format.combine(
        format.timestamp({format: DEFAULT_TIMESTAMP_FORMAT}),
        format.errors({stack: true}),
    );
}

export function buildMessage(info: TransformableInfo) {
    const {timestamp, level, message, context, ...meta} = info;
    let finalMsg = `${timestamp} [${level.toUpperCase()}] [${context || DEFAULT_CONTEXT_NAME}]`
    const {trace, ...restMeta} = extractMeta(meta)
    const metaParts = Object.values(restMeta).map(val => `[${val}]`)
    if (metaParts.length > 0) {
        finalMsg += ` ${metaParts.join(' ')}`;
    }
    const sizeBeforeMessage = finalMsg.length
    finalMsg += ` ${message}`
    if (trace) {
        finalMsg += `\n${' '.repeat(sizeBeforeMessage)}${trace}`
    }
    return finalMsg
}
function extractMeta(meta: Omit<TransformableInfo, "context" | "message" | "level" | "timestamp">): Record<string, string> {
    if (!Object.keys(meta).length) return {};
    const {trace, ...rest} = meta;
    const extracted: Record<string, string> = {};
    if (typeof trace === 'string') {
        extracted['trace']=`'trace=${trace.replace(/\\n/g, '\n')}`;

    }
    Object.entries(rest).forEach(([key, value]) => {
        extracted[key]=`${key}=${JSON.stringify(value)}`;

    });
    return extracted
}