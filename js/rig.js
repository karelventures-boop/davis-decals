/* Animated truck banner: white Super Duty flying the TSK Decals flag.
   - <use> elements are swapped for real copies so CSS animations (wheels, glow) run.
   - The flag is cut into vertical strips; each strip is sheared so the edges meet
     exactly, which makes a smooth wave with no steps.
   - Wide screens: the rig drives in, then cruises in place. Narrow screens: it drives
     across the band on a loop so the whole flag passes by. */
(function () {
  const svg = document.getElementById('rigSvg');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PRES = ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'opacity', 'mask', 'class', 'filter'];

  function inflate(root) {
    let uses;
    while ((uses = [...root.querySelectorAll('use')].filter(u => !u.closest('defs'))).length) {
      uses.forEach(u => {
        const id = (u.getAttribute('href') || '').slice(1);
        const src = svg.getElementById ? svg.getElementById(id) : document.getElementById(id);
        if (!src) { u.remove(); return; }
        const g = document.createElementNS(NS, 'g');
        const x = +u.getAttribute('x') || 0, y = +u.getAttribute('y') || 0;
        const tf = [u.getAttribute('transform'), (x || y) ? `translate(${x} ${y})` : ''].filter(Boolean).join(' ');
        if (tf) g.setAttribute('transform', tf);
        PRES.forEach(a => { if (u.hasAttribute(a)) g.setAttribute(a, u.getAttribute(a)); });
        const c = src.cloneNode(true); c.removeAttribute('id');
        c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
        g.appendChild(c);
        u.replaceWith(g);
      });
    }
  }

  // fit every flag text to its width so the letters always fit
  function fitText() {
    const live = [...svg.querySelectorAll('#rgFlag text[data-w]')], src = [...svg.querySelectorAll('#rgFlagArt text[data-w]')];
    live.forEach((t, i) => {
      const w = +t.dataset.w, mx = +t.dataset.max;
      let fs = mx; t.style.fontSize = fs + 'px';
      for (let j = 0; j < 4; j++) { const len = t.getComputedTextLength(); if (!len) break; fs = Math.min(mx, fs * w / len); t.style.fontSize = fs + 'px'; }
      if (src[i]) src[i].style.fontSize = fs + 'px';
    });
  }

  // flag strips
  const X0 = 40, X1 = 802, POLE = 800, Y0 = 10, H = 180, N = 72, W = (X1 - X0) / N;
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
  const wave = (x, t) => { const d = POLE - x; const a = 1.5 + 17 * (d / (X1 - X0)); return a * Math.sin(d * 0.03 - t * 5.2) + a * .35 * Math.sin(d * 0.071 - t * 8.3); };
  function drawFlag(t) {
    for (const s of strips) {
      const yl = wave(s.xl, t), yr = wave(s.xr, t), k = (yr - yl) / W;
      s.g.setAttribute('transform', `matrix(1 ${k.toFixed(4)} 0 1 0 ${(yl - k * s.xl).toFixed(2)})`);
      const shade = Math.max(-1, Math.min(1, k * 1.6));
      s.sh.setAttribute('fill', shade > 0 ? '#000' : '#fff');
      s.sh.setAttribute('opacity', (Math.abs(shade) * (shade > 0 ? .16 : .22)).toFixed(3));
    }
  }

  // layout mode
  const rig = svg.getElementById('rgRig');
  let mode = 'wide';
  function setMode() {
    const r = svg.getBoundingClientRect();
    mode = r.width / Math.max(1, r.height) >= 2.6 ? 'wide' : 'narrow';
    svg.setAttribute('preserveAspectRatio', mode === 'wide' ? 'xMidYMid meet' : 'xMidYMid slice');
  }

  inflate(svg);
  let start = performance.now(), enterAt = null, visible = false, raf = 0;
  function frame(now) {
    const t = (now - start) / 1000;
    drawFlag(t);
    let x = 0, y = 0;
    if (mode === 'wide') {
      const e = enterAt == null ? 0 : Math.min(1, (now - enterAt) / 1800);
      const ease = 1 - Math.pow(1 - e, 3);
      x = -1700 * (1 - ease) + Math.sin(t * .45) * 22;
    } else {
      const span = 3300, speed = 300;
      x = ((t * speed) % span) - 1550;
    }
    y = Math.sin(t * 9) * .6;
    rig.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(2)})`);
    if (visible) raf = requestAnimationFrame(frame);
  }
  function go() {
    fitText(); buildFlag(); setMode();
    rig.setAttribute('transform', mode === 'wide' ? 'translate(-1700 0)' : 'translate(-1550 0)');
    if (reduce) { drawFlag(1.3); svg.classList.add('still'); return; }
    new IntersectionObserver(es => {
      es.forEach(e => {
        visible = e.isIntersecting;
        if (visible) { if (enterAt == null) enterAt = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
      });
    }, { threshold: .15 }).observe(svg);
    addEventListener('resize', setMode, { passive: true });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
})();
