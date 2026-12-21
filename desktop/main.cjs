const { app, dialog, Menu, shell, Tray } = require('electron');
const { autoUpdater } = require('electron-updater');
const { once } = require('node:events');
const { existsSync } = require('node:fs');
const path = require('node:path');

let studioUrl;
let server;
let tray;
let updating = false;

function openStudio() {
  if (studioUrl) {
    shell.openExternal(studioUrl).catch(() => {
      dialog.showErrorBox('Lecture Studio', 'The default browser could not be opened.');
    });
  }
}

async function checkForUpdate(manual = false) {
  if (updating) return;
  if (!app.isPackaged || !existsSync(path.join(process.resourcesPath, 'app-update.yml'))) {
    if (manual) await dialog.showMessageBox({ message: 'This installer has no update channel configured.' });
    return;
  }

  updating = true;
  try {
    const result = await autoUpdater.checkForUpdates();
    if (!result?.isUpdateAvailable) {
      if (manual) await dialog.showMessageBox({ message: 'Lecture Studio is up to date.' });
      return;
    }
    const { response } = await dialog.showMessageBox({
      type: 'info',
      title: 'Lecture Studio update',
      message: 'Lecture Studio ' + result.updateInfo.version + ' is available.',
      detail: 'Save your lecture or recording before updating. The local app will restart.',
      buttons: ['Later', 'Update and restart'],
      defaultId: 0,
      cancelId: 0,
    });
    if (response === 1) {
      await autoUpdater.downloadUpdate();
      autoUpdater.quitAndInstall(true, true);
    }
  } catch {
    if (manual) dialog.showErrorBox('Lecture Studio', 'The update could not be verified or downloaded. Try again later.');
  } finally {
    updating = false;
  }
}

async function start() {
  const { createStudioServer } = await import('../scripts/studio-server.mjs');
  server = await createStudioServer(process.env);
  server.listen({ port: 0, host: '127.0.0.1' });
  await once(server, 'listening');
  studioUrl = 'http://127.0.0.1:' + server.address().port + '/';

  if (process.argv.includes('--smoke-test')) {
    const page = await fetch(studioUrl);
    const api = await fetch(new URL('api/lecture', studioUrl));
    if (!page.ok || !(await page.text()).includes('Classroom minutes') ||
        !api.ok || typeof (await api.json()).model !== 'string') {
      throw new Error('The packaged app did not serve its page and lecture API.');
    }
    app.exit(0);
    return;
  }

  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.on('error', error => console.error('Lecture Studio update failed:', error.code || error.name));
  tray = new Tray(await app.getFileIcon(process.execPath));
  tray.setToolTip('Lecture Studio');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Lecture Studio', click: openStudio },
    { label: 'Check for updates', click: () => void checkForUpdate(true) },
    { type: 'separator' },
    { label: 'Quit Lecture Studio', click: () => app.quit() },
  ]));
  tray.on('double-click', openStudio);
  openStudio();
  void checkForUpdate();
}

if (!app.requestSingleInstanceLock()) {
  app.exit(0);
} else {
  app.on('second-instance', openStudio);
  app.on('before-quit', () => server?.close());
  app.whenReady().then(start).catch(error => {
    if (!process.argv.includes('--smoke-test')) dialog.showErrorBox('Lecture Studio', 'The local app could not start.');
    console.error(error.message);
    app.exit(1);
  });
}
