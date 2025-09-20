# Project Novaris Launcher

The official launcher for Project Novaris Fortnite Season 11.00 emulator.

## Features

- 🎮 Modern Electron-based launcher
- 📰 News tab with project information
- ▶️ Play tab for game launching
- 🔧 Automatic DLL injection (Paradise.dll)
- 📊 Backend server monitoring
- 🎯 Fortnite launch argument configuration

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the launcher:**
   ```bash
   npm run launcher
   ```

## Usage

### News Tab
- Welcome message for Project Novaris
- Feature highlights
- Getting started guide
- Technical specifications

### Play Tab
- **Select Fortnite Path:** Click to choose your Fortnite game directory
- **Launch Fortnite:** Automatically launches with configured arguments
- **DLL Injection:** Paradise.dll is injected automatically after launch
- **Status Monitoring:** Real-time backend server status

## Launch Configuration

### Fortnite Arguments
```
-AUTH_LOGIN=23423423sfdfsdf@.com
-AUTH_PASSWORD=23423423sfdfsdf@.com
-AUTH_TYPE=23423423sfdfsdf@.com
-epicapp=Fortnite
-epicenv=Prod
-EpicPortal
-NOSSLPINNING=""
-Skippatchcheck=""
noeac=""
nobe=""
```

### DLL Injection
- **DLL Path:** `A:\Paradise-master\Paradise-master\x64\Release\Paradise.dll`
- **Injection Timing:** 5 seconds after Fortnite launch
- **Port:** Backend server runs on port 3000

## Requirements

- **Node.js:** >= 14.0.0
- **Electron:** Included in dependencies
- **Fortnite Game Files:** Season 11.00 compatible
- **Paradise.dll:** Must be present at specified path
- **Backend Server:** Runs automatically on port 3000

## File Structure

```
Launcher/
├── main.js              # Electron main process
├── preload.js           # Security preload script
├── renderer.js          # Frontend logic
├── index.html           # Main UI
├── styles.css           # Styling
├── injector.js          # DLL injection utility
└── README.md           # This file
```

## Troubleshooting

### Backend Server Issues
- Ensure port 3000 is available
- Check firewall settings
- Verify backend server is running

### DLL Injection Issues
- Verify Paradise.dll exists at specified path
- Run launcher as administrator
- Check antivirus exclusions

### Fortnite Launch Issues
- Verify game path is correct
- Ensure FortniteClient-Win64-Shipping.exe exists
- Check launch arguments compatibility

## Development

### Adding New Features
- Modify `index.html` for UI changes
- Update `renderer.js` for frontend logic
- Enhance `main.js` for Electron functionality
- Extend `injector.js` for injection methods

### Building for Distribution
```bash
npm run build
```

## Security

- Context isolation enabled
- Node integration disabled
- Secure IPC communication
- Preload scripts for API exposure

## License

MIT License - See main project LICENSE file.

