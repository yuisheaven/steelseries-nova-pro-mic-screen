#!/usr/bin/env node

/**
 * Test script to verify display connectivity and bitmap generation
 * This script tests the display without audio monitoring
 */

const GameSenseClient = require('./gamesense-client');
const BitmapGenerator = require('./bitmap-generator');

async function testDisplay() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('  SteelSeries Display Test');
  console.log('═══════════════════════════════════════════════════════\n');

  const client = new GameSenseClient();
  const generator = new BitmapGenerator();

  try {
    // Initialize client
    await client.initialize();

    console.log('Testing display with animated bars...\n');
    console.log('Press Ctrl+C to stop\n');

    let level = 0;
    let direction = 1;

    // Animate bars up and down
    const interval = setInterval(async () => {
      // Update level
      level += direction * 5;

      // Reverse direction at boundaries
      if (level >= 100) {
        level = 100;
        direction = -1;
      } else if (level <= 0) {
        level = 0;
        direction = 1;
      }

      // Generate and send bitmap
      const bitmap = generator.generate(level, 100 - level);
      await client.sendAudioLevels(bitmap);

      // Log status
      process.stdout.write(
        `\r  Mic: ${level.toString().padStart(3)}%  |  Volume: ${(100 - level).toString().padStart(3)}%  `
      );
    }, 100);

    // Heartbeat
    const heartbeat = setInterval(async () => {
      await client.sendHeartbeat();
    }, 10000);

    // Handle shutdown
    process.on('SIGINT', async () => {
      console.log('\n\nStopping test...');
      clearInterval(interval);
      clearInterval(heartbeat);
      await client.removeGame();
      console.log('✓ Test completed\n');
      process.exit(0);
    });

  } catch (error) {
    console.error('\n✗ Test failed:', error.message);
    console.error('\nMake sure SteelSeries Engine 3 is running and your device is connected.\n');
    process.exit(1);
  }
}

testDisplay();
