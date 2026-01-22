import {BoardInterface, BoardState} from '../interfaces/board.interface';
import {BoardCell, Col, constants, PlayerSymbol, Position, Row} from '@fusion-tic-tac-toe/shared';
import {BoardUtils} from '../../utils/board-utils';

const BOARD_SIZE = constants.BOARD_SIZE;
const EMPTY_CELL = constants.EMPTY_CELL;

type RawPosition = {row: number, col: number}

export class Board implements BoardInterface {
  private readonly cells: BoardCell[][];
  private emptyCellsCount: number;

  constructor(cells?: BoardCell[][]) {
    if (cells) {
      BoardUtils.validateBoard(cells);
      this.cells = cells;
      this.emptyCellsCount = BoardUtils.getEmptyCellsCount(cells);
    } else {
      this.cells = BoardUtils.createEmptyBoard();
      this.emptyCellsCount = BOARD_SIZE * BOARD_SIZE;
    }
  }

  calculateState(position: Position, player: PlayerSymbol): BoardState {
    if (this.hasWinLine(position, player)) {
      return 'win'
    }
    if (this.hasEmptyCell()) {
      return 'next'
    }
    return 'draw'
  }

  private hasEmptyCell(): boolean {
        return this.emptyCellsCount > 0;
    }

  getCell(position: Position): BoardCell {
    this.validatePosition(position);
    return this.get(position)
  }

  setCell(position: Position, player: PlayerSymbol): void {
    this.validatePosition(position);
    this.validateEmpty(position)
    this.set(position, player)
    this.emptyCellsCount--
  }

  private hasWinLine(position: Position, player: PlayerSymbol) {
    this.validatePosition(position);
    return this.hasColLine(position.col, player) || this.hasRowLine(position.row,  player) || this.hasCrossLine(position, player);
  }

  validateEmpty(position: Position): void {
    const cell = this.getCell(position);
    if (cell !== EMPTY_CELL) {
      throw new Error(`board cell [${position.row}][${position.col}]=${cell} is not empty`);
    }
  }

  toArray(): BoardCell[][] {
    // Return deep copy to prevent external mutation
    return this.cells.map((row) => [...row]);
  }

  private validatePosition({row, col}: Position): void {
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
      throw new Error(`Position must be between 0 and ${BOARD_SIZE - 1}`);
    }
  }

  private get({row, col}: Position | RawPosition): BoardCell {
    return this.cells[row][col]
  }

  private set({row, col}: Position | RawPosition, cell: BoardCell): void {
    this.cells[row][col] = cell;
  }

  static fromArray(cells: BoardCell[][]): Board {
    return new Board(cells);
  }

  private hasColLine(col: Col, player: PlayerSymbol) {
    for (let rowIndex = 0 as Row; rowIndex < BOARD_SIZE; rowIndex++) {
      if (!this.isPlayer(rowIndex, col, player)) { return false}
    }
    return true
  }

  private hasRowLine(row: Row, player: PlayerSymbol) {
    for (let colIndex = 0 as Col; colIndex < BOARD_SIZE; colIndex++) {
      if (!this.isPlayer(row, colIndex, player)) { return false}
    }
    return true
  }

  private hasCrossLine({row, col}: RawPosition, player: PlayerSymbol) {
    if (row === col) {
      if (row !== 0 || row !== BOARD_SIZE - 1) {
        return this.checkMainDiagonal(player) || this.checkSubDiagonal(player);
      }
      return this.checkMainDiagonal(player);
    }
    return row * col === 0 && this.checkSubDiagonal(player);
  }

  private checkMainDiagonal(player: PlayerSymbol) {
    for (let i = 0 ; i < BOARD_SIZE; i++) {
      if (!this.isPlayer(i as Row, i as Col, player)) { return false}
    }
    return true
  }

  private checkSubDiagonal(player: PlayerSymbol) {
    for (let row = 0 as Row , col  = BOARD_SIZE -1 as Col ; row < BOARD_SIZE - 1; row++, col--) {
      if (!this.isPlayer(row, col, player) ) { return false}
    }
    return true
  }

  private isPlayer(row: Row, col: Col, player: PlayerSymbol): boolean {
    return this.get({row, col}) !== player;
  }
}
