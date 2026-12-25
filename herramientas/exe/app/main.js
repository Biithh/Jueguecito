// Asedio para Windows: una ventana propia con el juego dentro (sin barra de direcciones, sin gestos del ratón y sin menú contextual)
const { app, BrowserWindow, Menu, powerSaveBlocker, ipcMain } = require('electron'), path = require('path'), fs = require('fs'), os = require('os');
app.setName('Asedio'); app.setPath('userData', path.join(app.getPath('appData'), 'Asedio'));   // la partida se guarda aquí y no se pierde al cambiar de copia
if (!app.requestSingleInstanceLock()) app.quit(); const Act = require('./actualiza.js');
for (const [k, v] of [['allow-file-access-from-files'], ['ignore-gpu-blocklist'], ['enable-gpu-rasterization'], ['force_high_performance_gpu'], ['disable-renderer-backgrounding'], ['disable-background-timer-throttling'], ['js-flags', '--max-semi-space-size=64'], ['autoplay-policy', 'no-user-gesture-required'], ['disable-features', 'OverscrollHistoryNavigation,TouchpadOverscrollHistoryNavigation']]) app.commandLine.appendSwitch(k, v);
let w = null; const sitio = () => path.join(app.getPath('userData'), 'ventana.json');
function abre() {
  Menu.setApplicationMenu(null); let v = {}; try { v = JSON.parse(fs.readFileSync(sitio(), 'utf8')); } catch (e) {}
  w = new BrowserWindow({ width: v.w || 1280, height: v.h || 760, minWidth: 640, minHeight: 420, backgroundColor: '#070b14', title: 'Asedio', show: false, autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, backgroundThrottling: false, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false } });
  if (v.max !== false) w.maximize(); if (v.full) w.setFullScreen(true);
  w.once('ready-to-show', () => w.show());
  w.webContents.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); } else if (i.key === 'F12') { w.webContents.toggleDevTools(); e.preventDefault(); } else if (i.alt && (i.key === 'ArrowLeft' || i.key === 'ArrowRight')) e.preventDefault(); });
  w.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('file:')) e.preventDefault(); }); w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.on('closed', () => { w = null; }); w.on('close', () => { try { const [a, b] = w.getNormalBounds ? [w.getNormalBounds().width, w.getNormalBounds().height] : w.getSize(); fs.writeFileSync(sitio(), JSON.stringify({ w: a, h: b, max: w.isMaximized(), full: w.isFullScreen() })); } catch (e) {} });
  w.on('page-title-updated', e => e.preventDefault()); Act.avisa = o => { if (w && !w.isDestroyed()) w.webContents.send('act', o); };
  const carga = d => w.loadFile(path.join(d, 'index.html')); w.webContents.on('did-fail-load', (e, c, t, u, main) => { if (main && c !== -3) { const d = Act.mala(); if (d) carga(d); } }); w.webContents.once('did-finish-load', () => { Act.limpia(); });
  ipcMain.handle('act', (e, q) => { if (e.sender !== w.webContents || !e.senderFrame || !e.senderFrame.url.startsWith('file:')) return null; if (q === 'gpu') { const g = app.getGPUFeatureStatus(); return `lienzo 2D ${g['2d_canvas']}, rasterizado ${g.rasterization}, WebGL ${g.webgl2 || g.webgl}, composición ${g.gpu_compositing}`; } if (q === 'usa') { carga(Act.usa()).catch(() => {}); return null; } return ['estado', 'mira', 'baja', 'pagina'].includes(q) ? Act[q]() : null; });
  carga(Act.carpeta()).catch(() => {});
}
// el juego va un poco por delante de los demás programas (el proceso que dibuja, el de la gráfica y este)
const prisa = () => { try { for (const p of app.getAppMetrics()) os.setPriority(p.pid, os.constants.priority.PRIORITY_ABOVE_NORMAL); } catch (e) {} };
app.whenReady().then(() => { powerSaveBlocker.start('prevent-display-sleep'); abre(); setTimeout(prisa, 4000); setTimeout(prisa, 20000); });
app.on('second-instance', () => { if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('window-all-closed', () => app.quit());
