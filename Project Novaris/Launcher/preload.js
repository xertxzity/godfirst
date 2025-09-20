const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    selectFortnitePath: () => ipcRenderer.invoke('select-fortnite-path'),
    launchFortnite: (gamePath) => ipcRenderer.invoke('launch-fortnite', gamePath),

    // Add more API methods as needed
    onServerStatus: (callback) => ipcRenderer.on('server-status', callback),
    onDllInjectionFailed: (callback) => ipcRenderer.on('dll-injection-failed', callback),
    onDllInjectionSuccess: (callback) => ipcRenderer.on('dll-injection-success', callback),
    removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});
