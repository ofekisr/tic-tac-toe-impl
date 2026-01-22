import {z} from 'zod';
import {BOARD_CELL, BOARD_SIZE, EMPTY_CELL} from '../constants/game';

type LengthMap = { [key: number]: number; };
export const BoardSchema = z.array(z.array(BOARD_CELL))
    .min(BOARD_SIZE, {message: `Board size must have at least ${BOARD_SIZE} rows x cols`})
    .superRefine((board, ctx) => {
        if (!isMatrix(board)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `Board must be square (rows have length of ${createLengthMap(board)}, while expected ${board.length})`
            });
        }
    })
export const EmptyBoardSchema = BoardSchema.superRefine((board, ctx) => {
    const n = board.length;
    for (let i = 0 ; i < n ; i++) {
        for (let j = 0 ; j < n ; j++) {
            const cellValue = board[i][j]
            if (cellValue !== EMPTY_CELL) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: `Board Cell [${i}][${j}]=${cellValue} must be empty ("${EMPTY_CELL}")`,
                    path: [i, j],
                });
            }
        }
    }
})

function isMatrix<T>(rowsArr: T[][]): boolean {
    return rowsArr.every(row => Array.isArray(row) && row.length === rowsArr.length)
}

function createLengthMap<T>(arr: T[][]): LengthMap {
    return arr.reduce<LengthMap>((acc, currentArray, index) => {
        acc[index] = currentArray.length;
        return acc;
    }, {});
}