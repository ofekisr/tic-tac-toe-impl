import * as winston from "winston";
import {format as logform} from 'logform'
import * as consts from './consts';
import {buildConsoleTransportFormat, createLoggerFormat} from './default-formats';
import {IFactoryBuilder, IFormatEnricherBuilder, LoggerFactory} from './interfaces';
import {
    ConsoleTransportInstance,
    ConsoleTransportOptions,
    FileTransportInstance,
    FileTransportOptions,
    Format,
    Logger,
    LoggerOptions, LogLevel,
    Transport
} from './types';
import {LOG_LEVELS} from './consts';

function isLogLevel(level: string=''): level is LogLevel {
    return level in LOG_LEVELS;
}

export class LoggerFactoryBuilder implements IFactoryBuilder {
    private logformat: Format
    private readonly transports: Record<string, Transport>
    private defaultLogLevel: LogLevel

    constructor() {
        this.transports = {}
        this.logformat = createLoggerFormat()
        this.defaultLogLevel = isLogLevel(process.env.LOG_LEVEL) ? process.env.LOG_LEVEL : 'info'
    }

    setEnricher(builder: (formatBuilder: IFormatEnricherBuilder) => void): IFactoryBuilder {
        const formatBuilder = new LoggerFormatBuilder()
        builder(formatBuilder)
        this.logformat = formatBuilder.build()
        return this;
    }

    build(): LoggerFactory {
        return this.getLogger.bind(this)
    }

    private getLogger(category: string = consts.DEFAULT_CATEGORY): Logger {
        if (!winston.loggers.has(category)) {
            winston.loggers.add(category, this.buildLoggerOptions(category))
        }
        return winston.loggers.get(category)
    }

    setLogLevel(level: LogLevel): IFactoryBuilder {
        this.defaultLogLevel = level
        return this
    }
    addConsoleTransport(options?: Partial<ConsoleTransportOptions>): LoggerFactoryBuilder {
        if (!(consts.CONSOLE_TRANSPORT_NAME in this.transports)) {
            this.transports[consts.CONSOLE_TRANSPORT_NAME] = this.createConsoleTransport(options);
        }
        return this;
    }

    addFileTransport(options?: Partial<FileTransportOptions>): LoggerFactoryBuilder {
        if (!(consts.LOG_FILE_TRANSPORT_NAME in this.transports)) {
            this.transports[consts.LOG_FILE_TRANSPORT_NAME] = this.createLogFileTransport(options);
        }
        return this;
    }

    addErrorFileTransport(options?: Partial<FileTransportOptions>): LoggerFactoryBuilder {
        if (!(consts.ERRORS_FILE_TRANSPORT_NAME in this.transports)) {
            this.transports[consts.ERRORS_FILE_TRANSPORT_NAME] = this.createErrorLogFileTransport(options);
        }
        return this;
    }

    private buildLoggerOptions(category: string): LoggerOptions {
        return {
            levels: LOG_LEVELS,
            defaultMeta: {category},
            level: this.defaultLogLevel,
            format: this.getLogformat(),
            transports: [...this.getTransports()],
        }
    }

    private getTransports() {
        return Object.values(this.transports);
    }

    private getLogformat() {
        return this.logformat;
    }

    private createLogFileTransport(options?: Partial<FileTransportOptions>): FileTransportInstance {
        options = {filename: consts.DEFAULT_LOG_FILE_PATH, level: this.defaultLogLevel, ...options};
        return new winston.transports.File(options);
    }

    private createErrorLogFileTransport(options?: Partial<FileTransportOptions>): FileTransportInstance {
        options = {level: 'error', filename: consts.DEFAULT_ERROR_LOG_FILE_PATH, ...options};
        return new winston.transports.File(options);
    }

    private createConsoleTransport(options: Partial<ConsoleTransportOptions> = {}): ConsoleTransportInstance {
        if (!options.format) {
            options.format = buildConsoleTransportFormat()
        }
        options.level = options.level ?? this.defaultLogLevel;
        return new winston.transports.Console(options);
    }
}

export class LoggerFormatBuilder implements IFormatEnricherBuilder {
    formats: Record<string, Format>

    constructor() {
        this.formats = {}
    }

    addCustom(format: Format, name: string = 'custom'): IFormatEnricherBuilder {
        if (!(name in this.formats)) {
            this.formats[name] = format
        }
        return this;
    }

    addErrors(): IFormatEnricherBuilder {
        if (!('errors' in this.formats)) {
            this.formats['errors'] = logform.errors({stack:true})
        }
        return this;
    }

    build(): Format {
        const formats = Object.values(this.formats)
        return logform.combine(...formats)
    }

    setTimeStamp(format?: string): IFormatEnricherBuilder {
        if (!('timestamp' in this.formats)) {
            format = format ?? consts.DEFAULT_TIMESTAMP_FORMAT
            this.formats['timestamp'] = logform.timestamp({format})
        }
        return this;
    }
}
