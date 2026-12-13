// Handles both deferred and Bootstrap Studio script ordering.
(() => {
  const time = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
  const paths = {
    play:'M6 3v18l15-9z', pause:'M5 3h5v18H5zm9 0h5v18h-5z',
    sound:'M2 9h4l6-5v16l-6-5H2zm13-2q6 5 0 10l-1-2q4-3 0-6zm3-4q10 9 0 18l-1-2q8-7 0-14z',
    muted:'M2 9h4l6-5v16l-6-5H2zm12 0 1.5-1.5L18.5 11l3-3.5L23 9l-3 3 3 3-1.5 1.5-3-3-3 3L14 15l3-3z',
    full:'M2 2h8v2H4v6H2zm12 0h8v8h-2V4h-6zM2 14h2v6h6v2H2zm18 0h2v8h-8v-2h6z',
    exit:'M8 2h2v8H2V8h6zm6 0h2v6h6v2h-8zM2 14h8v8H8v-6H2zm12 0h8v2h-6v6h-2z'
  }
  const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="'+paths[key]+'"/></svg>'
  function mountFilms() {
    // Studio serves the document but does not import the project's MP4 directory.
    const studio = location.port === '7212' || !!document.querySelector('script[src*="/js/livereload.js"]')
    for (let v of document.querySelectorAll('video[data-reel],video[src*="/video/journey/"]')) {
      if (v.closest('.gw-film')) continue
      const old = v.closest('.gw-player')
      if (!old && !v.controls) continue
      if (old) {
        // A late script import can arrive after the legacy auto-player has attached listeners.
        const clean = v.cloneNode(true)
        v.pause()
        old.replaceWith(clean)
        v = clean
      }
      const path = new URL(v.src, document.baseURI).pathname
      if (studio && /^\/assets\/video\/(journey|reel)\/[\w-]+\.mp4$/i.test(path)) {
        v.src = 'https://golden-wings-robyn.com' + path
      }
      const box = document.createElement('div')
      box.className = 'gw-film'
      box.setAttribute('role','group')
      box.setAttribute('aria-label',v.getAttribute('aria-label') || 'Video')
      box.innerHTML = '<div class="film-stage"><button type="button" class="film-start" aria-label="Play video">'+icon('play')+'</button></div>'+
        '<div class="film-bar"><button type="button"></button><span class="film-time"></span>'+
        '<input type="range" min="0" max="1" value="0" step="any" aria-label="Seek">'+
        '<button type="button"></button><button type="button"></button></div><span role="status"></span>'
      const [start,play,mute,full] = box.querySelectorAll('button')
      const seek = box.querySelector('input'), clock = box.querySelector('.film-time')
      const status = box.querySelector('[role=status]')
      const button = (el,key,label) => {
        if (el.title === label) return
        el.innerHTML = icon(key)
        el.title = label
        el.setAttribute('aria-label',label)
      }
      function paint(){
        const d = Number.isFinite(v.duration) ? v.duration : 0
        seek.disabled = !d
        seek.max = d || 1
        seek.value = v.currentTime
        seek.style.setProperty('--played', (d ? 100*v.currentTime/d : 0)+'%')
        clock.textContent = time(v.currentTime)+' / '+time(d)
        seek.setAttribute('aria-valuetext',clock.textContent)
      }
      function sync(){
        const paused = v.paused || v.ended
        start.hidden = !paused
        button(play,paused?'play':'pause',paused?'Play':'Pause')
        button(mute,v.muted?'muted':'sound',v.muted?'Unmute':'Mute')
        const active = document.fullscreenElement === box
        button(full,active?'exit':'full',active?'Exit fullscreen':'Fullscreen')
        paint()
      }
      // PHP and Wrangler previews may ignore Range. A local blob allows real seeking.
      const preview = !studio && ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
      let pending, objectURL
      function localSource(){
        if (!preview || objectURL) return
        if (!pending) pending = fetch(v.src).then(response => {
          if (!response.ok) throw Error('Clip unavailable')
          return response.blob()
        }).then(blob => {
          objectURL = URL.createObjectURL(blob)
          v.src = objectURL
        }).catch(error => {pending = null; throw error})
        return pending
      }
      async function toggle(){
        if (!v.paused && !v.ended) return v.pause()
        status.textContent = ''
        try {
          if (preview && !objectURL) await localSource()
          await v.play()
        } catch (err) {
          if (err.name !== 'AbortError') status.textContent = 'Playback failed. Try the clip link below.'
          sync()
        }
      }
      start.onclick = () => {play.focus({preventScroll:true}); toggle()}
      play.onclick = v.onclick = toggle
      mute.onclick = () => {v.muted = !v.muted}
      full.hidden = !box.requestFullscreen && !v.webkitEnterFullscreen
      full.onclick = async () => {
        try {
          if (document.fullscreenElement === box) await document.exitFullscreen()
          else if (box.requestFullscreen) await box.requestFullscreen()
          else v.webkitEnterFullscreen()
        } catch {status.textContent = 'Fullscreen unavailable.'}
      }
      seek.oninput = () => {v.currentTime = seek.valueAsNumber; paint()}
      seek.onkeydown = e => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return
        e.preventDefault()
        const t = e.key==='Home'?0:e.key==='End'?v.duration:v.currentTime+(e.key==='ArrowRight'?5:-5)
        v.currentTime = Math.max(0,Math.min(v.duration,t))
        paint()
      }
      for(const event of ['play','pause','ended','volumechange','loadedmetadata','durationchange']) v.addEventListener(event,sync)
      for(const event of ['timeupdate','seeked']) v.addEventListener(event,paint)
      document.addEventListener('fullscreenchange',sync)
      v.addEventListener('play',()=>document.querySelectorAll('.gw-film video').forEach(other=>{if(other!==v)other.pause()}))
      v.before(box)
      box.firstChild.prepend(v)
      v.controls = false
      v.playsInline = true
      v.preload = (studio || preview) ? 'none' : 'metadata'
      if (preview) {
        const observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            observer.disconnect()
            localSource()?.catch(() => {status.textContent = 'Clip unavailable.'})
          }
        }, {rootMargin:'300px'})
        observer.observe(box)
      }
      sync()
    }
  }
  if (document.readyState === 'loading') {
    // Register before the legacy DOMContentLoaded player, even when scripts are reordered.
    document.addEventListener('DOMContentLoaded', mountFilms, { capture: true, once: true })
  } else {
    mountFilms()
  }
})()
