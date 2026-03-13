const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let receptionistWindow;
let kitchenWindow;

function createReceptionistWindow() {
    receptionistWindow = new BrowserWindow({
        width: 800,
        height: 600,
        x: 0,
        y: 0,
        title: 'Receptionist',
        icon: path.join(__dirname, 'icon.ico'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });
    
    receptionistWindow.loadFile('src/receptionist.html');
}

function createKitchenWindow() {
    kitchenWindow = new BrowserWindow({
        width: 800,
        height: 600,
        x: 820,
        y: 0,
        title: 'Kitchen Display',
        icon: path.join(__dirname, 'icon.ico'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });
    
    kitchenWindow.loadFile('src/kitchen.html');
}

// Listen for orders from receptionist
ipcMain.on('new-order', (event, order) => {
    console.log('New order received:', order);
    
    // Send order to kitchen window
    if (kitchenWindow) {
        kitchenWindow.webContents.send('order-received', order);
    }
});

app.whenReady().then(() => {
    createReceptionistWindow();
    createKitchenWindow();
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});