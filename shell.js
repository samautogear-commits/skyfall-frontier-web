// Start page of our browser games: loads the big game file in small pieces, shows how far it is, keeps the picture small enough to be quick, and catches the mouse.
(() => {
  const S = document.currentScript, G = window.GAME, base = new URL('.', S.src).href;
  const fetch0 = window.fetch.bind(window);
  // 1. a very sharp screen has up to 8 million dots. The game paints about 2 million and the screen makes them bigger.
  const real = window.devicePixelRatio || 1;
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => Math.min(real, Math.sqrt(1920 * 1080 / Math.max(1, innerWidth * innerHeight))) });
  // The engine asks the graphics card in every picture whether a switch is on, and waits up to 30 ms for the answer. We remember the switch and answer at once.
  for (const P of [window.WebGL2RenderingContext && WebGL2RenderingContext.prototype]) {
    if (!P) continue;
    const CUT = 0xC11, on = new WeakMap(), en = P.enable, di = P.disable, gp = P.getParameter, ie = P.isEnabled;
    P.enable = function (c) { if (c === CUT) on.set(this, true); return en.call(this, c); };
    P.disable = function (c) { if (c === CUT) on.set(this, false); return di.call(this, c); };
    P.getParameter = function (p) { return p === CUT ? on.get(this) === true : gp.call(this, p); };
    P.isEnabled = function (c) { return c === CUT ? on.get(this) === true : ie.call(this, c); };
  }
  // The engine puts code for a kind of lamp into every surface that none of our games has (area lights). Without it a surface is built five times faster.
  const slim = (t) => t.includes('i < attractor_count') ? t.replace(/i < (attractor|collider)_count/g, 'i < 0u') : t.includes('defined(DISABLE_LIGHT_AREA)') && !t.includes('#define DISABLE_LIGHT_AREA') ? t.replace('#version 300 es\n', '#version 300 es\n#define DISABLE_LIGHT_AREA\n') : t;  // particles: no magnets or walls either
  if (window.WebGL2RenderingContext) { const ss = WebGL2RenderingContext.prototype.shaderSource; WebGL2RenderingContext.prototype.shaderSource = function (s, t) { return ss.call(this, s, slim(t)); }; }
  // play.html?quiet: no sound at all, for tests
  if (/[?&]quiet/.test(location.search)) { const c0 = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...r) { if (to instanceof AudioDestinationNode) { const g = this.context.createGain(); g.gain.value = 0; c0.call(g, to); return c0.call(this, g, ...r); } return c0.call(this, to, ...r); }; window.HTMLMediaElement.prototype.play = function () { this.muted = true; return Promise.resolve(); }; }
  // 2. the loading picture
  const css = document.createElement('style');
  css.textContent = `#boot{position:fixed;inset:0;z-index:5;background:#05070c center/cover no-repeat;color:#fff;font:20px/1.4 "Segoe UI",system-ui,sans-serif;display:flex;flex-direction:column;justify-content:flex-end;transition:opacity .5s}
#boot>div{padding:80px 6vw 6vh;background:linear-gradient(transparent,rgba(0,0,0,.85) 45%)}#boot h1{margin:0;font-size:clamp(30px,5vw,60px);line-height:1.1}#boot p{margin:.4em 0 .6em}
#boot .bar{height:12px;background:rgba(255,255,255,.22);overflow:hidden}#boot .bar i{display:block;height:100%;background:#ffc857;transform-origin:0 0;transform:scaleX(0)}
#boot.go .bar i{width:30%;transform:none;animation:boot 1.3s linear infinite}@keyframes boot{from{transform:translateX(-100%)}to{transform:translateX(334%)}}
#boot button{font:inherit;font-weight:700;padding:10px 24px;border:0;background:#ffc857;color:#10231c;cursor:pointer}
#grab{position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:6;background:rgba(0,0,0,.8);color:#fff;font:700 24px "Segoe UI",system-ui,sans-serif;padding:12px 26px;pointer-events:none}`;
  document.head.append(css);
  const boot = document.createElement('div'); boot.id = 'boot';
  boot.style.backgroundImage = `url("${base + G.pic}")`;
  boot.innerHTML = '<div><h1></h1><p></p><div class="bar"><i></i></div></div>';
  boot.querySelector('h1').textContent = G.name;
  const text = boot.querySelector('p'), bar = boot.querySelector('i');
  document.body.append(boot);
  const say = (t) => { text.textContent = t; };
  say('Loading');
  const fail = (t) => { say(t); const b = document.createElement('button'); b.textContent = 'Try again'; b.onclick = () => location.reload(); if (!boot.querySelector('button')) boot.firstChild.append(b); };
  // 3. the game file in pieces, four at a time. A piece that stands still is asked for again. Pieces stay on the computer for the next time.
  const MB = 1048576, got = G.parts.map(() => 0); let kept = null;
  const show = () => { const n = got.reduce((a, b) => a + b, 0), f = Math.min(1, n / G.size); bar.style.transform = `scaleX(${f})`; if (f < 1) say(`Loading ${Math.floor(f * 100)}%  (${Math.round(n / MB)} of ${Math.round(G.size / MB)} MB)`); else if (built() < 1) { bar.style.transform = `scaleX(${built()})`; say(`Getting the pictures ready ${Math.floor(built() * 100)}%`); } else { say("Starting the game. This takes a few seconds."); boot.classList.add("go"); } };
  // 1c. All surfaces are built beforehand, side by side on all cores, while the game file still loads. The engine alone would build them one after the other and stand still for a minute.
  // The list comes from tools/record (see work/web-shell/readme): the exact texts the engine is going to ask for. What is not on the list is built the normal way.
  let built = () => 1;
  const ahead = (() => {
    if (!G.sh || /[?&]record/.test(location.search) || !window.WebGL2RenderingContext) return Promise.resolve();
    const P = WebGL2RenderingContext.prototype, O = {}, text = new WeakMap(), kind = new WeakMap(), rec = new WeakMap(), twin = new WeakMap(), ready = new Map(), known = new Set();
    for (const n of ['createShader', 'shaderSource', 'compileShader', 'getShaderParameter', 'getShaderInfoLog', 'attachShader', 'detachShader', 'bindAttribLocation', 'transformFeedbackVaryings', 'linkProgram', 'deleteProgram', 'createProgram', 'getProgramParameter', 'getProgramInfoLog', 'getUniformLocation', 'getUniformBlockIndex', 'uniformBlockBinding', 'useProgram', 'getActiveUniform', 'getActiveUniforms', 'getActiveAttrib', 'getAttribLocation', 'getActiveUniformBlockParameter', 'getActiveUniformBlockName', 'getUniformIndices', 'getTransformFeedbackVarying', 'getFragDataLocation', 'validateProgram', 'isProgram', 'getUniform']) O[n] = P[n];
    const name = (v, f, t, m) => v + '\u0001' + f + '\u0001' + t.join() + '\u0001' + m;
    return fetch0(base + G.sh).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => {
      const cv = document.getElementById('canvas'), gl = cv.getContext('webgl2', d.attr); if (!gl) return;
      for (const e of gl.getSupportedExtensions()) if (!/lose_context|debug/i.test(e)) gl.getExtension(e);
      const par = gl.getExtension('KHR_parallel_shader_compile'); if (!par) return;
      const join = (a) => { const o = []; for (let i = 0; i < a.length; i += 2) for (let k = 0; k < a[i + 1]; k++) o.push(d.lines[a[i] + k]); return o.join('\n'); };
      const made = new Map(), shader = (t, s) => { const k = t + s; let x = made.get(k); if (!x) { x = O.createShader.call(gl, t); O.shaderSource.call(gl, x, s); O.compileShader.call(gl, x); made.set(k, x); } return x; };
      const make = (q) => {
        const v = slim(join(q.v)), f = slim(join(q.f)), p = O.createProgram.call(gl); O.attachShader.call(gl, p, shader(gl.VERTEX_SHADER, v)); O.attachShader.call(gl, p, shader(gl.FRAGMENT_SHADER, f));
        if (q.t.length) O.transformFeedbackVaryings.call(gl, p, q.t, q.m); O.linkProgram.call(gl, p); known.add(v); known.add(f); ready.set(name(v, f, q.t, q.m), p); return p;
      };
      const first = d.menu || d.progs.length, all = d.progs.slice(0, first).map(make), rest = d.progs.slice(first);  // what the menu shows first; the rest while the player looks at the menu
      let left = all.slice(); const done = (p) => O.getProgramParameter.call(gl, p, par.COMPLETION_STATUS_KHR); built = () => 1 - left.length / all.length;
      // from here on the engine gets the finished ones
      const late = (g, s) => { if (rec.get(s)) { rec.set(s, false); O.compileShader.call(g, s); } };
      P.shaderSource = function (s, t) { t = slim(t); text.set(s, t); return O.shaderSource.call(this, s, t); };
      P.compileShader = function (s) { if (known.has(text.get(s))) rec.set(s, true); else O.compileShader.call(this, s); };
      P.getShaderParameter = function (s, n) { return rec.get(s) && n === 0x8B81 ? true : O.getShaderParameter.call(this, s, n); };
      P.getShaderInfoLog = function (s) { return rec.get(s) ? '' : O.getShaderInfoLog.call(this, s); };
      P.createShader = function (t) { const s = O.createShader.call(this, t); kind.set(s, t); return s; };
      P.attachShader = function (p, s) { const x = twin.get(p) || {}; x[kind.get(s) === 0x8B31 ? 'v' : 'f'] = s; twin.set(p, x); return O.attachShader.call(this, p, s); };
      P.transformFeedbackVaryings = function (p, t, m) { const x = twin.get(p) || {}; x.t = [...t]; x.m = m; twin.set(p, x); return O.transformFeedbackVaryings.call(this, p, t, m); };
      P.bindAttribLocation = function (p, i, n) { const x = twin.get(p) || {}; x.b = true; twin.set(p, x); return O.bindAttribLocation.call(this, p, i, n); };
      const hits = window.AHEAD = { hit: 0, miss: 0 };
      P.linkProgram = function (p) {
        const x = twin.get(p) || {}, k = x.v && x.f && !x.b && name(text.get(x.v), text.get(x.f), x.t || [], x.m || 0), q = k && ready.get(k);
        if (q) { ready.delete(k); x.q = q; hits.hit++; return; }
        hits.miss++; if (x.v) late(this, x.v); if (x.f) late(this, x.f); return O.linkProgram.call(this, p);
      };
      const of = (p) => { const x = p && twin.get(p); return x && x.q || p; };
      for (const n of ['getProgramParameter', 'getProgramInfoLog', 'getUniformLocation', 'getUniformBlockIndex', 'uniformBlockBinding', 'useProgram', 'getActiveUniform', 'getActiveUniforms', 'getActiveAttrib', 'getAttribLocation', 'getActiveUniformBlockParameter', 'getActiveUniformBlockName', 'getUniformIndices', 'getTransformFeedbackVarying', 'getFragDataLocation', 'validateProgram', 'isProgram', 'getUniform']) { const o = O[n]; P[n] = function (p, ...a) { return o.call(this, of(p), ...a); }; }
      P.detachShader = function (p, s) { return O.detachShader.call(this, p, s); };
      P.deleteProgram = function (p) { const q = of(p); if (q !== p) O.deleteProgram.call(this, q); return O.deleteProgram.call(this, p); };
      return new Promise((ok) => { const t0 = performance.now(), t = setInterval(() => { left = left.filter((p) => !done(p)); show(); if (!left.length || performance.now() - t0 > 90000 || gl.isContextLost()) { clearInterval(t); hits.ms = Math.round(performance.now() - t0); ok(); const more = setInterval(() => { if (!rest.length || gl.isContextLost()) return clearInterval(more); for (let i = 0; i < 2 && rest.length; i++) make(rest.shift()); }, 60); } }, 150); });
    }).catch(() => {});
  })();
  async function piece(i) {
    const url = base + G.parts[i];
    const old = kept && await kept.match(url).catch(() => null);
    if (old) { const b = new Uint8Array(await old.arrayBuffer()); got[i] = b.length; show(); return b; }
    for (let t = 0; ; t++) {
      const stop = new AbortController(); let dog; const live = () => { clearTimeout(dog); dog = setTimeout(() => stop.abort(), 12000); };
      try {
        live();
        const r = await fetch0(url, { signal: stop.signal }); if (!r.ok) throw new Error('answer ' + r.status);
        const rd = r.body.getReader(), bits = []; let n = 0;
        for (;;) { const { done, value } = await rd.read(); if (done) break; live(); bits.push(value); n += value.length; got[i] = n; show(); }
        clearTimeout(dog);
        const all = new Uint8Array(n); let o = 0; for (const b of bits) { all.set(b, o); o += b.length; }
        if (kept) kept.put(url, new Response(all)).catch(() => {});
        return all;
      } catch (e) { clearTimeout(dog); got[i] = 0; if (t >= 6) { fail('The internet stopped. Please try again.'); throw e; } await new Promise((r) => setTimeout(r, 500 * (t + 1))); }
    }
  }
  async function pack() {
    try { const all = await caches.keys(); for (const k of all) if (k.startsWith('game ' + G.name) && k !== G.key || k.startsWith('Drakvarn-sw-cache-')) await caches.delete(k); kept = await caches.open(G.key); } catch (e) { kept = null; }
    const wait = G.parts.map(() => { const p = {}; p.done = new Promise((a, b) => { p.a = a; p.b = b; }); p.done.catch(() => {}); return p; });
    let next = 0; const run = async () => { while (next < wait.length) { const i = next++; await piece(i).then(wait[i].a, wait[i].b); } };
    for (let i = 0; i < 4; i++) run();
    let at = 0;
    return new Response(new ReadableStream({ async pull(c) { if (at >= wait.length) { await ahead; show(); return c.close(); } const b = await wait[at].done; wait[at++].done = null; c.enqueue(b); } }), { headers: { 'Content-Type': 'application/octet-stream' } });
  }
  window.fetch = (u, o) => (/(^|\/)play\.pck$/.test(String(u && u.url || u)) ? pack() : fetch0(u, o));
  const watch = setInterval(() => {
    const st = document.getElementById('status'), no = document.getElementById('status-notice');
    if (!st) { clearInterval(watch); boot.style.opacity = 0; setTimeout(() => boot.remove(), 600); } else if (no && no.style.display === 'block' && no.textContent) { clearInterval(watch); fail(no.textContent); }
  }, 100);
  // 4. the mouse: a browser gives it only right after a click, so every click asks again as long as the game wants it
  const cv = document.getElementById('canvas'), ask0 = cv.requestPointerLock.bind(cv), leave0 = document.exitPointerLock.bind(document);
  let want = false, had = false, sign = null;
  const hint = () => { const on = want && document.pointerLockElement !== cv && !document.getElementById('boot'); if (on && !sign) { sign = document.createElement('div'); sign.id = 'grab'; sign.textContent = 'Click to use the mouse'; document.body.append(sign); } else if (!on && sign) { sign.remove(); sign = null; } };
  const ask = () => { try { const p = ask0(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* the next click asks again */ } setTimeout(hint, 400); };
  cv.requestPointerLock = () => { want = true; ask(); };
  document.exitPointerLock = () => { want = false; leave0(); hint(); };
  addEventListener('pointerdown', () => { if (want && document.pointerLockElement !== cv) ask(); }, true);
  addEventListener('keydown', () => { if (want && document.pointerLockElement !== cv && navigator.userActivation && navigator.userActivation.isActive) ask(); }, true);
  document.addEventListener('pointerlockchange', () => {
    const on = document.pointerLockElement === cv;
    if (had && !on && want && G.esc) for (const t of ['keydown', 'keyup']) setTimeout(() => (cv.dispatchEvent(new KeyboardEvent(t, { key: 'Escape', code: 'Escape', bubbles: true }))), t === 'keyup' ? 60 : 0); // the browser eats Escape, the game wants it for its menu
    had = on; setTimeout(hint, 400);
  });
})();
