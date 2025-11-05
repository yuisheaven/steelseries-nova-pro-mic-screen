#!/usr/bin/env node

const GameSenseClient = require('./gamesense-client');
const BitmapGenerator = require('./bitmap-generator');
const AudioMonitor = require('./audio-monitor');

/**
 * SteelSeries Nova Pro Microphone Monitor
 * Displays microphone input and system volume on the Nova Pro OLED display
 */
class MicMonitorApp {
  constructor() {
    this.gameSenseClient = new GameSenseClient();
    this.bitmapGenerator = new BitmapGenerator();
    this.audioMonitor = new AudioMonitor();

    this.updateInterval = 50; // Update display every 50ms (20 FPS)
    this.heartbeatInterval = 10000; // Send heartbeat every 10 seconds
    this.updateTimer = null;
    this.heartbeatTimer = null;
    this.isRunning = false;
  }

  /**
   * Initialize and start the application
   */
  async start() {
    console.log('═══════════════════════════════════════════════════════');
    console.log('  SteelSeries Nova Pro - Microphone Monitor');
    console.log('═══════════════════════════════════════════════════════\n');

    try {
      // Initialize GameSense client
      await this.gameSenseClient.initialize();

      // Start audio monitoring
      this.audioMonitor.start();

      // Start display updates
      this.startDisplayUpdates();

      // Start heartbeat
      this.startHeartbeat();

      this.isRunning = true;

      console.log('═══════════════════════════════════════════════════════');
      console.log('  Application is running');
      console.log('  Press Ctrl+C to stop');
      console.log('═══════════════════════════════════════════════════════\n');

      // Setup graceful shutdown
      this.setupShutdownHandlers();

    } catch (error) {
      console.error('\n✗ Failed to start application:', error.message);
      console.error('\nTroubleshooting:');
      console.error('1. Make sure SteelSeries Engine 3 is installed and running');
      console.error('2. Check that your SteelSeries Nova Pro device is connected');
      console.error('3. On macOS, you may need to run with sudo for microphone access');
      process.exit(1);
    }
  }

  /**
   * Start periodic display updates
   */
  startDisplayUpdates() {
    this.updateTimer = setInterval(async () => {
      const micLevel = this.audioMonitor.getMicLevel();
      const volumeLevel = this.audioMonitor.getVolumeLevel();

      // Generate bitmap with current levels
      const bitmap = this.bitmapGenerator.generate(micLevel, volumeLevel);

      // Send to display
      await this.gameSenseClient.sendAudioLevels(bitmap);

      // Log current levels (overwrite same line)
      process.stdout.write(
        `\r  Mic: ${this.formatBar(micLevel)} ${micLevel.toString().padStart(3)}%  |  ` +
        `Volume: ${this.formatBar(volumeLevel)} ${volumeLevel.toString().padStart(3)}%  `
      );
    }, this.updateInterval);
  }

  /**
   * Start periodic heartbeat
   */
  startHeartbeat() {
    this.heartbeatTimer = setInterval(async () => {
      await this.gameSenseClient.sendHeartbeat();
    }, this.heartbeatInterval);
  }

  /**
   * Format a level as a text bar
   * @param {number} level - Level from 0-100
   * @returns {string} Text bar representation
   */
  formatBar(level) {
    const barLength = 20;
    const filled = Math.round((level / 100) * barLength);
    const empty = barLength - filled;
    return '█'.repeat(filled) + '░'.repeat(empty);
  }

  /**
   * Stop the application
   */
  async stop() {
    if (!this.isRunning) return;

    console.log('\n\n═══════════════════════════════════════════════════════');
    console.log('  Shutting down...');
    console.log('═══════════════════════════════════════════════════════\n');

    this.isRunning = false;

    // Stop timers
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }

    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    // Stop audio monitoring
    this.audioMonitor.stop();

    // Cleanup GameSense registration
    await this.gameSenseClient.removeGame();

    console.log('✓ Application stopped\n');
    process.exit(0);
  }

  /**
   * Setup handlers for graceful shutdown
   */
  setupShutdownHandlers() {
    process.on('SIGINT', () => this.stop());
    process.on('SIGTERM', () => this.stop());
    process.on('exit', () => {
      if (this.isRunning) {
        // Cleanup without async operations on exit
        if (this.updateTimer) clearInterval(this.updateTimer);
        if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
      }
    });
  }
}

// Start the application
const app = new MicMonitorApp();
app.start();
