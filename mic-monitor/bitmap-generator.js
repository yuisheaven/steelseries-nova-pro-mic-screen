/**
 * Bitmap Generator for SteelSeries Nova Pro Display (128x40)
 * Generates a bitmap with dual vertical bars for mic input and audio output
 */
class BitmapGenerator {
  constructor() {
    this.width = 128;
    this.height = 40;
    this.bufferSize = Math.ceil((this.width * this.height) / 8); // 640 bytes
  }

  /**
   * Generate a bitmap with two vertical bars
   * @param {number} micLevel - Microphone input level (0-100)
   * @param {number} volumeLevel - Audio output volume level (0-100)
   * @returns {Array<number>} Array of 640 bytes representing the bitmap
   */
  generate(micLevel, volumeLevel) {
    // Create empty buffer (all pixels black/off)
    const buffer = new Array(this.bufferSize).fill(0);

    // Clamp values to 0-100 range
    micLevel = Math.max(0, Math.min(100, micLevel));
    volumeLevel = Math.max(0, Math.min(100, volumeLevel));

    // Draw microphone bar on the left (columns 4-54, centered)
    this.drawVerticalBar(buffer, 4, 54, micLevel, 'MIC');

    // Draw volume bar on the right (columns 74-124, centered)
    this.drawVerticalBar(buffer, 74, 124, volumeLevel, 'VOL');

    return buffer;
  }

  /**
   * Draw a vertical bar with label
   * @param {Array<number>} buffer - The bitmap buffer
   * @param {number} startX - Start X position
   * @param {number} endX - End X position
   * @param {number} level - Level percentage (0-100)
   * @param {string} label - Label text ('MIC' or 'VOL')
   */
  drawVerticalBar(buffer, startX, endX, level, label) {
    const barWidth = endX - startX;
    const barHeight = 34; // Leave space for label at top
    const barStartY = 6; // Start after label

    // Draw label at the top (simplified - just a line)
    for (let x = startX; x < endX; x++) {
      this.setPixel(buffer, x, 2, true);
    }

    // Draw bar outline
    // Top line
    for (let x = startX; x < endX; x++) {
      this.setPixel(buffer, x, barStartY, true);
    }
    // Bottom line
    for (let x = startX; x < endX; x++) {
      this.setPixel(buffer, x, barStartY + barHeight - 1, true);
    }
    // Left line
    for (let y = barStartY; y < barStartY + barHeight; y++) {
      this.setPixel(buffer, startX, y, true);
    }
    // Right line
    for (let y = barStartY; y < barStartY + barHeight; y++) {
      this.setPixel(buffer, endX - 1, y, true);
    }

    // Calculate filled height based on level
    const fillableHeight = barHeight - 4; // Leave 2 pixels padding on top and bottom
    const filledHeight = Math.round((level / 100) * fillableHeight);

    // Fill the bar from bottom to top
    const fillStartY = barStartY + barHeight - 2 - filledHeight;
    const fillEndY = barStartY + barHeight - 2;

    for (let y = fillStartY; y <= fillEndY; y++) {
      for (let x = startX + 2; x < endX - 2; x++) {
        // Create a pattern for visual effect
        const shouldFill = (y - fillStartY) % 2 === 0 || level > 80;
        if (shouldFill) {
          this.setPixel(buffer, x, y, true);
        }
      }
    }

    // Draw segments for better readability (every 25%)
    const segmentHeight = fillableHeight / 4;
    for (let i = 1; i < 4; i++) {
      const segmentY = Math.floor(barStartY + 2 + (i * segmentHeight));
      for (let x = startX + 1; x < endX - 1; x++) {
        if (x % 3 === 0) {
          this.setPixel(buffer, x, segmentY, true);
        }
      }
    }
  }

  /**
   * Set a pixel in the bitmap buffer
   * @param {Array<number>} buffer - The bitmap buffer
   * @param {number} x - X coordinate (0-127)
   * @param {number} y - Y coordinate (0-39)
   * @param {boolean} value - true for white (on), false for black (off)
   */
  setPixel(buffer, x, y, value) {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      return; // Out of bounds
    }

    // Calculate byte position and bit position
    // Pixels are packed per row, MSB first
    const pixelIndex = y * this.width + x;
    const byteIndex = Math.floor(pixelIndex / 8);
    const bitIndex = 7 - (pixelIndex % 8); // MSB first

    if (value) {
      // Set bit to 1 (white pixel)
      buffer[byteIndex] |= (1 << bitIndex);
    } else {
      // Set bit to 0 (black pixel)
      buffer[byteIndex] &= ~(1 << bitIndex);
    }
  }

  /**
   * Generate a test pattern for debugging
   * @returns {Array<number>} Test bitmap
   */
  generateTestPattern() {
    const buffer = new Array(this.bufferSize).fill(0);

    // Draw border
    for (let x = 0; x < this.width; x++) {
      this.setPixel(buffer, x, 0, true);
      this.setPixel(buffer, x, this.height - 1, true);
    }
    for (let y = 0; y < this.height; y++) {
      this.setPixel(buffer, 0, y, true);
      this.setPixel(buffer, this.width - 1, y, true);
    }

    // Draw diagonal line
    for (let i = 0; i < Math.min(this.width, this.height); i++) {
      this.setPixel(buffer, i, i, true);
    }

    return buffer;
  }
}

module.exports = BitmapGenerator;
