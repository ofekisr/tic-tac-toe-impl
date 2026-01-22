import {BoardCell, constants} from '@fusion-tic-tac-toe/shared';
const BOARD_SIZE = constants.BOARD_SIZE
const EMPTY_CELL = constants.EMPTY_CELL

export class BoardUtils {
    static validateBoard(cells: BoardCell[][]): void {
        if (cells.length !== BOARD_SIZE) {
            throw new Error(`Board must be ${BOARD_SIZE}x${BOARD_SIZE}`);
        }
        for (const row of cells) {
            if (row.length !== BOARD_SIZE) {
                throw new Error(`Board must be ${BOARD_SIZE}x${BOARD_SIZE}`);
            }
        }
    }

    static getEmptyCellsCount(cells: BoardCell[][]) {
        return cells.flat().filter(cell => cell === EMPTY_CELL).length;
    }

    static createEmptyBoard(): BoardCell[][] {
        return Array.from({length: BOARD_SIZE}, () => Array.from({length: BOARD_SIZE}, () => EMPTY_CELL as BoardCell));
    }
}