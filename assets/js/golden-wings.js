document.addEventListener('DOMContentLoaded', function () {
  // Journey: tag filter
  document.querySelectorAll('[data-gw-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tag = btn.getAttribute('data-gw-filter');
      document.querySelectorAll('[data-gw-filter]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      document.querySelectorAll('[data-gw-tag]').forEach(function (el) {
        el.classList.toggle('d-none', tag !== 'All' && el.getAttribute('data-gw-tag') !== tag);
      });
    });
  });
  // Posters: lightbox
  var box = document.getElementById('gwLightbox');
  if (box) box.addEventListener('show.bs.modal', function (e) {
    var t = e.relatedTarget, im = box.querySelector('img'), th = t.querySelector('img') || t;
    im.src = t.getAttribute('data-full') || th.getAttribute('src');
    im.alt = t.getAttribute('data-alt') || th.getAttribute('alt') || '';
  });
  // Site player: builds Golden Wings controls for [data-gw-player] and any <video controls>
  var GW_ICON = {
    play: '<svg class="gw-i-play" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1l11 7-11 7z"/></svg>',
    pause: '<svg class="gw-i-pause" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg>',
    sound: '<svg class="gw-i-sound" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1 5h3l4-4v14l-4-4H1zM10 4h2v8h-2zM13 2h2v12h-2z"/></svg>',
    muted: '<svg class="gw-i-muted" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1 5h3l4-4v14l-4-4H1zM10 6l1-1 2 2 2-2 1 1-2 2 2 2-1 1-2-2-2 2-1-1 2-2z"/></svg>',
    full: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1 1h5v2H3v3H1zM10 1h5v5h-2V3h-3zM1 10h2v3h3v2H1zM13 10h2v5h-5v-2h3z"/></svg>'
  };
  function gwClock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function gwPlayer(v) {
    if (v.closest('.gw-player__stage') || v.hasAttribute('autoplay')) return;
    var box = v.closest('.gw-player');
    if (!box) { box = document.createElement('div'); box.className = 'gw-player'; v.parentNode.insertBefore(box, v); box.appendChild(v); }
    var isMobile = (window.matchMedia && window.matchMedia('(max-width: 768px)').matches) || (window.innerWidth <= 768);
    if (isMobile) {
      var mSrc = box.getAttribute('data-gw-mobile-src') || v.getAttribute('data-gw-mobile-src');
      var mPoster = box.getAttribute('data-gw-mobile-poster') || v.getAttribute('data-gw-mobile-poster');
      var mIframe = box.getAttribute('data-gw-mobile-iframe') || v.getAttribute('data-gw-mobile-iframe');
      var mRatio = box.getAttribute('data-gw-mobile-ratio') || '9/16';
      if (mSrc) {
        v.src = mSrc;
        if (mPoster) v.poster = mPoster;
        if (mIframe) box.setAttribute('data-gw-iframe', mIframe);
        box.style.setProperty('--gw-ratio', mRatio);
        box.classList.add('gw-player--portrait');
      }
    }
    var src = v.currentSrc || v.getAttribute('src') || '';
    if (/\.m3u8(\?|$)/.test(src) && !v.canPlayType('application/vnd.apple.mpegurl') && box.getAttribute('data-gw-iframe')) {
      var f = document.createElement('iframe');
      f.src = box.getAttribute('data-gw-iframe'); f.title = v.getAttribute('aria-label') || 'Video';
      f.allow = 'accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
      box.replaceChild(f, v); return;
    }
    var label = v.getAttribute('aria-label') || 'video';
    v.removeAttribute('controls'); v.setAttribute('playsinline', '');
    var stage = document.createElement('div'); stage.className = 'gw-player__stage';
    box.insertBefore(stage, v); stage.appendChild(v);
    var big = document.createElement('button'); big.type = 'button'; big.className = 'gw-player__big';
    big.setAttribute('aria-label', 'Play ' + label); big.innerHTML = GW_ICON.play; stage.appendChild(big);
    var bar = document.createElement('div'); bar.className = 'gw-player__bar';
    bar.innerHTML = '<button type="button" class="gw-player__btn" data-a="play" aria-label="Play">' + GW_ICON.play + GW_ICON.pause + '</button>' +
      '<span class="gw-player__time" aria-live="off">0:00 / 0:00</span>' +
      '<div class="gw-player__track"><input class="gw-player__seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Seek"><div class="gw-player__fill"></div></div>' +
      '<button type="button" class="gw-player__btn" data-a="mute" aria-label="Mute">' + GW_ICON.sound + GW_ICON.muted + '</button>' +
      '<button type="button" class="gw-player__btn" data-a="full" aria-label="Full screen">' + GW_ICON.full + '</button>';
    box.appendChild(bar);
    var playBtn = bar.querySelector('[data-a=play]'), muteBtn = bar.querySelector('[data-a=mute]'), fullBtn = bar.querySelector('[data-a=full]');
    var time = bar.querySelector('.gw-player__time'), seek = bar.querySelector('.gw-player__seek'), fill = bar.querySelector('.gw-player__fill');
    function toggle() { if (v.paused || v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    function paint() {
      var d = isFinite(v.duration) ? v.duration : 0, t = v.currentTime || 0;
      time.textContent = gwClock(t) + ' / ' + gwClock(d);
      fill.style.width = (d ? (t / d) * 100 : 0) + '%';
      if (document.activeElement !== seek) seek.value = d ? Math.round((t / d) * 1000) : 0;
    }
    function state() {
      var on = !v.paused && !v.ended;
      box.classList.toggle('is-playing', on); box.classList.toggle('is-muted', v.muted);
      playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play'); muteBtn.setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute');
    }
    big.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    stage.addEventListener('click', toggle);
    playBtn.addEventListener('click', toggle);
    muteBtn.addEventListener('click', function () { v.muted = !v.muted; state(); });
    fullBtn.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });
    seek.addEventListener('input', function () { if (isFinite(v.duration)) { v.currentTime = (seek.value / 1000) * v.duration; paint(); } });
    ['play', 'pause', 'ended', 'volumechange'].forEach(function (n) { v.addEventListener(n, state); });
    ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked'].forEach(function (n) { v.addEventListener(n, paint); });
    state(); paint();
  }
  document.querySelectorAll('[data-gw-player] video, video[controls]').forEach(gwPlayer);
  // Hero video: play / pause
  document.querySelectorAll('[data-gw-video-toggle]').forEach(function (btn) {
    var v = document.getElementById(btn.getAttribute('data-gw-video-toggle'));
    if (!v) { btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      if (v.paused) { v.play(); btn.textContent = '❚❚'; btn.setAttribute('aria-label', 'Pause video'); }
      else { v.pause(); btn.textContent = '▶'; btn.setAttribute('aria-label', 'Play video'); }
    });
  });
  // Respect reduced motion: stop autoplaying hero video
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video[autoplay]').forEach(function (v) {
      v.pause(); v.removeAttribute('autoplay');
      var b = document.querySelector('[data-gw-video-toggle="' + v.id + '"]');
      if (b) { b.textContent = '\u25B6'; b.setAttribute('aria-label', 'Play video'); }
    });
  }
  // Press kit: screener form
  var form = document.getElementById('gwScreenerForm');
  // Set to the deployed screener worker URL (see screener-worker/)
  var SCREENER_ENDPOINT = '';
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('[type=submit]');
    var email = form.querySelector('[type=email]').value;
    var note = form.querySelector('.gw-form-error');
    if (!note) {
      note = document.createElement('p');
      note.className = 'gw-form-error m-0';
      note.setAttribute('role', 'alert');
      btn.parentNode.appendChild(note);
    }
    note.textContent = '';
    if (!SCREENER_ENDPOINT) { note.textContent = 'Form is not connected yet. Please use the contact page.'; return; }
    btn.disabled = true;
    var payload = {};
    new FormData(form).forEach(function (v, k) { payload[k] = v; });
    fetch(SCREENER_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error(); })
      .then(function () {
        form.innerHTML = '<div class="d-flex flex-column gap-2 py-4" role="status"><span class="badge gw-badge align-self-start">Request received</span><p class="m-0">We will send a screener link to <b></b> shortly.</p></div>';
        form.querySelector('b').textContent = email;
      })
      .catch(function () { btn.disabled = false; note.textContent = 'Something went wrong. Please try again or use the contact page.'; });
  });

  // Easter egg: Guild Seal in footer (pops up, stays 5s, clicks through to charter)
  document.querySelectorAll('.gw-guild').forEach(function (el) {
    var timer = null;
    function activate() {
      el.classList.add('is-active');
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        el.classList.remove('is-active');
      }, 5000);
    }
    el.addEventListener('mouseenter', activate);
    el.addEventListener('click', function (e) {
      if (el.classList.contains('is-active') && (e.target.tagName === 'IMG' || e.target === el)) {
        window.location.href = '/charter/charter.html';
      } else {
        activate();
      }
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (el.classList.contains('is-active')) {
          window.location.href = '/charter/charter.html';
        } else {
          activate();
        }
      }
    });
  });
});

