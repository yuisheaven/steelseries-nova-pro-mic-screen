# SteelSeries Nova Pro - Microphone Monitor

Eine Anwendung, die den Mikrofon-Input und die System-Lautstärke auf dem SteelSeries Nova Pro OLED Display anzeigt.

## Features

- **Echtzeit Mikrofon-Visualisierung**: Zeigt den aktuellen Mikrofon-Input-Pegel als vertikalen Balken an
- **System-Lautstärke Anzeige**: Zeigt die aktuelle System-Lautstärke als vertikalen Balken an
- **Dual-Bar Layout**:
  - Linke Seite: Mikrofon Input Level
  - Rechte Seite: Audio Output Volume
- **Automatische Erkennung**: Findet automatisch die SteelSeries Engine 3 Installation
- **Geringe Latenz**: Updates mit 20 FPS für flüssige Anzeige

## Voraussetzungen

### Software

1. **Node.js** (Version 14 oder höher)
   - Download: https://nodejs.org/

2. **SteelSeries Engine 3**
   - Download: https://steelseries.com/engine
   - Muss installiert und gestartet sein

3. **SteelSeries Nova Pro** (oder kompatibles Gerät mit 128x40 OLED Display)
   - Apex Pro
   - Apex Pro TKL
   - Apex 7
   - Apex 7 TKL

### Zusätzliche Abhängigkeiten

#### Windows
- **SoX** (Sound eXchange) für Audio-Aufnahme
  - Download: http://sox.sourceforge.net/
  - Nach der Installation zu PATH hinzufügen

#### macOS
- **SoX** über Homebrew:
  ```bash
  brew install sox
  ```

#### Linux
- **SoX** und **ALSA** Tools:
  ```bash
  # Debian/Ubuntu
  sudo apt-get install sox libsox-fmt-all alsa-utils

  # Fedora/RHEL
  sudo dnf install sox alsa-utils
  ```

## Installation

1. **Repository klonen oder Ordner erstellen**:
   ```bash
   cd mic-monitor
   ```

2. **Abhängigkeiten installieren**:
   ```bash
   npm install
   ```

3. **Mikrofon-Berechtigungen** (macOS):
   ```bash
   # Die Anwendung benötigt Mikrofonzugriff
   # macOS wird beim ersten Start nach Berechtigung fragen
   ```

## Verwendung

### Starten der Anwendung

```bash
npm start
```

Oder direkt mit Node:

```bash
node index.js
```

### Beim ersten Start

Die Anwendung wird:
1. Die SteelSeries Engine 3 suchen und verbinden
2. Sich als "Microphone Monitor" registrieren
3. Das Display-Event konfigurieren
4. Mikrofon und Lautstärke-Monitoring starten
5. Die Anzeige auf dem Nova Pro Display aktualisieren

### Während des Betriebs

Im Terminal sehen Sie eine Live-Anzeige der aktuellen Werte:

```
══════════════════════════════════════════════════
  SteelSeries Nova Pro - Microphone Monitor
══════════════════════════════════════════════════

✓ Found SteelSeries Engine at: http://127.0.0.1:51248
✓ Registered game: MIC_MONITOR
✓ Bound event: AUDIO_LEVELS
✓ GameSense Client initialized successfully

Starting audio monitoring...
✓ Microphone monitoring initialized
✓ System volume monitoring initialized
✓ Audio monitoring started

══════════════════════════════════════════════════
  Application is running
  Press Ctrl+C to stop
══════════════════════════════════════════════════

  Mic: ████████████░░░░░░░░  62%  |  Volume: ████████████████░░░░  85%
```

### Beenden der Anwendung

Drücken Sie `Ctrl+C` um die Anwendung sauber zu beenden. Die Anwendung wird:
- Mikrofon-Aufnahme stoppen
- Lautstärke-Monitoring beenden
- GameSense Registrierung entfernen
- Display zurücksetzen

## Display Layout

```
┌──────────────────────────────────────────────────────────┐
│                   Nova Pro Display (128x40)               │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  MIC                                           VOL       │
│  ┌────────────────────┐           ┌────────────────────┐ │
│  │                    │           │                    │ │
│  │                    │           │████████████████████│ │
│  │                    │           │████████████████████│ │
│  │                    │           │████████████████████│ │
│  │        ████        │           │████████████████████│ │
│  │        ████        │           │████████████████████│ │
│  │        ████        │           │████████████████████│ │
│  │        ████        │           │████████████████████│ │
│  └────────────────────┘           └────────────────────┘ │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

## Konfiguration

### Anpassung der Update-Rate

In `index.js` können Sie die Update-Frequenz anpassen:

```javascript
this.updateInterval = 50; // Update display every 50ms (20 FPS)
```

Niedrigere Werte = höhere FPS (mehr CPU-Last)
Höhere Werte = niedrigere FPS (weniger CPU-Last)

### Anpassung der Mikrofon-Empfindlichkeit

In `audio-monitor.js` können Sie die Verstärkung anpassen:

```javascript
const amplified = normalized * 5; // Amplify for better visibility
```

Höhere Werte = empfindlicher
Niedrigere Werte = weniger empfindlich

### Anpassung des Display-Designs

In `bitmap-generator.js` können Sie das Layout anpassen:

```javascript
// Mikrofonbalken Position (Pixel)
this.drawVerticalBar(buffer, 4, 54, micLevel, 'MIC');

