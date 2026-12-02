// Keep native streaming: never fetch an entire second copy of the film on error.
(() => {
  const video = document.getElementById('hero-preview');
  const status = document.getElementById('film-status');
  const message = document.getElementById('film-status-message');
  const retry = document.getElementById('film-retry');
  if (!video || !status || !message || !retry) return;
  let waiting;
  let resumeAt = 0;
  let firstFrameRecorded = false;
  function clearStatus() {
    clearTimeout(waiting);
    status.hidden = true;
    retry.disabled = false;
  }
  function showStatus(text) {
    message.textContent = text;
    status.hidden = false;
    retry.disabled = false;
  }
  function noteWait() {
    clearTimeout(waiting);
    waiting = setTimeout(() => {
      if (video.readyState < 3 && !video.error)
        showStatus('The film is buffering. You can keep waiting or retry.');
    }, 10000);
  }
  video.addEventListener('error', () => {
    clearTimeout(waiting);
    showStatus('The film could not load. Please retry or open the video directly.');
  });
  for (const event of ['waiting', 'stalled', 'loadstart']) video.addEventListener(event, noteWait);
  video.addEventListener('playing', clearStatus);
  video.addEventListener('canplay', clearStatus);
  video.addEventListener('loadedmetadata', () => {
    if (resumeAt > 0 && Number.isFinite(video.duration)) {
      video.currentTime = Math.min(resumeAt, Math.max(0, video.duration - 0.1));
      resumeAt = 0;
    }
  });
  retry.addEventListener('click', () => {
    resumeAt = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    retry.disabled = true;
    message.textContent = 'Reloading the film…';
    video.load();
    video.play().catch(() => {
      retry.disabled = false;
      if (!video.error) showStatus('Press play in the video to continue.');
    });
  });
  function recordFirstFrame() {
    if (firstFrameRecorded) return;
    firstFrameRecorded = true;
    performance.mark('s2mem-film-first-frame');
    video.dataset.firstFrameMs = String(Math.round(performance.now()));
  }
  if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(recordFirstFrame);
  else video.addEventListener('playing', recordFirstFrame, {once: true});
  if (video.error) showStatus('The film could not load. Please retry or open the video directly.');
  else if (video.readyState < 3) noteWait();
})();
