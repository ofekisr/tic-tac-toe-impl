import * as winston from 'winston';
import Transports from 'winston/lib/winston/transports';
import {LOG_LEVELS} from './consts';
type AbsLevels = winston.config.AbstractConfigSetLevels
export type Logger = winston.Logger;
type DEFAULT_LOG_LEVELS = typeof LOG_LEVELS;
export type LogLevels<L extends AbsLevels = DEFAULT_LOG_LEVELS > = L
export type LogLevel<L extends AbsLevels = DEFAULT_LOG_LEVELS> = keyof LogLevels<L>

export type Format = winston.Logform.Format;
export type FormatEnricher = Format
export type LoggerOptions = winston.LoggerOptions;
export type TransformableInfo = winston.Logform.TransformableInfo;
export type Transport = winston.transport;
export type ConsoleTransportOptions = Transports.ConsoleTransportOptions
export type ConsoleTransportInstance = Transports.ConsoleTransportInstance
export type FileTransportOptions = Transports.FileTransportOptions
export type FileTransportInstance = Transports.FileTransportInstance
