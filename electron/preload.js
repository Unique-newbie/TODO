const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    // Add safe IPC wrappers here if needed
    // openExternal: (url) => ipcRenderer.send('open-external', url)
});
