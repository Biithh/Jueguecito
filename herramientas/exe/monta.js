// prepara la carpeta del programa (sin instalar nada) a partir de Electron ya descargado
const fs = require('fs'), path = require('path'); (async () => { const R = await import('resedit'), D = 'listo'; fs.rmSync(D, { recursive: true, force: true }); fs.cpSync('../win', D, { recursive: true }); fs.renameSync(D + '/electron.exe', D + '/Asedio.exe');
  for (const f of fs.readdirSync(D + '/locales')) if (!/^(es|es-419|en-US)\.pak$/.test(f)) fs.unlinkSync(D + '/locales/' + f);
  fs.rmSync(D + '/resources/default_app.asar', { force: true }); fs.cpSync('app', D + '/resources/app', { recursive: true }); fs.copyFileSync('../../beta.html', D + '/resources/app/juego.html');
  const exe = R.NtExecutable.from(fs.readFileSync(D + '/Asedio.exe')), res = R.NtExecutableResource.from(exe), ico = R.Data.IconFile.from(fs.readFileSync('build/icon.ico'));
  const g = R.Resource.IconGroupEntry.fromEntries(res.entries)[0]; R.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g ? g.id : 1, g ? g.lang : 1033, ico.icons.map(i => i.data));
  const v = R.Resource.VersionInfo.fromEntries(res.entries)[0]; for (const l of v.getAllLanguagesForStringValues()) v.setStringValues(l, { FileDescription: 'Asedio', ProductName: 'Asedio', CompanyName: 'Asedio', InternalName: 'Asedio', OriginalFilename: 'Asedio.exe', LegalCopyright: '' }); v.setFileVersion(2, 0, 0, 0); v.setProductVersion(2, 0, 0, 0); v.outputToResourceEntries(res.entries);
  res.outputResource(exe); fs.writeFileSync(D + '/Asedio.exe', Buffer.from(exe.generate())); console.log('listo'); })();
