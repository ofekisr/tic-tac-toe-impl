#!/usr/bin/env node
import { PlayerApp } from './presentation/cli/PlayerApp';

async function main(): Promise<void> {
  const app = new PlayerApp();
  await app.start();
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
