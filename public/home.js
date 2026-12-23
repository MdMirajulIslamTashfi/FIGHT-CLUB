/* Home page: game links, the Windows download button, and the
   English / বাংলা switches for the title art and the intro video. */
(function () {
  const { SURVEY } = window.FC;

  for (const a of document.querySelectorAll('[data-game-link]')) a.href = SURVEY.gameLink;
  for (const s of document.querySelectorAll('[data-game-version]')) s.textContent = SURVEY.gameVersion;

  // Show the download button only when the server has a Windows build.
  // downloads/info.json is written by scripts/build-download-info.js.
  fetch('/downloads/info.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : { available: false }))
    .then((d) => {
      if (!d.available || !/^(https:\/\/|\/downloads\/)/.test(d.url || '')) return;
      const btn = document.getElementById('download-btn');
      btn.href = d.url;
      btn.hidden = false;
      document.getElementById('download-size').textContent = d.sizeMB ? `${d.sizeMB} MB` : '';
      document.getElementById('download-note').textContent =
        'The online version runs in Opera GX, Chrome or Edge. The download is a Windows installer. ' +
        'If Windows shows "Windows protected your PC", click More info, then Run anyway.';
    })
    .catch(() => { /* no download info: keep the button hidden */ });

  function pressGroup(buttons, active, attr) {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset[attr] === active));
  }

  // Title art language
  const artButtons = document.querySelectorAll('[data-art]');
  const heroImg = document.getElementById('hero-img');
  for (const b of artButtons) {
    b.addEventListener('click', () => {
      heroImg.src = `/img/title-${b.dataset.art}.jpg`;
      heroImg.alt = b.dataset.art === 'bn' ? 'FIGHT CLUB title screen in Bangla' : 'FIGHT CLUB title screen';
      pressGroup(artButtons, b.dataset.art, 'art');
    });
  }

  // Intro video language
  const videoButtons = document.querySelectorAll('[data-video]');
  const video = document.getElementById('intro-video');
  for (const b of videoButtons) {
    b.addEventListener('click', () => {
      const lang = b.dataset.video;
      const wasPlaying = !video.paused;
      video.querySelector('source').src = `/video/intro-${lang}.mp4`;
      video.poster = `/img/title-${lang}.jpg`;
      video.load();
      if (wasPlaying) video.play().catch(() => {});
      pressGroup(videoButtons, lang, 'video');
    });
  }
})();