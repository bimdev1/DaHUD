import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('hud', {
    setIgnoreMouse: (ignore: boolean) => ipcRenderer.send('set-ignore-mouse', ignore, { forward: true }),
    resize: (width: number, height: number) => ipcRenderer.send('resize-hud', { width, height }),
    onToggle: (callback: () => void) => ipcRenderer.on('toggle-hud', callback),
    onFocusAI: (callback: () => void) => ipcRenderer.on('focus-ai', callback),
    removeListeners: () => {
        ipcRenderer.removeAllListeners('toggle-hud');
        ipcRenderer.removeAllListeners('focus-ai');
    }
});
