const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');
const DLLInjector = require('./injector');

// Keep a global reference of the window object
let mainWindow;
let serverProcess = null;

// Start the backend server
function startServer() {
    const serverPath = path.join(__dirname, '..', 'server.js');
    serverProcess = spawn('node', [serverPath], {
        cwd: path.join(__dirname, '..'),
        detached: false,
        stdio: 'pipe'
    });

    serverProcess.stdout.on('data', (data) => {
        console.log(`Server: ${data}`);
    });

    serverProcess.stderr.on('data', (data) => {
        console.error(`Server Error: ${data}`);
    });

    serverProcess.on('close', (code) => {
        console.log(`Server process exited with code ${code}`);
    });
}

// Stop the backend server
function stopServer() {
    if (serverProcess) {
        serverProcess.kill();
        serverProcess = null;
    }
}

function createWindow() {
    // Create the browser window
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 700,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: path.join(__dirname, 'icon.png'), // You can add an icon later
        title: 'Project Novaris - Fortnite Launcher',
        resizable: true,
        minimizable: true,
        maximizable: true,
        closable: true
    });

    // Load the app
    mainWindow.loadFile(path.join(__dirname, 'index.html'));

    // Open DevTools in development
    if (process.env.NODE_ENV === 'development') {
        mainWindow.webContents.openDevTools();
    }

    // Handle window closed
    mainWindow.on('closed', () => {
        mainWindow = null;
        stopServer();
    });
}

// App event listeners
app.whenReady().then(() => {
    startServer();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    stopServer();
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC handlers
ipcMain.handle('select-fortnite-path', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [
            { name: 'Executable Files', extensions: ['exe'] },
            { name: 'All Files', extensions: ['*'] }
        ],
        title: 'Select Fortnite Executable',
        message: 'Please select FortniteClient-Win64-Shipping.exe '
    });

    if (!result.canceled) {
        const exePath = result.filePaths[0];
        const fileName = path.basename(exePath);

        // Validate that it's a Fortnite executable
        if (fileName === 'FortniteClient-Win64-Shipping.exe' ||
            fileName === '' ||
            fileName.includes('Fortnite')) {

            // Check if the file exists and is executable
            if (fs.existsSync(exePath)) {
                const gameDirectory = path.dirname(exePath);

                return {
                    success: true,
                    path: gameDirectory,
                    exePath: exePath,
                    exeName: fileName
                };
            } else {
                return {
                    success: false,
                    error: 'Selected file does not exist or is not accessible'
                };
            }
        } else {
            return {
                success: false,
                error: 'Please select a valid Fortnite executable file'
            };
        }
    }

    return { success: false, error: 'No file selected' };
});

ipcMain.handle('launch-fortnite', async (event, gameData) => {
    const exePath = gameData.exePath;
    const gamePath = gameData.path;
    const dllPath = 'A:\\Paradise-master\\Paradise-master\\x64\\Release\\Paradise.dll';

    // Fortnite launch arguments
    const args = [
        '-AUTH_LOGIN=beta@.com',
        '-AUTH_PASSWORD=beta@.com',
        '-AUTH_TYPE=Beta',
        '-epicapp=Fortnite',
        '-epicenv=Prod',
        '-EpicPortal',
        '-NOSSLPINNING=""',
        '-Skippatchcheck=""',
        'noeac=""',
        'nobe=""'
    ];

    try {
        // Launch Fortnite
        const fortniteProcess = spawn(exePath, args, {
            cwd: gamePath,
            detached: true,
            stdio: 'ignore'
        });

        // Wait a bit for Fortnite to start, then inject DLL
        setTimeout(() => {
            injectDLL(fortniteProcess.pid, dllPath);
        }, 5000);

        return { success: true, message: 'Fortnite launched successfully!' };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

async function injectDLL(processId, dllPath) {
    console.log(`Attempting to inject DLL: ${dllPath} into process ${processId}`);

    try {
        const injector = new DLLInjector();
        const result = await injector.inject(processId, dllPath);

        console.log('DLL injection successful:', result);

        // Send success event to renderer
        if (mainWindow) {
            mainWindow.webContents.send('dll-injection-success', {
                processId: processId,
                dllPath: dllPath
            });
        }

        return result;
    } catch (error) {
        console.error('DLL injection failed:', error);

        // Fallback: Show user they need to inject manually
        if (mainWindow) {
            mainWindow.webContents.send('dll-injection-failed', {
                processId: processId,
                dllPath: dllPath,
                error: error.message
            });
        }

        throw error;
    }
}

// Handle app security
app.on('web-contents-created', (event, contents) => {
    contents.on('new-window', (event, navigationUrl) => {
        event.preventDefault();
        require('electron').shell.openExternal(navigationUrl);
    });
});