// Lautstärkebalken Position (Pixel)
this.drawVerticalBar(buffer, 74, 124, volumeLevel, 'VOL');
```

## Troubleshooting

### "Failed to discover SteelSeries Engine"

**Problem**: Die Anwendung kann SteelSeries Engine 3 nicht finden.

**Lösungen**:
- Stellen Sie sicher, dass SteelSeries Engine 3 installiert ist
- Starten Sie SteelSeries Engine 3
- Überprüfen Sie ob die `coreProps.json` Datei existiert:
  - Windows: `C:\ProgramData\SteelSeries\SteelSeries Engine 3\coreProps.json`
  - macOS: `/Library/Application Support/SteelSeries Engine 3/coreProps.json`

### "Microphone error" oder kein Mikrofon-Input

**Problem**: Mikrofon wird nicht erkannt oder zeigt keine Werte.

**Lösungen**:
- Überprüfen Sie, ob ein Mikrofon angeschlossen ist
- Testen Sie das Mikrofon mit einer anderen Anwendung
- Stellen Sie sicher, dass SoX installiert ist (`sox --version`)
- Windows: Fügen Sie SoX zum PATH hinzu
- macOS: Erteilen Sie Mikrofonberechtigung in Systemeinstellungen
- Linux: Überprüfen Sie ALSA mit `arecord -l`

### Keine Lautstärke-Anzeige

**Problem**: Der Lautstärkebalken zeigt nichts an oder bewegt sich nicht.

**Lösungen**:
- Die Anzeige zeigt die **System-Master-Lautstärke**, nicht die Anwendungslautstärke
- Ändern Sie die Systemlautstärke um den Balken zu testen
- Auf einigen Linux-Systemen funktioniert die Lautstärke-API möglicherweise nicht

### Nichts auf dem Display

**Problem**: Das Display bleibt leer oder zeigt keine Balken.

**Lösungen**:
- Überprüfen Sie, ob Ihr Gerät kompatibel ist (128x40 OLED)
- Starten Sie die SteelSeries Engine neu
- Überprüfen Sie die Engine-Einstellungen für das Display
- Starten Sie die Anwendung neu

## Projektstruktur

```
mic-monitor/
├── index.js              # Hauptanwendung
├── gamesense-client.js   # GameSense SDK Client
├── bitmap-generator.js   # Bitmap-Generator für Display
├── audio-monitor.js      # Audio-Monitoring (Mic + Volume)
├── package.json          # Node.js Abhängigkeiten
└── README.md            # Diese Datei
```

## Technische Details

### GameSense SDK Integration

Die Anwendung verwendet das SteelSeries GameSense SDK um mit dem Nova Pro Display zu kommunizieren:

1. **Server Discovery**: Liest `coreProps.json` um die Engine-Adresse zu finden
2. **Game Registration**: Registriert sich als "MIC_MONITOR" Spiel
3. **Event Binding**: Bindet ein "AUDIO_LEVELS" Event mit Screen Handler
4. **Bitmap Updates**: Sendet 640-Byte Bitmaps (128x40 Pixel) an das Display
5. **Heartbeat**: Sendet alle 10 Sekunden ein Heartbeat-Signal

### Bitmap-Format

- **Auflösung**: 128x40 Pixel (Nova Pro Standard)
- **Format**: 1-bit monochrom (schwarz/weiß)
- **Größe**: 640 Bytes (128 * 40 / 8)
- **Pixel-Packing**: Pro Zeile, MSB first
- **1-Bit**: Weißes Pixel (an)
- **0-Bit**: Schwarzes Pixel (aus)

### Audio-Verarbeitung

- **Mikrofon Sampling**: 16 kHz, 16-bit PCM, Mono
- **Level-Berechnung**: RMS (Root Mean Square) der Audio-Samples
- **Smoothing**: Exponential smoothing zur Vermeidung von Jitter
- **Normalisierung**: Logarithmische Skalierung für bessere Darstellung

## Lizenz

MIT License

## Credits

Entwickelt mit dem [SteelSeries GameSense SDK](https://github.com/SteelSeries/gamesense-sdk)
