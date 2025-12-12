import { app, BrowserWindow, screen, ipcMain, globalShortcut } from 'electron';
import * as path from 'path'; // Go back to * as path

// Force X11 backend on Linux for transparency support (XWayland)
if (process.platform === 'linux') {
    app.commandLine.appendSwitch('enable-transparent-visuals');
    app.commandLine.appendSwitch('disable-gpu');
}

let mainWindow: BrowserWindow | null = null;
const isDev = !app.isPackaged;

function createWindow() {
    console.log('Main process starting. isDev:', isDev);
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width } = primaryDisplay.workAreaSize;

    try {
        mainWindow = new BrowserWindow({
            width: 400,
            height: 60, // Increased from 48 to fit shadows
            x: Math.floor((width - 400) / 2),
            y: 10,
            frame: false, // HUD mode: No frame
            transparent: true, // HUD mode: Transparent
            alwaysOnTop: true,
            resizable: false, // Fixed size to prevent manual resizing interfering with transparency
            skipTaskbar: true, // Don't show in taskbar
            hasShadow: false, // Manual shadows in CSS
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
                preload: path.join(__dirname, 'preload.js'),
            },
        });

        if (isDev) {
            mainWindow.loadURL('http://localhost:5173').catch(console.error);
        } else {
            mainWindow.loadFile(path.join(__dirname, '../dist/index.html')).catch(console.error);
        }

        mainWindow.on('ready-to-show', () => {
            // Allow user to position it.
            mainWindow?.show();
        });

        mainWindow.setIgnoreMouseEvents(false);

        mainWindow.on('closed', () => {
            mainWindow = null;
        });
    } catch (error) {
        console.error('Failed to create window:', error);
    }
}

ipcMain.on('set-ignore-mouse', (event, ignore: boolean, options?: { forward: boolean }) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) win.setIgnoreMouseEvents(ignore, options);
});

ipcMain.on('resize-hud', (_event, { width, height }: { width: number; height: number }) => {
    if (!mainWindow) return;
    const display = screen.getPrimaryDisplay();
    const x = Math.floor((display.workAreaSize.width - width) / 2);
    // Add padding for shadows
    mainWindow.setBounds({ x, y: 10, width, height: height + 20 });
});

app.whenReady().then(() => {
    setTimeout(createWindow, 500);
    globalShortcut.register('Super+Space', () => mainWindow?.webContents.send('toggle-hud'));
    globalShortcut.register('Super+Shift+A', () => mainWindow?.webContents.send('focus-ai'));
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (mainWindow === null) createWindow();
});

app.on('will-quit', () => globalShortcut.unregisterAll());
