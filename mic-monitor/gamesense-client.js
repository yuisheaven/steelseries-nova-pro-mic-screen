const axios = require('axios');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * GameSense SDK Client for SteelSeries Engine 3
 * Handles communication with the SteelSeries Engine API
 */
class GameSenseClient {
  constructor() {
    this.serverAddress = null;
    this.gameName = 'MIC_MONITOR';
    this.eventName = 'AUDIO_LEVELS';
  }

  /**
   * Discover the SteelSeries Engine 3 server address
   * Reads from coreProps.json based on the operating system
   */
  async discoverServer() {
    let corePropsPath;

    switch (os.platform()) {
      case 'win32':
        corePropsPath = path.join(
          process.env.PROGRAMDATA || 'C:\\ProgramData',
          'SteelSeries',
          'SteelSeries Engine 3',
          'coreProps.json'
        );
        break;
      case 'darwin':
        corePropsPath = '/Library/Application Support/SteelSeries Engine 3/coreProps.json';
        break;
      default:
        throw new Error(`Unsupported platform: ${os.platform()}`);
    }

    try {
      const data = fs.readFileSync(corePropsPath, 'utf8');
      const coreProps = JSON.parse(data);
      this.serverAddress = `http://${coreProps.address}`;
      console.log(`✓ Found SteelSeries Engine at: ${this.serverAddress}`);
      return true;
    } catch (error) {
      console.error(`✗ Failed to find SteelSeries Engine: ${error.message}`);
      console.error(`  Looked in: ${corePropsPath}`);
      return false;
    }
  }

  /**
   * Register the game with SteelSeries Engine
   */
  async registerGame() {
    if (!this.serverAddress) {
      throw new Error('Server address not discovered. Call discoverServer() first.');
    }

    try {
      await axios.post(`${this.serverAddress}/game_metadata`, {
        game: this.gameName,
        game_display_name: 'Microphone Monitor',
        developer: 'Custom',
        deinitialize_timer_length_ms: 5000
      });
      console.log(`✓ Registered game: ${this.gameName}`);
      return true;
    } catch (error) {
      console.error(`✗ Failed to register game: ${error.message}`);
      return false;
    }
  }

  /**
   * Bind the event with a screen handler for the Nova Pro display
   * This sets up a custom bitmap handler for the 128x40 OLED screen
   */
  async bindEvent() {
    if (!this.serverAddress) {
      throw new Error('Server address not discovered. Call discoverServer() first.');
    }

    try {
      await axios.post(`${this.serverAddress}/bind_game_event`, {
        game: this.gameName,
        event: this.eventName,
        value_optional: true,
        handlers: [
          {
            'device-type': 'screened-128x40',
            zone: 'one',
            mode: 'screen',
            datas: [
              {
                'has-text': false,
                'context-frame-key': 'image-data-128x40'
              }
            ]
          }
        ]
      });
      console.log(`✓ Bound event: ${this.eventName}`);
      return true;
    } catch (error) {
      console.error(`✗ Failed to bind event: ${error.message}`);
      return false;
    }
  }

  /**
   * Send the audio levels bitmap to the display
   * @param {Array<number>} imageData - Array of 640 bytes representing the 128x40 bitmap
   */
  async sendAudioLevels(imageData) {
    if (!this.serverAddress) {
      throw new Error('Server address not discovered. Call discoverServer() first.');
    }

    try {
      await axios.post(`${this.serverAddress}/game_event`, {
        game: this.gameName,
        event: this.eventName,
        data: {
          frame: {
            'image-data-128x40': imageData
          }
        }
      });
      return true;
    } catch (error) {
      // Suppress errors during send to avoid log spam
      // console.error(`Failed to send audio levels: ${error.message}`);
      return false;
    }
  }

  /**
   * Send heartbeat to keep the game alive
   */
  async sendHeartbeat() {
    if (!this.serverAddress) {
      return false;
    }

    try {
      await axios.post(`${this.serverAddress}/game_heartbeat`, {
        game: this.gameName
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Remove the game registration from SteelSeries Engine
   */
  async removeGame() {
    if (!this.serverAddress) {
      return false;
    }

    try {
      await axios.post(`${this.serverAddress}/remove_game`, {
        game: this.gameName
      });
      console.log(`✓ Removed game: ${this.gameName}`);
      return true;
    } catch (error) {
      console.error(`✗ Failed to remove game: ${error.message}`);
      return false;
    }
  }

  /**
   * Initialize the GameSense client
   * Discovers server, registers game, and binds event
   */
  async initialize() {
    console.log('Initializing GameSense Client...');

    const discovered = await this.discoverServer();
    if (!discovered) {
      throw new Error('Failed to discover SteelSeries Engine');
    }

    await this.registerGame();
    await this.bindEvent();

    console.log('✓ GameSense Client initialized successfully\n');
  }
}

module.exports = GameSenseClient;
