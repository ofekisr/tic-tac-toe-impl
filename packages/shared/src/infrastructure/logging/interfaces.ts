import {ConsoleTransportOptions, FileTransportOptions, FormatEnricher, Logger, LogLevel} from './types'

export interface LoggerFactory {
    (category: string): Logger
}

export interface IFormatEnricherBuilder {
    setTimeStamp(format?: string): IFormatEnricherBuilder
    addErrors(): IFormatEnricherBuilder
    addCustom(enricher: FormatEnricher, name?: string): IFormatEnricherBuilder
    build(): FormatEnricher;
}

export interface IFactoryBuilder {
    setEnricher(onBuild: (builder: IFormatEnricherBuilder) => void): IFactoryBuilder
    addConsoleTransport(options?: Partial<ConsoleTransportOptions>): IFactoryBuilder
    addFileTransport(options?: Partial<FileTransportOptions>): IFactoryBuilder
    addErrorFileTransport(options?: Partial<FileTransportOptions>): IFactoryBuilder
    setLogLevel(level: LogLevel): IFactoryBuilder
    build(): LoggerFactory
}

