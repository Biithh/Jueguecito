// lo único del programa que ve el juego
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ASEDIO_PC', 1);
contextBridge.exposeInMainWorld('AsedioPC', { estado: () => ipcRenderer.invoke('act', 'estado'), mira: () => ipcRenderer.invoke('act', 'mira'), baja: () => ipcRenderer.invoke('act', 'baja'), usa: () => ipcRenderer.invoke('act', 'usa'), gpu: () => ipcRenderer.invoke('act', 'gpu'), pagina: () => ipcRenderer.invoke('act', 'pagina'), avisa: f => { ipcRenderer.on('act', (e, o) => f(o)); } });
