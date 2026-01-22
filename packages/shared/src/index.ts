import * as gameConsts from './constants/game'
import {ERROR_CODE} from './constants/errors'

import * as coreSchemas from './schemas/core';
import * as statesSchemas from './schemas/games-states';
import * as serverSchemas from './schemas/server-messages';
import * as clientSchemas from './schemas/client-messages';
export const constants = {...gameConsts, ERROR_CODE: ERROR_CODE.enum} as const
export const schemas = {
   ...serverSchemas,
   ...statesSchemas,
   ...clientSchemas,
   ...coreSchemas
}

export * from './utils/result-pattern'
export * from './types/errors';
export * from './types/game';
export * from './types/messages';
export * as guards  from './utils/guards';
export * as logging from './infrastructure/logging'


