(() => {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'cc-youtube-rotate';
  button.className = 'ytp-button';
  button.setAttribute('aria-label', 'Rotate');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  // Material Design rotate_90_degrees / rotate right filled icon
  path.setAttribute('d', 'M15.55 5.55L11 1v3.07a8 8 0 0 0 0 15.86v-2.02a6 6 0 0 1 0-11.82V10l4.55-4.45zM19.93 11a7.9 7.9 0 0 0-1.62-3.89l-1.42 1.42c.54.75.88 1.6 1.02 2.47h2.02zM13 17.9v2.02a7.92 7.92 0 0 0 3.9-1.61l-1.44-1.44c-.75.54-1.59.89-2.46 1.03zm3.89-2.42l1.42 1.41A7.9 7.9 0 0 0 19.93 13h-2.02a5.9 5.9 0 0 1-1.02 2.48z');
  svg.append(path);
  button.append(svg);

  const tip = document.createElement('div');
  tip.id = 'cc-rotate-tip';
  tip.textContent = 'Rotate';
  button.onmouseenter = () => {
    const rect = button.getBoundingClientRect();
    (document.fullscreenElement || document.body).append(tip);
    const x = rect.left + (rect.width - tip.offsetWidth) / 2;
    tip.style.left = Math.max(10, Math.min(x, innerWidth - tip.offsetWidth - 10)) + 'px';
    tip.style.top = rect.top - 8 + 'px';
  };
  button.onmouseleave = () => tip.remove();

  let player, video, angle = 0;
  function clearRotation() {
    if (!video) return;
    video.removeAttribute('data-cc-rotate');
    video.style.removeProperty('--cc-angle');
    video.style.removeProperty('--cc-fit');
  }

  function fit() {
    if (!angle || !video) return clearRotation();
    const w = video.clientWidth, h = video.clientHeight;
    if (!w || !h || !player.clientWidth || !player.clientHeight) return;
    // Account for letterboxing when YouTube sizes the element to the player.
    const ratio = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : w / h;
    const scale = angle % 180 ? Math.min(
      player.clientWidth / Math.min(h, w / ratio),
      player.clientHeight / Math.min(w, h * ratio)
    ) : 1;
    video.style.setProperty('--cc-angle', angle + 'deg');
    video.style.setProperty('--cc-fit', String(scale));
    video.setAttribute('data-cc-rotate', '');
  }
  const resize = new ResizeObserver(fit);
  button.onclick = event => {
    event.stopPropagation();
    angle = (angle + (event.ctrlKey ? 270 : 90)) % 360;
    fit();
  };

  function sync() {
    const root = document.getElementById('movie_player');
    const controls = root?.querySelector('.ytp-left-controls');
    const target = root?.querySelector('video.html5-main-video, .html5-video-container video');
    if (!controls || !target || root.querySelector('#it-rotate-button')) {
      button.remove();
      tip.remove();
      angle = 0;
    } else if (button.parentElement !== controls) {
      controls.insertBefore(button, controls.childNodes[3] || null);
    }
    const next = button.isConnected ? target : null;
    if (next === video && root === player) return;
    resize.disconnect();
    video?.removeEventListener('resize', fit);
    clearRotation();
    player = root;
    video = next;
    if (video) {
      resize.observe(player);
      resize.observe(video);
      video.addEventListener('resize', fit);
      fit();
    }
  }
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      sync();
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('yt-navigate-start', () => {
    angle = 0;
    clearRotation();
    tip.remove();
  });
  sync();
})();
