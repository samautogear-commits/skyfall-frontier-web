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
  // 2. the loading picture. Everything on it that moves is moved by the browser's own drawing part, which goes on also while the game is busy and stands still.
  const css = document.createElement('style');
  css.textContent = `.ld{position:fixed;inset:0;z-index:5;background:#05070c;color:#fff;font:20px/1.4 "Segoe UI",system-ui,sans-serif;overflow:hidden;transition:opacity .45s}
.ld .pic{position:absolute;inset:0;background:center/cover no-repeat;animation:ldz 26s ease-in-out infinite alternate;will-change:transform}@keyframes ldz{from{transform:scale(1.02)}to{transform:scale(1.2) translate(-3%,2%)}}
.ld .in{position:absolute;left:0;right:0;bottom:0;padding:90px 6vw 5vh;background:linear-gradient(transparent,rgba(0,0,0,.88) 45%)}
.ld h1{margin:0;font-size:clamp(28px,4.6vw,58px);line-height:1.1}.ld .sub{margin:.2em 0 0;color:#dfe8ee;min-height:1.4em}
.ld .row{display:flex;align-items:center;gap:22px;margin:.7em 0 .5em}.ld .pc{flex:none;height:1.1em;line-height:1.1;overflow:hidden;font-size:clamp(34px,4.4vw,56px);font-weight:700;color:#ffc857;width:2.55em;text-align:right;font-variant-numeric:tabular-nums}.ld .pc div{will-change:transform}.ld .pc span{display:block;height:1.1em}
.ld .way{position:relative;flex:1;height:64px}.ld .bar{position:absolute;left:0;right:0;bottom:10px;height:12px;background:rgba(255,255,255,.2);overflow:hidden}.ld .bar i{display:block;height:100%;background:#ffc857;transform-origin:0 0;transform:scaleX(0);will-change:transform}
.ld .bar b{position:absolute;inset:0 auto 0 0;width:22%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:ldg 1.7s linear infinite;will-change:transform}@keyframes ldg{from{transform:translateX(-100%)}to{transform:translateX(460%)}}
.ld .fly{position:absolute;inset:0;will-change:transform}.ld .fly svg{position:absolute;left:-34px;bottom:18px;width:68px;height:48px;overflow:visible;animation:ldb 1.1s ease-in-out infinite alternate;will-change:transform}@keyframes ldb{from{transform:translateY(5px) rotate(-3deg)}to{transform:translateY(-6px) rotate(4deg)}}
.ld .wing{transform-origin:50% 100%;transform-box:fill-box;animation:ldw .42s ease-in-out infinite alternate}@keyframes ldw{from{transform:scaleY(1)}to{transform:scaleY(-.45)}}.ld .fire{transform-origin:100% 50%;transform-box:fill-box;animation:ldf .16s linear infinite alternate}@keyframes ldf{from{transform:scaleX(1)}to{transform:scaleX(.55)}}
.ld .tips{position:relative;height:1.5em;color:#c9d6de}.ld .tips span{position:absolute;left:0;opacity:0;animation:ldt 16s linear infinite}@keyframes ldt{0%{opacity:0;transform:translateY(8px)}3%,22%{opacity:1;transform:none}25%,100%{opacity:0;transform:translateY(-8px)}}
.ld button{font:inherit;font-weight:700;padding:10px 24px;border:0;background:#ffc857;color:#10231c;cursor:pointer}
@media(prefers-reduced-motion:reduce){.ld .pic{animation:none}}
#grab{position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:6;background:rgba(0,0,0,.8);color:#fff;font:700 24px "Segoe UI",system-ui,sans-serif;padding:12px 26px;pointer-events:none}`;
  document.head.append(css);
  const LOOK = {
    'Earth Streets': ['<path d="M4 30c0-6 4-9 12-10l8-9c2-2 5-3 9-3h9c4 0 7 1 9 4l6 8c6 1 9 4 9 9v5H4z" fill="#d2ff37"/><path d="M22 20l6-7c1-1 3-2 5-2h3v9zM39 11h4c3 0 4 1 6 3l4 6H39z" fill="#17313d"/><circle cx="18" cy="35" r="6" fill="#0c1116" stroke="#c8d2d8" stroke-width="2"/><circle cx="52" cy="35" r="6" fill="#0c1116" stroke="#c8d2d8" stroke-width="2"/>', ['Press F to get into a car.', 'Press T to travel to any city on Earth.', 'Every street is a real street.', 'Press Esc for the menu.']],
    'INFINITY': ['<path class="fire" d="M-14 25 12 18v14z" fill="#8f7bff"/><path d="M12 16h26c14 0 22 5 26 9-4 4-12 9-26 9H12c-3-5-3-13 0-18z" fill="#e9ecff"/><circle cx="46" cy="25" r="4.500" fill="#3b2f7d"/>', ['Every world has its own story.', 'Press I for your things.', 'Press Space twice to fly where you can.', 'Everything you find is yours.']],
    'Stormpost': ['<circle cx="15" cy="34" r="9" fill="none" stroke="#fdf6e6" stroke-width="4"/><circle cx="53" cy="34" r="9" fill="none" stroke="#fdf6e6" stroke-width="4"/><path d="M15 34 27 20h17l9 14M27 20l9 14H15" fill="none" stroke="#d3342c" stroke-width="4" stroke-linejoin="round"/><path d="M22 17h14v4H22zM43 12h6v3h-6z" fill="#d3342c"/><path d="M4 11h16v11H4z" fill="#fdf6e6"/><path d="m4 11 8 6 8-6" fill="none" stroke="#2456b4" stroke-width="2"/>', ['Hold Space in the air for a flip.', 'Big jumps fill your turbo.', 'Twenty lost letters are hidden on the island.', 'Lost? Press R. You are back on the road.']],
    'Castle Arena': ['<path d="M22 21h42l12 5-12 5H22z" fill="#dfe6ee"/><path d="M22 25.200h46v1.600H22z" fill="#9fb0c2"/><path d="M17 12h5v28h-5z" fill="#ffc857"/><path d="M4 23h13v6H4z" fill="#8a2430"/><circle cx="3" cy="26" r="4" fill="#ffc857"/>', ['Dash with Shift, right through a sword.', 'A red circle on the floor? Get out of it.', 'Blue bar full? Press Q for the whirlwind.', 'Three hits in a row: the third one hurts most.']],
    'Drakvarn': ['<path class="wing" d="M24 24 30 2l8 7 9-3-7 18z" fill="#c9422e"/><path d="M4 30c8-1 10-7 20-7 9 0 13 1 18-5l5-6 12 5 3 5-9 1c-2 8-11 14-24 13C16 35 12 31 4 30z" fill="#e8603c"/><circle cx="54" cy="18" r="1.600" fill="#fff"/><path class="fire" d="M78 20 63 18v6z" fill="#ffd45e" style="transform-origin:0 50%"/>', ['Press Space twice to fly.', 'Shift makes you fly at full speed.', 'Raise your guard just as a blow lands.', 'Giants leave you alone if you leave them alone.']],
    'Galactic Overrun': ['<path class="fire" d="M-8 26 14 21v10z" fill="#66d3ff"/><path d="M10 10 34 22H14z M10 42 34 30H14z" fill="#8da0b3"/><path d="M12 20h30c10 0 18 3 22 6-4 3-12 6-22 6H12z" fill="#e4ebf1"/><path d="M40 21c7 0 11 2 14 5H38z" fill="#2f7fb8"/>', ['Get into a ship with E.', 'Stay near your friends to take a post faster.', 'Shoot from behind a wall and you live longer.', 'Turn the mouse wheel to change your gun.']],
    'Skyfall Frontier': ['<path class="fire" d="M-14 25 12 18v14z" fill="#ff8a3c"/><path d="M12 16h26c14 0 22 5 26 9-4 4-12 9-26 9H12c-3-5-3-13 0-18z" fill="#dfe6ea"/><path d="M20 16h8v18h-8z" fill="#3ea7c9"/><circle cx="46" cy="25" r="4.500" fill="#17313d"/>', ['Turn the mouse wheel to change your gun.', 'Sleepers do not hear you when you crouch.', 'A gold question mark is something to look at.', 'Everybody you save comes home with you.']]};
  const look = LOOK[G.name] || LOOK['Galactic Overrun'];
  const panel = (pic, name) => {
    const e = document.createElement('div'); e.className = 'ld';
    e.innerHTML = `<div class="pic"></div><div class="in"><h1></h1><p class="sub" role="status"></p><div class="row" aria-hidden="true"><div class="way"><div class="bar"><i></i><b></b></div><div class="fly"><svg viewBox="0 0 68 48">${look[0]}</svg></div></div><div class="pc"><div></div></div></div><div class="tips"></div></div>`;
    e.querySelector('.pic').style.backgroundImage = `url("${pic}")`; e.querySelector('h1').textContent = name;
    const nums = e.querySelector('.pc div'); for (let i = 0; i <= 100; i++) { const s = document.createElement('span'); s.textContent = i + '%'; nums.append(s); }
    look[1].forEach((t, i) => { const s = document.createElement('span'); s.textContent = t; s.style.animationDelay = i * 4 + 's'; e.querySelector('.tips').append(s); });
    const bar = e.querySelector('.bar i'), fly = e.querySelector('.fly'), sub = e.querySelector('.sub'); let at = 0, anims = [], t0 = 0, plan = null;
    const put = (p) => { at = p; bar.style.transform = `scaleX(${p / 100})`; fly.style.transform = `translateX(${p}%)`; nums.style.transform = `translateY(${-Math.floor(p) * 1.1}em)`; };
    const now = () => plan ? plan(performance.now() - t0) : at;
    const stop = () => { const p = now(); for (const a of anims) a.cancel(); anims = []; plan = null; put(p); };
    put(0);
    return { e, sub: (t) => { if (sub.textContent !== t) sub.textContent = t; }, set: (p) => { if (plan) stop(); if (p > at) put(p); },
      // from here on by itself: evenly up to 95 in the time it took last time, then slower and slower, but it never stands
      run: (ms) => { stop(); const a = at, end = Math.max(95, a + 1), cut = Math.min(98.9, end); plan = (t) => t < ms ? a + (cut - a) * t / ms : cut + (99.4 - cut) * (1 - 1 / (1 + (t - ms) / ms));
        t0 = performance.now(); const T = ms * 12, B = [], F = [], N = []; let last = -1;
        for (let i = 0; i <= 480; i++) { const t = i < 240 ? ms * i / 240 : ms + (T - ms) * (i - 240) / 240, p = plan(t), offset = t / T; B.push({ offset, transform: `scaleX(${p / 100})` }); F.push({ offset, transform: `translateX(${p}%)` }); const n = Math.floor(p); if (n !== last || i === 480) { N.push({ offset, transform: `translateY(${-n * 1.1}em)`, easing: 'steps(1,end)' }); last = n; } }
        const o = { duration: T, fill: 'forwards' }; anims = [bar.animate(B, o), fly.animate(F, o), nums.animate(N, o)]; },
      off: () => { stop(); const p = at, o = { duration: 220, fill: "forwards" }; nums.style.transition = "transform .22s"; bar.animate([{ transform: `scaleX(${p / 100})` }, { transform: 'scaleX(1)' }], o); fly.animate([{ transform: `translateX(${p}%)` }, { transform: 'translateX(100%)' }], o); nums.style.transform = 'translateY(-110em)'; setTimeout(() => { e.style.opacity = 0; }, 230); setTimeout(() => e.remove(), 700); } };
  };
  const learn = { get: (k, d) => { try { return +localStorage.getItem('took ' + G.name + ' ' + k) || d; } catch (e) { return d; } }, put: (k, v) => { try { localStorage.setItem('took ' + G.name + ' ' + k, Math.round(v)); } catch (e) { /* no memory, no harm */ } } };
  const main = panel(base + G.pic, G.name), boot = main.e; boot.id = 'boot'; document.body.append(boot);
  const text = main, say = (t) => { if (!stuck) main.sub(t); }; let stuck = false;
  say('Loading');
  // the game calls this for every load inside it: LOAD.on(name, line below, what it is), LOAD.off()
  let cur = null, curL = 0, curK = "", curT = 0;
  window.LOAD = { on: (name, line, k, pic, late) => { if (cur) { cur.e.remove(); } curK = k; curL = late || 0; curT = performance.now(); cur = panel(base + (pic || G.pic), name); cur.sub(line); if (late) { cur.e.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], { duration: late }); } document.body.append(cur.e); cur.run(learn.get(k, 9000)); },
    off: () => { if (!cur) return; const ms = performance.now() - curT; if (ms < curL * .8) { cur.e.remove(); cur = null; return; } learn.put(curK, Math.max(500, ms * 1.05)); cur.off(); cur = null; } };
  const fail = (t) => { say(t); stuck = true; const b = document.createElement('button'); b.textContent = 'Try again'; b.onclick = () => location.reload(); if (!boot.querySelector('button')) boot.querySelector('.in').append(b); };
  // 3. the game file in pieces, four at a time. A piece that stands still is asked for again. Pieces stay on the computer for the next time.
  const MB = 1048576, got = G.parts.map(() => 0); let kept = null, begun = 0;
  const show = () => { if (begun) { if (built() >= 1) say('Starting the game'); return; } const n = got.reduce((a, b) => a + b, 0), f = Math.min(1, n / G.size); if (f < 1) { main.set(f * 62); say(`Loading: ${Math.round(n / MB)} of ${Math.round(G.size / MB)} MB`); } else { main.set(62); say(built() < 1 ? 'Painting the world' : 'Starting the game'); begun = performance.now(); main.run(learn.get('start', 14000)); } };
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
      P.shaderSource = function (s, t) { t = slim(t); if (rest.length && !known.has(t)) while (rest.length) make(rest.shift());  // the player was faster than the list: hand in all of it now
        text.set(s, t); return O.shaderSource.call(this, s, t); };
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
  // 3b. the second file (voices, music, ways) comes when the first one is there; the game takes it out of window.MORE (more.gd)
  async function later() {
    const L = G.more || []; if (!L.length) return; const all = [];
    for (const p of L) for (let t = 0; ; t++) try {
      const url = base + p, old = kept && await kept.match(url).catch(() => null), stop = new AbortController(), dog = setTimeout(() => stop.abort(), 90000);
      const b = new Uint8Array(await (old || await fetch0(url, { signal: stop.signal }).then((r) => { if (!r.ok) throw new Error("answer " + r.status); return r; })).arrayBuffer()); clearTimeout(dog);
      if (kept && !old) kept.put(url, new Response(b)).catch(() => {}); all.push(b); break;
    } catch (e) { if (t >= 6) return; await new Promise((r) => setTimeout(r, 800 * (t + 1))); }
    const o = new Uint8Array(all.reduce((a, b) => a + b.length, 0)); let n = 0; for (const b of all) { o.set(b, n); n += b.length; } window.MORE = o;
  }
  async function pack() {
    try { const all = await caches.keys(); for (const k of all) if (k.startsWith('game ' + G.name) && k !== G.key || k.startsWith('Drakvarn-sw-cache-')) await caches.delete(k); kept = await caches.open(G.key); } catch (e) { kept = null; }
    const wait = G.parts.map(() => { const p = {}; p.done = new Promise((a, b) => { p.a = a; p.b = b; }); p.done.catch(() => {}); return p; });
    let next = 0; const run = async () => { while (next < wait.length) { const i = next++; await piece(i).then(wait[i].a, wait[i].b); } };
    for (let i = 0; i < 4; i++) run();
    Promise.all(wait.map((p) => p.done)).then(later, () => {});
    let at = 0;
    return new Response(new ReadableStream({ async pull(c) { if (at >= wait.length) { await ahead; show(); return c.close(); } const b = await wait[at].done; wait[at++].done = null; c.enqueue(b); } }), { headers: { 'Content-Type': 'application/octet-stream' } });
  }
  window.fetch = (u, o) => (/(^|\/)play\.pck$/.test(String(u && u.url || u)) ? pack() : fetch0(u, o));
  const watch = setInterval(() => {
    const st = document.getElementById('status'), no = document.getElementById('status-notice');
    if (!st && !window.HOLD) { clearInterval(watch); if (begun) learn.put("start", (performance.now() - begun) * 1.05); boot.id = "gone"; main.off(); } else if (st && no && no.style.display === 'block' && no.textContent) { clearInterval(watch); fail(no.textContent); }
  }, 100);
  // 4. the mouse: a browser gives it only right after a click, so every click asks again as long as the game wants it
  // the whole page goes to full screen, not the picture of the game alone, so that the loading picture can lie on top of it
  { const c = document.getElementById("canvas"), de = document.documentElement; c.requestFullscreen = (o) => de.requestFullscreen(o); const g = Object.getOwnPropertyDescriptor(Document.prototype, "fullscreenElement"); if (g) Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => { const e = g.get.call(document); return e === de ? c : e; } }); }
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
