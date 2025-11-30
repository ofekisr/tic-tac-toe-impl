#!/usr/bin/env node

import * as readline from 'readline';
import { GameClient } from './presentation/cli/GameClient';
import { BoardRenderer } from './presentation/cli/BoardRenderer';
import type { BoardDTO } from '@fusion-tic-tac-toe/shared';

/**
 * Helper to prompt for input using a shared readline interface.
 */
function promptInput(rl: readline.Interface, question: string, defaultValue?: string): Promise<string> {
  return new Promise<string>((resolve) => {
    const fullQuestion = defaultValue 
      ? `${question} (default: ${defaultValue}): `
      : `${question}: `;
    
    rl.question(fullQuestion, (answer: string) => {
      const trimmed = answer.trim();
      resolve(trimmed || defaultValue || '');
    });
  });
}

/**
 * Display game instructions and example board.
 */
function displayInstructions(): void {
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║          Welcome to Fusion Tic-Tac-Toe!                   ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  
  console.log('📋 HOW TO PLAY:');
  console.log('   • Players take turns placing X or O on a 3x3 grid');
  console.log('   • First player to get 3 in a row (horizontal, vertical, or diagonal) wins');
  console.log('   • If all 9 cells are filled with no winner, it\'s a draw\n');
  
  console.log('🎮 BOARD LAYOUT:');
  console.log('   The board uses coordinates (row, col) from 0 to 2:');
  
  // Show example empty board
  const boardRenderer = new BoardRenderer();
  const exampleBoard: BoardDTO = [
    ['', '', ''],
    ['', '', ''],
    ['', '', '']
  ];
  boardRenderer.displayBoard(exampleBoard);
  
  console.log('📝 MAKING MOVES:');
  console.log('   When it\'s your turn, enter your move as:');
  console.log('   • "row col" (e.g., "0 0" for top-left)');
  console.log('   • "row,col" (e.g., "1,1" for center)');
  console.log('   • "row, col" (e.g., "2, 0" for bottom-left)\n');
  
  console.log('💡 TIPS:');
  console.log('   • Row 0 = top row, Row 2 = bottom row');
  console.log('   • Col 0 = left column, Col 2 = right column');
  console.log('   • Example: "1 1" places your mark in the center\n');
  
  console.log('─'.repeat(60));
  console.log('');
}

/**
 * Main entry point for the CLI client.
 */
async function main(): Promise<void> {
  // Create a single readline interface for all input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    // Get server URL from environment variable or prompt
    const defaultServerUrl = process.env.SERVER_URL || 'ws://localhost:3001';
    const serverUrl = process.env.SERVER_URL 
      ? defaultServerUrl
      : await promptInput(
          rl,
          'Enter server URL',
          defaultServerUrl
        );

    console.log(`Connecting to ${serverUrl}...`);

    // Create and start game client
    const gameClient = new GameClient();

    try {
      await gameClient.connect(serverUrl);
      console.log('✅ Connected to server!\n');
      
      // Display instructions and example board
      displayInstructions();

      // Prompt for game code
      const gameCode = await promptInput(
        rl,
        'Enter game code (or "NEW" to create a game)',
        'NEW'
      );

      // Close the readline interface before starting the game
      // (InputHandler will create its own for move input)
      rl.close();

      // Join game
      gameClient.joinGame(gameCode.toUpperCase());

      // Keep process alive
      process.on('SIGINT', async () => {
        await gameClient.disconnect();
        process.exit(0);
      });
    } catch (error) {
      rl.close();
      console.error('Failed to connect:', error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  } catch (error) {
    rl.close();
    console.error('Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
