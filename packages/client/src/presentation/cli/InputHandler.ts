import * as readline from 'readline';

export class InputHandler {
  private rl: readline.Interface;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  /**
   * Parse user input into row and column coordinates.
   *
   * Supports formats: "1 1", "1,1", "1, 1", "1\n1" (newline separated)
   *
   * @param input - User input string
   * @returns Parsed coordinates or null if invalid
   */
  parseInput(input: string): { row: number; col: number } | null {
    if (!input || typeof input !== 'string') {
      return null;
    }

    // Remove all whitespace (including newlines) and normalize separators
    // Replace commas and newlines with spaces, then collapse multiple spaces
    const normalized = input
      .trim()
      .replace(/[\n\r,]/g, ' ') // Replace newlines and commas with spaces
      .replace(/\s+/g, ' ') // Collapse multiple spaces into one
      .trim();

    const parts = normalized.split(' ');

    if (parts.length !== 2) {
      return null;
    }

    const row = parseInt(parts[0], 10);
    const col = parseInt(parts[1], 10);

    if (isNaN(row) || isNaN(col)) {
      return null;
    }

    return { row, col };
  }

  /**
   * Validate that row and column are within bounds (0-2).
   *
   * @param row - Row coordinate
   * @param col - Column coordinate
   * @returns true if valid, false otherwise
   */
  validateInput(row: number, col: number): boolean {
    return row >= 0 && row < 3 && col >= 0 && col < 3;
  }

  /**
   * Prompt user for move input with validation and retry.
   * Supports both single-line (e.g., "1 1") and two-line input (row on first line, col on second).
   *
   * @param playerSymbol - Current player symbol (X or O)
   * @returns Promise resolving to valid coordinates
   */
  promptForMove(playerSymbol: string): Promise<{ row: number; col: number }> {
    return new Promise((resolve, reject) => {
      let rowInput: number | null = null;
      let colInput: number | null = null;

      const askForRow = () => {
        this.rl.question(`Your turn (${playerSymbol}): Enter row (0-2): `, (input: string) => {
          const trimmed = input.trim();

          if (!trimmed) {
            console.log('Please enter a row number (0-2)');
            askForRow();
            return;
          }

          const row = parseInt(trimmed, 10);

          if (isNaN(row) || row < 0 || row >= 3) {
            console.log('Invalid row. Please enter a number between 0 and 2.');
            askForRow();
            return;
          }

          rowInput = row;
          askForCol();
        });
      };

      const askForCol = () => {
        this.rl.question(`Enter column (0-2): `, (input: string) => {
          const trimmed = input.trim();

          if (!trimmed) {
            console.log('Please enter a column number (0-2)');
            askForCol();
            return;
          }

          const col = parseInt(trimmed, 10);

          if (isNaN(col) || col < 0 || col >= 3) {
            console.log('Invalid column. Please enter a number between 0 and 2.');
            askForCol();
            return;
          }

          colInput = col;

          // Both inputs are valid, resolve with coordinates
          if (rowInput !== null && colInput !== null) {
            resolve({ row: rowInput, col: colInput });
          } else {
            reject(new Error('Failed to get both row and column'));
          }
        });
      };

      // Try to parse as single-line input first
      const askForInput = () => {
        this.rl.question(
          `Your turn (${playerSymbol}): Enter move (row col) or press Enter for two-line input: `,
          (input: string) => {
            const trimmedInput = input.trim();

            // If empty, use two-line input mode
            if (!trimmedInput) {
              askForRow();
              return;
            }

            // Try to parse as single-line input
            const parsed = this.parseInput(trimmedInput);

            if (parsed && this.validateInput(parsed.row, parsed.col)) {
              // Single-line input is valid
              resolve(parsed);
              return;
            }

            // If single-line parsing failed, try two-line mode
            console.log("Couldn't parse as single line. Please enter row and column separately:");
            askForRow();
          }
        );
      };

      askForInput();
    });
  }

  /**
   * Close the readline interface.
   */
  close(): void {
    this.rl.close();
  }
}