/* Hero video: browsers with no built-in HLS support (Firefox, some Chrome builds) fetch hls.js on demand. */
(function () {
  var v = document.getElementById('gwHeroVideo');
  if (!v || v.dataset.gwHls) return;
  var s = v.querySelector('source[type="application/x-mpegURL"]');
  if (!s || v.canPlayType('application/vnd.apple.mpegurl')) return;
  v.dataset.gwHls = 'pending';
  function mp4() {
    v.dataset.gwHls = 'mp4';
    v.src = s.getAttribute('src').replace('/manifest/video.m3u8', '/downloads/default.mp4');
    v.load();
    var p = v.play();
    if (p) p.catch(function () {});
  }
  function attach() {
    if (!window.Hls || !window.Hls.isSupported()) { mp4(); return; }
    var hls = new window.Hls();
    hls.loadSource(s.getAttribute('src'));
    hls.attachMedia(v);
    hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
      v.dataset.gwHls = 'ready';
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      v.muted = true;
      var p = v.play();
      if (p) p.catch(function () {});
    });
    hls.on(window.Hls.Events.ERROR, function (e, data) { if (data.fatal) { hls.destroy(); mp4(); } });
  }
  if (window.Hls) { attach(); return; }
  var sc = document.createElement('script');
  sc.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
  sc.onload = attach;
  sc.onerror = mp4;
  document.head.appendChild(sc);
})();
