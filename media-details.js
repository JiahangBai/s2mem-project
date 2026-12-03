// Source-video time / edited-film time, reconstructed from the archived edit scripts.
// This is not the HTML player playback-rate control.
(() => {
  const film = [{"start":52.166666666666664,"end":73.3,"regions":[{"region":"left","tooltip":"Speed relative to the baseline workspace recording. Its frame count and nominal FPS match the spatially stabilized original, but the workspace export build step is not archived.","segments":[{"start":52.166667,"end":55.366667,"mode":"constant","speed":1.629762},{"start":55.366667,"end":56.666667,"mode":"freeze","speed":0},{"start":56.666667,"end":71.633333,"mode":"constant","speed":1.629762},{"start":71.633333,"end":73.3,"mode":"freeze","speed":0}],"box":[0.081293,0.232562,0.411545,0.411651]},{"region":"right","tooltip":"Speed relative to the original recording clock; inserted pauses are labelled separately.","segments":[{"start":52.166667,"end":55.366667,"mode":"constant","speed":1.85},{"start":55.366667,"end":56.666667,"mode":"freeze","speed":0},{"start":56.666667,"end":71.633333,"mode":"constant","speed":1.85},{"start":71.633333,"end":73.3,"mode":"freeze","speed":0}],"box":[0.508594,0.232562,0.412023,0.411651]}],"transitionEnd":52.5},{"start":73.3,"end":82.3,"regions":[{"region":"full","tooltip":"Original recording speed, composed from the 1.12× source edit and the gradual acceleration in the film.","segments":[{"start":73.3,"end":80.2,"mode":"constant","speed":1.08528},{"start":80.2,"end":80.9,"mode":"linear_ramp","speed":1.08528,"speed_end":1.790712},{"start":80.9,"end":82.3,"mode":"constant","speed":1.790712}],"box":[0.203516,0.142593,0.592969,0.759645]}],"transitionEnd":73.63333333333334},{"start":82.3,"end":91.0,"regions":[{"region":"full","tooltip":"Speed relative to the original camera video. Different action phases use different editing speeds; values include both edit stages.","segments":[{"start":82.3,"end":84.633333,"mode":"constant","speed":10.187494},{"start":84.633333,"end":85.3,"mode":"constant","speed":24.741057},{"start":85.3,"end":87.066667,"mode":"constant","speed":10.187494},{"start":87.066667,"end":88.466667,"mode":"constant","speed":29.107126},{"start":88.466667,"end":91.0,"mode":"constant","speed":11.642851}],"box":[0.291363,0.143441,0.606814,0.759645]}],"transitionEnd":82.73333333333333},{"start":91.0,"end":99.2,"regions":[{"region":"full","tooltip":"Speed relative to the original camera video. Different action phases use different editing speeds; values include both edit stages.","segments":[{"start":91.0,"end":93.166667,"mode":"constant","speed":11.691024},{"start":93.166667,"end":93.766667,"mode":"constant","speed":26.304805},{"start":93.766667,"end":94.866667,"mode":"constant","speed":20.459293},{"start":94.866667,"end":96.2,"mode":"constant","speed":26.304805},{"start":96.2,"end":99.2,"mode":"constant","speed":10.521922}],"box":[0.200174,0.142593,0.599175,0.759645]}],"transitionEnd":91.43333333333334},{"start":99.2,"end":109.1,"regions":[{"region":"full","tooltip":"Speed relative to the original 30 fps robot-camera video. Capture timestamps/journal are not present locally; no independent wall-clock calibration.","segments":[{"start":99.2,"end":102.5,"mode":"constant","speed":5.30303},{"start":102.5,"end":103.333333,"mode":"freeze","speed":0},{"start":103.333333,"end":109.1,"mode":"constant","speed":4.204152}],"box":[0.168186,0.142593,0.663628,0.759645],"placementBox":[0.5,0.31,0.325,0.12]}],"transitionEnd":99.53333333333333},{"start":109.1,"end":118.03333333333333,"regions":[{"region":"full","tooltip":"Each tile samples its own edited gallery file at 1.2×, with staggered starts. The original gallery versions used at render time were not fingerprinted; do not apply one physical speed to all tiles.","segments":[{"start":109.1,"end":117.833333,"mode":"mixed","speed":null},{"start":117.833333,"end":118.033333,"mode":"freeze","speed":0}],"box":[0.091797,0.17909,0.820226,0.575463]}],"transitionEnd":109.46666666666667}];
  const mapped = (segments, time, atEnd = false) => segments.find(s => time >= s.start && time < s.end)
    || (atEnd ? segments.at(-1) : null);
  const label = (segment, time, rate) => {
    if (!segment) return '';
    if (segment.mode === 'freeze') return 'Hold';
    if (segment.mode === 'mixed') return 'Mixed speeds';
    let speed = segment.speed;
    if (segment.mode === 'linear_ramp') speed += (segment.speed_end - speed) * Math.max(0, Math.min(1, (time - segment.start) / (segment.end - segment.start)));
    return 'Speed ' + Number((speed * rate).toFixed(1)) + '×';
  };
  function mount(video) {
    if (!video) return;
    const wrapper = video.parentElement;
    // Small film frames cannot fit readable labels without covering slide text.
    const strip = document.createElement('div');
    strip.className = 'source-speed-strip';
    strip.hidden = true;
    strip.setAttribute('aria-label', 'Playback speed relative to the source recording');
    wrapper.before(strip);
    const regions = ['left', 'right', 'full'];
    const elements = regions.map(region => {
      const badge = document.createElement('span');
      badge.className = 'source-speed-badge';
      badge.dataset.region = region;
      badge.hidden = true;
      wrapper.append(badge);
      return badge;
    });
    function update() {
      const time = video.currentTime;
      const rate = video.playbackRate;
      const bounds = video.getBoundingClientRect();
      const parent = wrapper.getBoundingClientRect();
      const ratio = (video.videoWidth || 1920) / (video.videoHeight || 1080);
      const width = Math.min(bounds.width, bounds.height * ratio);
      const height = width / ratio;
      const left = bounds.left - parent.left + (bounds.width - width) / 2;
      const top = bounds.top - parent.top + (bounds.height - height) / 2;
      const docked = width < 640;
      const switching = video.dataset.sourceSwitching === 'true';
      const entries = film.find(c => time >= c.transitionEnd && time < c.end)?.regions || [];
      elements.forEach(badge => {
        const entry = entries.find(item => item.region === badge.dataset.region);
        const segment = entry && mapped(entry.segments, time, video.ended || Number.isFinite(video.duration) && time >= video.duration);
        const speed = switching ? '' : label(segment, time, rate);
        const name = docked && badge.dataset.region !== 'full' ? (badge.dataset.region === 'left' ? 'π₀.₅ · ' : 'S²Mem · ') : '';
        const text = speed ? name + speed : '';
        const destination = docked ? strip : wrapper;
        if (badge.parentElement !== destination) destination.append(badge);
        badge.classList.toggle('is-docked', docked);
        if (!docked && entry?.box) {
          // The film is contained, so letterboxing must not move the label.
          // placementBox is a text-free region within the original video.
          const [x, y, w] = entry.placementBox || entry.box;
          const inset = Math.max(4, Math.min(10, width * 0.006));
          badge.style.top = (top + y * height + inset) + 'px';
          badge.style.right = (parent.width - left - (x + w) * width + inset) + 'px';
          badge.style.fontSize = Math.max(10, Math.min(14, width / 90)) + 'px';
        }
        badge.hidden = !text;
        if (badge.textContent !== text) badge.textContent = text;
        badge.title = segment?.mode === 'freeze' ? 'Editorial hold: the source recording is paused here.' : entry?.tooltip || '';
      });
      strip.hidden = !docked || elements.every(badge => badge.hidden);
    }
    const events = ['timeupdate','seeking','seeked','loadedmetadata','ratechange','emptied','ended','filmqualitychange','filmviewchange'];
    for (const event of events) video.addEventListener(event, update);
    const resize = new ResizeObserver(update);
    resize.observe(video);
    new MutationObserver(update).observe(video, {
      attributes: true, attributeFilter: ['data-source-switching']
    });
    update();
  }
  mount(document.getElementById('hero-preview'));
})();
