import {z} from "zod";
import { ERROR_CODE } from '../constants/errors';
import {GameErrorSchema} from '../schemas/core';

export type ErrorCode = z.infer<typeof ERROR_CODE>;
export type GameError = z.infer<typeof GameErrorSchema>

