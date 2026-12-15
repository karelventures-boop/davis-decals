/* Decal generator: words + style + finish + accent -> vector decal designs (SVG).
   Shared by the site (design studio) and admin (order previews, downloads). */
(function () {
  const FONTS = {
    script:  { family: "'Great Vibes', cursive", g: 'Great+Vibes', label: 'Script', size: 1.25, ls: 0 },
    western: { family: "'Rye', serif", g: 'Rye', label: 'Western', size: .92, ls: .02 },
    oldeng:  { family: "'UnifrakturMaguntia', serif", g: 'UnifrakturMaguntia', label: 'Old English', size: 1.05, ls: 0 },
    block:   { family: "'Anton', sans-serif", g: 'Anton', label: 'Block', size: 1, ls: .03, upper: true },
    serif:   { family: "'Cinzel', serif", g: 'Cinzel:wght@700', label: 'Luxury', size: .9, ls: .06, upper: true, weight: 700 }
  };
  const FINISHES = {
    white:  { label: 'Gloss white', swatch: '#f2f2f2' },
    chrome: { label: 'Chrome', swatch: 'linear-gradient(180deg,#fff,#8d9096 45%,#f4f4f4 55%,#5c5f66)' },
    gold:   { label: 'Gold chrome', swatch: 'linear-gradient(180deg,#fff3c0,#b8860b 45%,#ffe9a0 55%,#7a5c0e)' },
    red:    { label: 'Red', swatch: '#e8432e' },
    blue:   { label: 'Blue glitter', swatch: 'radial-gradient(circle at 30% 30%,#9be0ff,#1e8fff 60%,#0b4fb3)' },
    pink:   { label: 'Pink fade', swatch: 'linear-gradient(180deg,#ff4fb0,#a93cff)' },
    black:  { label: 'Matte black', swatch: '#151515' }
  };
  const ACCENTS = { none: 'None', cross: 'Cross', crown: 'Crown', star: 'Texas star', palm: 'Palm' };
  const PLACEMENTS = {
    rear: { label: 'Rear window', w: 1000, h: 420 },
    windshield: { label: 'Windshield banner', w: 1000, h: 220 },
    side: { label: 'Side / door', w: 1000, h: 380 },
    sticker: { label: 'Sticker', w: 700, h: 700 }
  };

  let uid = 0;
  function paint(finish, id) {
    const d = { chrome: ['#ffffff', '#8d9096', '#f6f6f6', '#5c5f66', '#dcdcdc'], gold: ['#fff6cf', '#b8860b', '#ffeaa0', '#7a5c0e', '#f5d77a'],
                pink: ['#ff5fb8', '#ff3ea5', '#d23cff', '#a93cff', '#a93cff'] }[finish];
    if (d) {
      const v = finish === 'pink' ? 'x2="0" y2="1"' : 'x2="0" y2="1"';
      return { defs: `<linearGradient id="${id}" x1="0" y1="0" ${v}>${d.map((c, i) => `<stop offset="${[0, .42, .52, .8, 1][i]}" stop-color="${c}"/>`).join('')}</linearGradient>`, fill: `url(#${id})`, stroke: finish === 'pink' ? 'none' : (finish === 'gold' ? '#5a430a' : '#3a3c40') };
    }
    if (finish === 'blue') {
      let dots = ''; let s = 7;
      for (let i = 0; i < 26; i++) { s = (s * 16807) % 2147483647; const x = s % 24; s = (s * 16807) % 2147483647; const y = s % 24; dots += `<circle cx="${x}" cy="${y}" r="${.6 + (s % 10) / 12}" fill="#e6f7ff" opacity="${.35 + (s % 5) / 10}"/>`; }
      return { defs: `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#1e8fff"/>${dots}</pattern>`, fill: `url(#${id})`, stroke: 'none' };
    }
    const flat = { white: '#f2f2f2', red: '#e8432e', black: '#151515' }[finish] || '#f2f2f2';
    return { defs: '', fill: flat, stroke: finish === 'black' ? '#5b5b5b' : 'none' };
  }

  const ACC = {
    cross: (f) => `<path d="M38 2h24v26h26v22H62v48H38V50H12V28h26z" fill="${f}"/><path d="M43 7h14v26h26v12H57v48H43V45H17V33h26z" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="2.2"/><path d="M45 14c8 4 8 12 0 16m10 22c-8 4-8 12 0 16m-10 6c8 4 8 12 0 16M22 36c6-5 12 5 18 0m20 0c6-5 12 5 18 0" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/>`,
    crown: (f) => `<path d="M8 78 16 28l20 26 14-36 14 36 20-26 8 50z" fill="${f}"/><rect x="8" y="82" width="84" height="12" fill="${f}"/><circle cx="16" cy="24" r="6" fill="${f}"/><circle cx="50" cy="13" r="7" fill="${f}"/><circle cx="84" cy="24" r="6" fill="${f}"/><path d="M14 72h72" stroke="#000" stroke-opacity=".45" stroke-width="2.5"/>`,
    star: (f) => `<circle cx="50" cy="50" r="46" fill="none" stroke="${f}" stroke-width="6"/><path d="m50 12 9.4 28.9H90L65.3 58.8l9.4 28.9L50 69.8 25.3 87.7l9.4-28.9L10 40.9h30.6z" fill="${f}"/>`,
    palm: (f) => `<path d="M49 96c2-22 4-40 1-58l5-1c3 20 1 38-1 59z" fill="${f}"/><path d="M52 36C40 18 22 16 6 24c16-2 30 2 42 14zM52 36c10-20 28-26 44-20-16 0-30 6-40 22zM51 37C34 30 16 38 8 52c12-10 26-14 41-12zM52 37c16-6 32 2 40 16-12-9-25-12-38-11zM51 35c-4-14 2-28 12-34-6 10-8 22-7 34z" fill="${f}"/>`
  };

  function words(s, upper) { s = (s || '').trim(); return upper ? s.toUpperCase() : s; }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* layouts: stack | flank | badge | arch */
  function svg(spec, opts) {
    opts = opts || {};
    const P = PLACEMENTS[spec.placement] || PLACEMENTS.rear;
    const W = P.w, H = P.h, F = FONTS[spec.style] || FONTS.script;
    const id = 'dg' + (++uid);
    const p = paint(spec.finish, id);
    const l1 = words(spec.line1 || 'Your words', F.upper), l2 = words(spec.line2, F.upper);
    const acc = spec.accent && spec.accent !== 'none' ? spec.accent : null;
    const lay = spec.layout || 'stack';
    const sw = p.stroke === 'none' ? '' : ` stroke="${p.stroke}" stroke-width="1.2" paint-order="stroke"`;
    const T = (txt, x, y, size, anchor, extra) =>
      `<text x="${x}" y="${y}" font-family="${F.family}" font-size="${size}"${F.weight ? ` font-weight="${F.weight}"` : ''} letter-spacing="${(F.ls * size).toFixed(1)}" text-anchor="${anchor || 'middle'}" fill="${p.fill}"${sw} data-fit="${extra || W * .9}">${esc(txt)}</text>`;
    const A = (x, y, s) => acc ? `<g transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 100})">${ACC[acc](p.fill)}</g>` : '';
    let body = '';
    const big = Math.min(H * .5, W * .2) * F.size, small = big * .36;
    if (P === PLACEMENTS.windshield) {                       // one long line across the glass
      const s = H * .62 * F.size;
      body = acc ? A(W * .08, H * .5, H * .7) + T(l1 + (l2 ? '  ' + l2 : ''), W * .55, H * .5 + s * .34, s, 'middle', W * .8)
                 : T(l1 + (l2 ? '  ' + l2 : ''), W / 2, H * .5 + s * .34, s, 'middle', W * .94);
    } else if (lay === 'flank' && acc) {                     // Jesus ✝ Saves
      const parts = l1.split(/\s+/); let cut = 1, best = 1e9;   // split where both sides are closest in length
      for (let i = 1; i < parts.length; i++) { const d = Math.abs(parts.slice(0, i).join(' ').length - parts.slice(i).join(' ').length); if (d < best) { best = d; cut = i } }
      const a = parts.slice(0, cut).join(' '), b = parts.slice(cut).join(' ');
      const s = big * .9, as = H * (b && l2 ? .7 : .82), room = W * .5 - as * .42 - W * .03;
      body = T(a, W * .5 - as * .42, H * .47 + s * .3, s, 'end', room) + A(W * .5, H * .42, as) + T(b || l2, W * .5 + as * .42, H * .47 + s * .3, s, 'start', room)
        + (b && l2 ? T(l2, W / 2, H * .96, small * .8, 'middle', W * .6) : '');
    } else if (lay === 'badge') {                            // accent on top, words below
      const as = acc ? H * .42 : 0;
      body = A(W / 2, as * .55, as) + T(l1, W / 2, as + big * .78, big * .85, 'middle', W * .92) + (l2 ? T(l2, W / 2, Math.min(H - 6, as + big * .78 + small * 1.5), small, 'middle', W * .7) : '');
    } else if (lay === 'arch' && l2) {                       // small line arched over the main line
      const r = W * .9, half = W * .36, sag = r - Math.sqrt(r * r - half * half), s2 = Math.min(big * .3, H * .17);
      const y0 = s2 * 1.1 + 8 + sag, s1 = Math.min(big * .78, (H - y0) * .9);
      body = `<defs><path id="${id}a" d="M ${W / 2 - half} ${y0} A ${r} ${r} 0 0 1 ${W / 2 + half} ${y0}"/></defs>`
        + `<text font-family="${F.family}" font-size="${s2.toFixed(1)}" letter-spacing="${(F.ls * s2 + 3).toFixed(1)}" fill="${p.fill}"${sw}${F.weight ? ` font-weight="${F.weight}"` : ''}><textPath href="#${id}a" startOffset="50%" text-anchor="middle">${esc(l2)}</textPath></text>`
        + (acc ? A(W * .09, y0 + (H - y0) * .5, H * .34) + A(W * .91, y0 + (H - y0) * .5, H * .34) : '')
        + T(l1, W / 2, y0 + (H - y0) * .5 + s1 * .3, s1, 'middle', acc ? W * .66 : W * .9);
    } else {                                                 // stack (accent left)
      const as = acc ? H * .7 : 0, cx = acc ? W * .56 : W / 2;
      body = (acc ? A(W * .11, H * .5, as) : '') + T(l1, cx, H * .5 + (l2 ? 0 : big * .32), big, 'middle', acc ? W * .74 : W * .92)
        + (l2 ? T(l2, cx, H * .5 + small * 1.7, small, 'middle', W * .6) : '');
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${opts.width || W}" height="${opts.height || H}" data-decal="1"><defs>${p.defs}</defs><g data-c="1">${body}</g></svg>`;
  }

  /* shrink any text wider than its data-fit width (run once fonts are ready, element in the DOM) */
  function fit(root) {
    root.querySelectorAll('text[data-fit]').forEach(t => {
      const max = +t.dataset.fit; let fs = +t.getAttribute('font-size');
      for (let i = 0; i < 12; i++) { const w = t.getBBox().width; if (w <= max || w === 0) break; fs *= Math.max(.6, max / w * .98); t.setAttribute('font-size', fs.toFixed(1)); t.setAttribute('letter-spacing', (fs * .02).toFixed(1)); }
    });
    // then scale and centre the whole design so nothing leaves the frame
    const svgs = root.matches && root.matches('svg') ? [root] : root.querySelectorAll('svg[data-decal]');
    svgs.forEach(sv => {
      const g = sv.querySelector('g[data-c]'); if (!g) return;
      g.removeAttribute('transform');
      const vb = sv.viewBox.baseVal, b = g.getBBox(); if (!b.width) return;
      const k = Math.min(1, vb.width * .96 / b.width, vb.height * .94 / b.height);
      const tx = vb.width / 2 - (b.x + b.width / 2) * k, ty = vb.height / 2 - (b.y + b.height / 2) * k;
      g.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})`);
    });
  }

  /* four takes on the same words, for the studio */
  function variants(base) {
    const out = [];
    const lays = base.placement === 'windshield' ? ['stack'] : (base.accent && base.accent !== 'none' ? ['flank', 'stack', 'badge', 'arch'] : ['stack', 'badge', 'arch', 'stack']);
    const styles = [base.style, base.style, base.style, base.style === 'script' ? 'oldeng' : 'script'];
    if (base.placement === 'windshield')   // one line, so vary the lettering instead
      return [...new Set([base.style, 'block', 'oldeng', 'script', 'western'])].slice(0, 4).map(s => ({ ...base, layout: 'stack', style: s }));
    for (let i = 0; i < 4; i++) out.push({ ...base, layout: lays[i] === 'arch' && !base.line2 ? 'badge' : lays[i], style: i === 3 && lays[3] === 'stack' ? styles[3] : base.style });
    return out;
  }

  /* fonts embedded so a downloaded SVG/PNG looks right outside the site */
  const FONT_CACHE = {};
  async function fontCSS(style) {
    const F = FONTS[style]; if (FONT_CACHE[style]) return FONT_CACHE[style];
    try {
      const css = await fetch(`https://fonts.googleapis.com/css2?family=${F.g}&display=block`).then(r => r.text());
      const blocks = css.split('@font-face').slice(1);
      const latin = blocks.find(b => /U\+0000-00FF/.test(b)) || blocks[blocks.length - 1];
      const url = latin.match(/url\((https:[^)]+)\)/)[1];
      const buf = await fetch(url).then(r => r.arrayBuffer());
      let bin = ''; const u8 = new Uint8Array(buf); for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      const fam = F.family.split(',')[0];
      return FONT_CACHE[style] = `@font-face{font-family:${fam};src:url(data:font/woff2;base64,${btoa(bin)}) format('woff2');${F.weight ? 'font-weight:' + F.weight + ';' : ''}}`;
    } catch (e) { return ''; }
  }
  async function standalone(svgEl, style) {
    const c = svgEl.cloneNode(true); c.removeAttribute('class'); c.removeAttribute('style');
    const css = await fontCSS(style);
    if (css) { const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; c.insertBefore(st, c.firstChild); }
    return new XMLSerializer().serializeToString(c);
  }
  async function png(svgEl, style, width) {
    const src = await standalone(svgEl, style);
    const vb = svgEl.viewBox.baseVal, w = width || 3000, h = Math.round(w * vb.height / vb.width);
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
    await img.decode();
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
    return new Promise(r => cv.toBlob(r, 'image/png'));
  }
  function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

  window.Decal = { FONTS, FINISHES, ACCENTS, PLACEMENTS, svg, fit, variants, standalone, png, save };
})();
