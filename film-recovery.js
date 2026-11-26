// Some mobile players require byte-range support. A local Blob is seekable
// even when the static host responds to a range request with the entire MP4.
(() => {
  const video = document.getElementById('hero-preview');
  const source = video.currentSrc || video.src;
  let recovering = false;
  async function recover() {
    if (recovering || video.readyState >= 3) return;
    recovering = true;
    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error('Film unavailable');
      const blob = await response.blob();
      if (video.readyState >= 3) return;
      const time = video.currentTime;
      video.src = URL.createObjectURL(blob);
      video.addEventListener('loadedmetadata', () => {
        video.currentTime = time;
        if (!document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          video.play().catch(() => {});
      }, {once: true});
      video.load();
    } catch { recovering = false; }
  }
  video.addEventListener('error', recover);
  setTimeout(recover, 12000);
})();
