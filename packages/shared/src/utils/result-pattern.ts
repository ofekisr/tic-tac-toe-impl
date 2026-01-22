export type IResult<Output, ERR extends Error = Error> = {
    success: true;
    data: Output;
} | { success: false; error: ERR }

export type PromiseResult<Output, ERR extends Error = Error> = Promise<IResult<Output, ERR>>

export type ToIResult<I, ERR extends Error = Error> = {
    [K in keyof I]: I[K] extends (...args: any[]) => any ?
        ReturnType<I[K]> extends Promise<infer P> ?
            (...args: Parameters<I[K]>) => Promise<IResult<P, ERR>> : I[K]
        : I[K]
}

export class Return {
    static success<VAL, ERR extends Error = Error>(value: VAL): IResult<VAL, ERR> {
        return { success: true, data: value };
    }

    static error<VAL, ERR extends Error = Error>(error: ERR): IResult<VAL,ERR> {
        return { success: false, error: error };
    }
}