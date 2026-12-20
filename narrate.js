/* Narration: a recorded reading of each history chapter and each page of the family book, made with
   scripts/family-voice.py and kept in family/voice/ (voice.js lists the clips and their lengths). In the films a
   chapter is read aloud as it plays, the music drops under the voice, and the scene waits for the reading to end.
   On the chapter pages a Listen button plays the same clip. The voice button turns narration off; the choice is
   remembered on this device. */
(() => {
  const V = window.FAMILYVOICE || { v: 0, clips: {} }, CLIPS = V.clips || {};
  const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const key = (kind, title) => `${kind}-${slug(title)}`;
  const el = new Audio(); el.preload = 'auto'; el.setAttribute('playsinline', '');
  let off = false; try { off = localStorage.getItem('family.voice') === 'off'; } catch (e) {}
  let cur = null, tok = 0, hooks = {}, cues = null; const CUES = {};
  const duck = b => { const m = window.FAMILYMUSIC; if (m && m.duck) m.duck(b); };
  const mark = () => {
    document.querySelectorAll('button.listen').forEach(b => { const on = cur === b.dataset.k; b.classList.toggle('on', on); b.innerHTML = on ? '■ Stop' : '▶ Listen'; });
    const vb = document.getElementById('vBtn'); if (vb) { vb.classList.toggle('off', off); vb.setAttribute('aria-pressed', String(!off)); }
  };
  const prompt = document.getElementById('voiceStart');
  // Use the same audio element for the tap and the delayed readings on mobile.
  function prime() {
    if (cur) return;
    const bytes = new Uint8Array(844), view = new DataView(bytes.buffer);
    bytes.set(new TextEncoder().encode('RIFF    WAVEfmt '));
    view.setUint32(4,836,true); view.setUint32(16,16,true);
    view.setUint16(20,1,true); view.setUint16(22,1,true);
    view.setUint32(24,8000,true); view.setUint32(28,8000,true);
    view.setUint16(32,1,true); view.setUint16(34,8,true);
    bytes.set([100,97,116,97],36); view.setUint32(40,800,true);
    bytes.fill(128,44);
    el.src = 'data:audio/wav;base64,' + btoa(String.fromCharCode(...bytes));
    el.play()?.catch(() => {});
  }
  function invite(begin, retry=false) {
    const play = document.getElementById('voicePlay'), quiet = document.getElementById('voiceQuiet');
    document.getElementById('voiceHint').textContent = retry ? 'Your browser paused the reading. Tap to continue from here.' : 'Narration begins after the opening titles.';
    play.textContent = retry ? '▶ Continue with narration' : '▶ Play with narration';
    quiet.hidden = !off;
    play.onclick = () => { prompt.close(); if (off) toggle(); begin(); };
    quiet.onclick = () => { prompt.close(); begin(); };
    prompt.oncancel = e => e.preventDefault();
    prompt.showModal();
  }
  function stop() { if (prompt.open) prompt.close(); tok++; if (cur) { el.pause(); duck(false); } cur = null; hooks = {}; cues = null; mark(); }
  // the captions: [[seconds, text], …] beside each clip, fetched when it first plays
  function loadCues(k, mine) {
    if (CUES[k]) { cues = CUES[k]; return; }
    fetch(`voice/${CLIPS[k][0]}.json?v=${V.v}`).then(r => r.ok ? r.json() : []).then(c => { CUES[k] = c; if (mine === tok) cues = c; }).catch(() => {});
  }
  // play a clip; onstart(seconds) once the sound is really running, onend when it finishes by itself
  function play(k, h = {}, force = false) {
    stop(); el.muted = false; const c = CLIPS[k]; if (!c || (off && !force && !h.continueMuted)) return false;
    el.muted = off && !force; const mine = ++tok; cur = k; hooks = h; loadCues(k, mine); el.src = `voice/${c[0]}.m4a?v=${V.v}`;
    const ok = () => { if (mine !== tok) return; duck(true); mark(); if (h.onstart) h.onstart(c[1]); };
    function attempt() {
      if (mine !== tok) return;
      const p = el.play();
      if (!p) return ok();
      p.then(ok, err => {
        if (mine !== tok) return;
        if (err.name === 'NotAllowedError') return invite(attempt, true);
        if (err.name === 'AbortError' && el.paused) return;
        cur = null; cues = null; mark(); if (h.onfail) h.onfail();
      });
    }
    attempt();
    return true;
  }
  el.addEventListener('ended', () => { if (!cur || !el.ended) return; const h = hooks; duck(false); cur = null; hooks = {}; cues = null; mark(); if (h.onend) h.onend(); });
  function toggle() { off = !off; try { localStorage.setItem('family.voice', off ? 'off' : 'on'); } catch (e) {} el.muted = off; mark(); }
  // Listen buttons on the chapter pages, and the voice button over the films
  addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button.listen'); if (b) { e.stopPropagation(); if (cur === b.dataset.k) stop(); else play(b.dataset.k, {}, true); return; }
    if (e.target.closest && e.target.closest('#vBtn')) { e.stopPropagation(); toggle(); }
  }, true);
  addEventListener('DOMContentLoaded', () => {
    const vb = document.getElementById('vBtn');
    if (vb) { if (!Object.keys(CLIPS).length) vb.remove(); else vb.addEventListener('pointerdown', e => e.stopPropagation()); }   // not a tap on the film
    mark();
  });
  window.FAMILYNARR = {
    prime, invite, isOff: () => off,
    // the caption being spoken now ('' between them, and while the title is read)
    cue() { if (!cur || !cues) return ''; const t = el.currentTime; let s = ''; for (const c of cues) { if (c[0] <= t) s = c[1]; else break; } return s; },
    // seconds into the current reading at which a phrase is spoken (-1 until the captions are in, Infinity when it is not there)
    when(phrase) { if (!cur || !cues) return -1; const n = s => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim(), want = n(phrase), end = (CLIPS[cur] || [])[1] || 0;
      // the words of the whole reading, each given a time by its place within its caption
      let all = '', at = []; cues.forEach((c, j) => { const w = n(c[1]).split(' ').filter(Boolean), nx = j + 1 < cues.length ? cues[j + 1][0] : Math.max(end, c[0] + 4);
        w.forEach((x, q) => { at.push([all.length + (all ? 1 : 0), c[0] + (nx - c[0]) * q / w.length]); all += (all ? ' ' : '') + x; }); });
      const i = all.indexOf(want); if (i < 0) return Infinity; let t = Infinity; for (const [pos, sec] of at) { if (pos <= i) t = sec; else break; } return t; },
    time: () => cur ? el.currentTime : 0, now: () => cur,
    key, has: k => !!CLIPS[k], dur: k => (CLIPS[k] || [])[1] || 0, play, stop, toggle,
    pause(b) { if (!cur) return; if (b) el.pause(); else { const p = el.play(); if (p && p.catch) p.catch(() => {}); } },
    button: k => CLIPS[k] ? `<button class="listen" data-k="${k}">▶ Listen</button>` : '',
    state: () => ({ off, cur, t: +el.currentTime.toFixed(1), paused: el.paused, clips: Object.keys(CLIPS).length }),   // for checking without ears
  };
})();
