import {BoardCell, PlayerSymbol, Position} from '@fusion-tic-tac-toe/shared';

export type BoardState = 'win' | 'next' | 'draw'

export interface BoardInterface {
    getCell(position: Position): BoardCell;

    setCell(position: Position, value: BoardCell): void;

    validateEmpty(position: Position): void;

    toArray(): BoardCell[][];

    calculateState(position: Position, player: PlayerSymbol): BoardState
}