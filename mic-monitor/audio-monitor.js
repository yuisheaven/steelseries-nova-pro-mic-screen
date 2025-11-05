const recorder = require('node-record-lpcm16');
const loudness = require('loudness');

/**
 * Audio Monitor
 * Monitors microphone input level and system audio output volume
 */
class AudioMonitor {
  constructor() {
    this.micLevel = 0;
    this.volumeLevel = 0;
    this.isRecording = false;
    this.recordingStream = null;
    this.volumeCheckInterval = null;

    // Configuration
    this.sampleRate = 16000;
    this.updateInterval = 100; // Update volume every 100ms
    this.micSmoothingFactor = 0.3; // Smooth mic level changes
  }

  /**
   * Start monitoring audio
   */
  start() {
    console.log('Starting audio monitoring...');

    // Start microphone monitoring
    this.startMicrophoneMonitoring();

    // Start volume monitoring
    this.startVolumeMonitoring();

    console.log('✓ Audio monitoring started\n');
  }

  /**
   * Start monitoring microphone input
   */
  startMicrophoneMonitoring() {
    try {
      this.recordingStream = recorder.record({
        sampleRate: this.sampleRate,
        channels: 1,
        audioType: 'raw',
        threshold: 0,
        silence: '0',
        verbose: false
      });

      this.isRecording = true;

      // Process audio chunks
      this.recordingStream.stream().on('data', (chunk) => {
        const level = this.calculateAudioLevel(chunk);
        // Smooth the mic level to avoid jitter
        this.micLevel = this.micLevel * (1 - this.micSmoothingFactor) +
                        level * this.micSmoothingFactor;
      });

      this.recordingStream.stream().on('error', (err) => {
        console.error('Microphone error:', err.message);
        console.log('Note: Make sure you have a microphone connected and accessible');
        // Set mic level to 0 on error
        this.micLevel = 0;
      });

      console.log('✓ Microphone monitoring initialized');
    } catch (error) {
      console.error('Failed to start microphone:', error.message);
      console.log('Continuing with volume monitoring only...');
    }
  }

  /**
   * Start monitoring system volume
   */
  startVolumeMonitoring() {
    // Initial volume check
    this.updateVolume();

    // Periodic volume check
    this.volumeCheckInterval = setInterval(() => {
      this.updateVolume();
    }, this.updateInterval);

    console.log('✓ System volume monitoring initialized');
  }

  /**
   * Update the current system volume level
   */
  async updateVolume() {
    try {
      const volume = await loudness.getVolume();
      this.volumeLevel = volume || 0;
    } catch (error) {
      // Silently fail and keep previous volume
      // This can happen on some systems where volume APIs are restricted
    }
  }

  /**
   * Calculate audio level from PCM data
   * @param {Buffer} buffer - PCM audio data buffer
   * @returns {number} Level from 0-100
   */
  calculateAudioLevel(buffer) {
    if (!buffer || buffer.length === 0) return 0;

    // Calculate RMS (Root Mean Square) of the audio samples
    let sum = 0;
    const samples = buffer.length / 2; // 16-bit samples

    for (let i = 0; i < buffer.length; i += 2) {
      // Read 16-bit sample (little-endian)
      const sample = buffer.readInt16LE(i);
      sum += sample * sample;
    }

    const rms = Math.sqrt(sum / samples);

    // Normalize to 0-100 range
    // Typical max value for 16-bit audio is 32768
    // We use a logarithmic scale for better representation
    const normalized = (rms / 32768) * 100;

    // Apply some amplification and clamping
    const amplified = normalized * 5; // Amplify for better visibility
    return Math.min(100, Math.max(0, amplified));
  }

  /**
   * Get current microphone level
   * @returns {number} Level from 0-100
   */
  getMicLevel() {
    return Math.round(this.micLevel);
  }

  /**
   * Get current system volume level
   * @returns {number} Level from 0-100
   */
  getVolumeLevel() {
    return Math.round(this.volumeLevel);
  }

  /**
   * Stop monitoring
   */
  stop() {
    console.log('\nStopping audio monitoring...');

    // Stop microphone recording
    if (this.recordingStream) {
      try {
        this.recordingStream.stop();
        this.isRecording = false;
        console.log('✓ Microphone monitoring stopped');
      } catch (error) {
        console.error('Error stopping microphone:', error.message);
      }
    }

    // Stop volume monitoring
    if (this.volumeCheckInterval) {
      clearInterval(this.volumeCheckInterval);
      this.volumeCheckInterval = null;
      console.log('✓ Volume monitoring stopped');
    }
  }
}

module.exports = AudioMonitor;
