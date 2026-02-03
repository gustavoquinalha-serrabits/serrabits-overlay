const { app, BrowserWindow, screen, globalShortcut, Tray, Menu, nativeImage } = require('electron');
const path = require('path');

let mainWindow;
let tray;

// Configurações da janela
const WINDOW_CONFIG = {
  width: 800,
  height: 600,
  minWidth: 200,
  minHeight: 200,
  opacity: 1.0,
  url: 'https://www.serrabits.com.br'
};

function createWindow() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: WINDOW_CONFIG.width,
    height: WINDOW_CONFIG.height,
    minWidth: WINDOW_CONFIG.minWidth,
    minHeight: WINDOW_CONFIG.minHeight,
    x: screenWidth - WINDOW_CONFIG.width - 20,
    y: 20,
    
    // ALWAYS ON TOP - Fica por cima de todos os apps
    alwaysOnTop: true,
    
    // Configurações visuais
    frame: true, // Remove os botoes superiores
    transparent: false,
    resizable: true,
    movable: true,
    hasShadow: true,
    opacity: WINDOW_CONFIG.opacity,
    
    // Comportamento
    skipTaskbar: false,
    focusable: true,
    
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true
    }
  });

  // Carrega o HTML com o iframe
  mainWindow.loadFile('index.html');

  // Mantém sempre no topo mesmo quando perde foco
  mainWindow.on('blur', () => {
    mainWindow.setAlwaysOnTop(true, 'floating');
  });

  // Fecha o app quando a janela é fechada
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  // Cria ícone na bandeja do sistema
  const icon = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAACXBIWXMAAAsTAAALEwEAmpwYAAABaElEQVR4nO2WO0oDURSGvygoIoJgY2FhZSG4ARfgAlyCO3AJLsEluARXYGNhYWEhiIhgYSEY8QFBI5jEJGZm7iQZZwJJIDNz7z3nP+f855JAAQVMBY5gE3gArgJvwDGwAZR8V6wBe8CKb9EQ0oF9YNu3aBipBdjxLRpGOgR2fYuGkc6AHd+iYaQjYMu3aBipCGz6Fg0j7QNbvkXDSIfAhm/RMNIusO5bNIy0B6z5Fg0jbQOrvkXDSJvAim/RMFI3sOxbNIy0BSz5Fg0jdQKLvkXDSO3Agm/RMFI7MO9bNIzUBsz5Fg0jtQGzvkXDSC3ArG/RMFILMONbNIzUDEz7Fg0jNQNTvkXDSE3ApG/RMFIjMOFbNIxUD4z7Fg0j1QFjvkXDSLXAqG/RMFIN8Me3aBipGhj2LRpGqgKGfIuGkSqBQd+iYaQKoN+3aBipHOjzLRpGKgN6fYuGkcqAbt+iYaRSoNO3aBjpF3N/T+cHDNzLAAAAAElFTkSuQmCC'
  );
  
  tray = new Tray(icon);
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Mostrar/Ocultar',
      click: () => {
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
        }
      }
    },
    {
      label: 'Opacidade 100%',
      click: () => mainWindow.setOpacity(1.0)
    },
    {
      label: 'Opacidade 75%',
      click: () => mainWindow.setOpacity(0.75)
    },
    {
      label: 'Opacidade 50%',
      click: () => mainWindow.setOpacity(0.5)
    },
    { type: 'separator' },
    {
      label: 'Fechar',
      click: () => app.quit()
    }
  ]);
  
  tray.setToolTip('Serrabits Overlay');
  tray.setContextMenu(contextMenu);
}

function registerShortcuts() {
  // Ctrl+Shift+G para mostrar/ocultar
  globalShortcut.register('CommandOrControl+Shift+G', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
    }
  });
  
  // Ctrl+Shift+T para alternar transparência
  globalShortcut.register('CommandOrControl+Shift+T', () => {
    const currentOpacity = mainWindow.getOpacity();
    mainWindow.setOpacity(currentOpacity === 1 ? 0.5 : 1);
  });
}

app.whenReady().then(() => {
  createWindow();
  createTray();
  registerShortcuts();
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
