const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    // Send order from receptionist to kitchen
    sendOrder: (order) => ipcRenderer.send('new-order', order),
    
    // Receive orders in kitchen
    onNewOrder: (callback) => ipcRenderer.on('order-received', (event, order) => callback(order))
});