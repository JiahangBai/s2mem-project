// Playback controls describe the edited file's rate, not the robot's physical speed.
(() => {
  const video = document.getElementById('hero-preview');
  const control = document.createElement('label');
  control.className = 'film-speed-overlay video-speed-control';
  control.title = 'Playback speed of the edited project film; demonstration timing varies.';
  control.append('Speed ');
  const speed = document.createElement('select');
  speed.setAttribute('aria-label', 'Project film playback speed');
  for (const rate of [0.5, 1, 1.5, 2]) {
    const option = new Option(rate + '×', String(rate), rate === 1, rate === 1);
    speed.add(option);
  }
  control.append(speed);
  video.parentElement.append(control);
  speed.addEventListener('change', () => {
    video.defaultPlaybackRate = Number(speed.value);
    video.playbackRate = Number(speed.value);
  });
  function updateSpeed() {
    const rate = video.playbackRate;
    if (![...speed.options].some(option => Number(option.value) === rate)) speed.add(new Option(rate + '×', String(rate)));
    speed.value = String(rate);
  }
  video.addEventListener('ratechange', updateSpeed);
  video.addEventListener('loadedmetadata', updateSpeed);
  updateSpeed();

  const wall = document.getElementById('wall-video');
  const badge = document.createElement('span');
  badge.className = 'video-speed-badge wall-speed';
  badge.title = 'Playback rate of the edited montage.';
  wall.parentElement.append(badge);
  const wallRate = () => { badge.textContent = 'Playback ' + wall.playbackRate + '×'; };
  wall.addEventListener('ratechange', wallRate);
  wallRate();
})();
