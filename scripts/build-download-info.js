// Writes public/downloads/info.json, which the home page reads to show the
// "Download for Windows" button. Runs on every `npm start`, and as the
// "build" script wherever one runs.
//
// Two ways to offer the game:
//   1. Put the .exe in public/downloads/ (the first .exe, alphabetically).
//   2. Or host it elsewhere (GitHub Releases, Google Drive, ...) and set
//      DOWNLOAD_URL, plus DOWNLOAD_SIZE_MB if you want the size shown.
//      DOWNLOAD_URL wins when both are present.

const fs = require('fs');
const path = require('path');

function buildDownloadInfo() {
  const dir = path.join(__dirname, '..', 'public', 'downloads');
  let info = { available: false };

  const url = (process.env.DOWNLOAD_URL || '').trim();
  if (/^https:\/\//i.test(url)) {
    const size = Number(process.env.DOWNLOAD_SIZE_MB);
    info = { available: true, url, fileName: decodeURIComponent(url.split('/').pop().split('?')[0]) || 'FightClub.exe' };
    if (size > 0) info.sizeMB = Math.round(size);
  } else {
    try {
      const name = fs.readdirSync(dir).filter((f) => /\.exe$/i.test(f)).sort()[0];
      if (name) {
        const sizeMB = Math.round(fs.statSync(path.join(dir, name)).size / 1048576);
        info = { available: true, url: '/downloads/' + encodeURIComponent(name), fileName: name, sizeMB };
      }
    } catch { /* no downloads folder */ }
  }

  // Found neither an .exe nor DOWNLOAD_URL here (for example on a server
  // where the link was only set in .env): keep a link written earlier.
  if (!info.available) {
    try {
      const old = JSON.parse(fs.readFileSync(path.join(dir, 'info.json'), 'utf8'));
      if (old.available && /^https:\/\//i.test(old.url || '')) return old;
    } catch { /* no earlier file */ }
  }

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify(info, null, 2) + '\n');
  return info;
}

if (require.main === module) {
  require('dotenv').config({ override: true });
  const info = buildDownloadInfo();
  console.log(info.available ? `Windows download: ${info.fileName}${info.sizeMB ? ` (${info.sizeMB} MB)` : ''}` : 'Windows download: none');
}

module.exports = { buildDownloadInfo };
