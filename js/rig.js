/* Truck banner. CSS moves the road, lights, city and wheels (GPU transforms).
   This file only waves the flag: the art is cut into vertical strips, and each strip
   is sheared so its edges meet the next one, giving a smooth wave with no steps.
   Everything pauses while the banner is off screen. */
(function () {
  const rigEl = document.getElementById('rig');
  const svg = document.getElementById('rigSvg');
  if (!rigEl || !svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // fit every flag text to its width so the letters always fit
  function fitText() {
    svg.querySelectorAll('#rgFlagArt text[data-w]').forEach(t => {
      const w = +t.dataset.w, mx = +t.dataset.max;
      // measure on a temporary visible copy (text inside <defs> has no layout)
      const probe = t.cloneNode(true); probe.style.visibility = 'hidden'; svg.appendChild(probe);
      let fs = mx; probe.style.fontSize = fs + 'px';
      for (let j = 0; j < 4; j++) { const len = probe.getComputedTextLength(); if (!len) break; fs = Math.min(mx, fs * w / len); probe.style.fontSize = fs + 'px'; }
      probe.remove();
      t.setAttribute('font-size', fs.toFixed(2));
    });
  }

  const X0 = 40, X1 = 802, POLE = 800, Y0 = 8, H = 184, N = 48, W = (X1 - X0) / N;
  const flag = svg.getElementById('rgFlag');
  const strips = [];
  function buildFlag() {
    flag.innerHTML = '';
    const defs = svg.querySelector('defs');
    for (let i = 0; i < N; i++) {
      const xl = X0 + i * W, cp = document.createElementNS(NS, 'clipPath');
      cp.id = 'rgC' + i;
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', xl - .6); r.setAttribute('y', Y0); r.setAttribute('width', W + 1.2); r.setAttribute('height', H);
      cp.appendChild(r); defs.appendChild(cp);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('clip-path', `url(#rgC${i})`);
      const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#rgFlagArt'); g.appendChild(u);
      const sh = document.createElementNS(NS, 'rect');
      sh.setAttribute('x', xl); sh.setAttribute('y', Y0); sh.setAttribute('width', W); sh.setAttribute('height', H);
      g.appendChild(sh);
      flag.appendChild(g);
      strips.push({ g, sh, xl, xr: xl + W });
    }
  }
  // the flag snaps harder at highway speed: faster, tighter ripples toward the free end
  const wave = (x, t) => { const d = POLE - x; const a = 1.2 + 15 * (d / (X1 - X0)); return a * Math.sin(d * 0.034 - t * 9) + a * .3 * Math.sin(d * 0.08 - t * 14); };
  function drawFlag(t) {
    for (const s of strips) {
      const yl = wave(s.xl, t), yr = wave(s.xr, t), k = (yr - yl) / W;
      s.g.setAttribute('transform', `matrix(1 ${k.toFixed(4)} 0 1 0 ${(yl - k * s.xl).toFixed(2)})`);
      const shade = Math.max(-1, Math.min(1, k * 1.6));
      s.sh.setAttribute('fill', shade > 0 ? '#000' : '#fff');
      s.sh.setAttribute('opacity', (Math.abs(shade) * (shade > 0 ? .16 : .22)).toFixed(3));
    }
  }

  let visible = false, raf = 0, last = 0;
  const start = performance.now();
  function frame(now) {
    if (now - last > 30) { drawFlag((now - start) / 1000); last = now; } // ~30fps is plenty for cloth
    if (visible) raf = requestAnimationFrame(frame);
  }
  function go() {
    fitText(); buildFlag();
    if (reduce) { drawFlag(1.3); rigEl.classList.add('still'); return; }
    drawFlag(0);
    new IntersectionObserver(es => es.forEach(e => {
      visible = e.isIntersecting;
      rigEl.classList.toggle('paused', !visible);
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(frame);
    }), { threshold: 0 }).observe(rigEl);
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
})();
