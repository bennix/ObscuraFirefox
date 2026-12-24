(() => {
  if (!/(^|\.)youtube\.com$/.test(location.hostname)) return;
  if (globalThis.__obscuraYouTubeAds) return;
  globalThis.__obscuraYouTubeAds = true;
  const accelerated = new Map();
  const adRate = 4;
  try {
    if (sessionStorage.getItem('obscura-ad-suspended') === '1') return;
  } catch {}
  let suspended = false;
  function update() {
    if (suspended) return;
    if (document.querySelector('ytd-enforcement-message-view-model, yt-enforcement-message-view-model, #movie_player.ytp-error')) {
      suspended = true;
      try { sessionStorage.setItem('obscura-ad-suspended', '1'); } catch {}
    }
    const adVideos = new Set();
    for (const player of suspended ? [] : document.querySelectorAll('.html5-video-player, #movie_player')) {
      if (!player.classList.contains('ad-showing') && !player.classList.contains('ad-interrupting')) continue;
      const video = player.querySelector('video.html5-main-video') || player.querySelector('video');
      if (video) adVideos.add(video);
    }
    for (const [video, originalRate] of accelerated) {
      if (adVideos.has(video)) continue;
      if (video.playbackRate === adRate) video.playbackRate = originalRate;
      accelerated.delete(video);
    }
    for (const video of adVideos) {
      // Let the player or viewer override the speed for the rest of this ad.
      if (accelerated.has(video)) continue;
      accelerated.set(video, video.playbackRate);
      if (video.playbackRate < adRate) video.playbackRate = adRate;
    }
  }
  const observer = new MutationObserver(update);
  observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  for (const event of ['loadedmetadata', 'play', 'ratechange', 'yt-navigate-finish']) document.addEventListener(event, update, true);
  setInterval(update, 500);
  update();
})();
