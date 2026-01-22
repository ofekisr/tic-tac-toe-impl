export const DEFAULT_TIMESTAMP_FORMAT = "DD-MM-YY HH:mm:ss.SS";
export const DEFAULT_LOG_FILE_PATH = "logs/combined.log";
export const DEFAULT_ERROR_LOG_FILE_PATH = "logs/error.log";
export const DEFAULT_CONTEXT_NAME = 'Application';
export const DEFAULT_CATEGORY = 'app';
export const DEFAULT_NESTJS_LOGGER_CATEGORY = "nest-app";
export const CONSOLE_TRANSPORT_NAME = "consoleTransport";
export const LOG_FILE_TRANSPORT_NAME = "FileTransport";
export const ERRORS_FILE_TRANSPORT_NAME = "ErrorFileTransport";
export const LOG_LEVELS = {
    silent: 0,
    fatal: 10,
    error: 20,
    warn: 30,
    info: 40,
    http: 50,
    verbose: 60,
    debug: 70,
    silly: 80,
} as const;