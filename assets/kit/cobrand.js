/* Paramijam co-branded graphic builder.
   Drop <div data-pj-cobrand></div> on any page and load this script. Optional attributes:
   data-pov="c-sponsor" (preselect a point of view), data-platform="social", data-code="DU25".
   Everything runs in the visitor's browser: uploaded logos never leave their device. */
(function () {
  var ROOT = document.querySelector('[data-pj-cobrand]');
  if (!ROOT) return;
  var WM_URL = '/assets/paramijam-wordmark-text.svg', PHOTO_URL = '/assets/pj-agenda-hero.jpg';
  var DEFAULT_CODE = 'LETSGO25', JAM = '#20FC8F', INK = '#0B0A0A';
  var DATES = 'JAN 26–28, 2027 · PARK CITY, UT', URL = 'paramijam.com';

  var PLATFORMS = {
    social: { label: 'Social', sub: 'LinkedIn, X, Instagram', sizes: [['LinkedIn / X post', 1200, 627], ['Square post', 1080, 1080], ['Story', 1080, 1920]] },
    email: { label: 'Email', sub: 'Headers + signatures', sizes: [['Email header', 1200, 400], ['Email signature', 1200, 300, 'Shows at 600×150'], ['Square (in-body)', 1080, 1080]] },
    print: { label: 'Print', sub: 'Flyers, cards, signs', sizes: [['Flyer · 8.5×11 in', 2550, 3300, '300 dpi, with QR code'], ['Postcard · 6×4 in', 1800, 1200, '300 dpi, with QR code'], ['Table card · 5×7 in', 1500, 2100, '300 dpi, with QR code']] },
    other: { label: 'Other', sub: 'Slides, screens, web', sizes: [['Square', 1080, 1080], ['Widescreen · 16:9', 1920, 1080], ['Portrait · 4:5', 1080, 1350]] }
  };
  var POVS = [
    ['Company', [['c-sponsor', 'Sponsor company', 'We’re sponsoring'], ['c-partner', 'Partner company (not sponsoring)', 'Proud partner of'], ['c-host', 'Ambassador or host company', 'Join us at', 'Paramijam!'], ['c-attend', 'Attending company', 'Our team is going to']]],
    ['Individual', [['i-host', 'Ambassador or host', 'Join me at', 'Paramijam!'], ['i-speaker', 'Speaker', 'I’m speaking at'], ['i-attend', 'Attendee', 'I’m going to']]]
  ];
  var LEAD = {}, LAST = {}; POVS.forEach(function (g) { g[1].forEach(function (p) { LEAD[p[0]] = p[2]; LAST[p[0]] = p[3] || 'Paramijam.'; }); });
  var STYLES = [['midnight', 'Midnight'], ['jam', 'Jam green'], ['powder', 'Powder day']];

  var st = { platform: ROOT.dataset.platform || '', pov: ROOT.dataset.pov || '', logo: null, logoName: '', logoLight: false, code: ROOT.dataset.code || '', style: 'midnight', person: null, session: '', copyBlock: ROOT.dataset.copy !== 'off' };
  var wmWhite = null, wmBlack = null, photo = null, assetsReady = null;

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = '.cb-copy{display:flex;flex-direction:column;gap:16px;border-top:1px solid #2A2A2A;padding-top:26px}.cb-copy-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:14px}' +
    '.cb-post{border:1px solid #2A2A2A;background:#0B0A0A;display:flex;flex-direction:column}.cb-post header{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #2A2A2A}' +
    '.cb-post header span{font-family:var(--mono,"IBM Plex Mono",monospace);font-weight:700;font-size:11.5px;letter-spacing:.08em;color:var(--jam,#20FC8F);text-transform:uppercase}.cb-post pre{margin:0;padding:16px 14px;white-space:pre-wrap;font-family:inherit;font-size:15px;line-height:1.5;color:rgba(255,255,255,.88)}' +
    '.cb [hidden]{display:none!important}.cb{border:2px solid var(--jam,#20FC8F);background:#0E0E0E;padding:clamp(20px,3vw,40px);display:flex;flex-direction:column;gap:26px}' +
    '.cb h3{margin:0;color:#fff;font-size:clamp(20px,2vw,26px);letter-spacing:-.03em}.cb-q{display:flex;flex-direction:column;gap:12px}' +
    '.cb-ql{font-family:var(--mono,"IBM Plex Mono",monospace);font-weight:700;font-size:12px;letter-spacing:.08em;color:#BFBFBF;text-transform:uppercase}.cb-ql b{color:var(--jam,#20FC8F);margin-right:8px}' +
    '.cb-opts{display:flex;flex-wrap:wrap;gap:8px}.cb-opt{cursor:pointer;text-align:left;padding:12px 16px;border:1px solid #343434;background:transparent;color:#fff;font:inherit;display:flex;flex-direction:column;gap:3px;min-width:150px}' +
    '.cb-opt b{font-family:var(--mono,"IBM Plex Mono",monospace);font-size:13px;letter-spacing:.04em;text-transform:uppercase}.cb-opt span{font-size:13px;color:#8C8C8C}' +
    '.cb-opt[aria-pressed=true]{background:var(--jam,#20FC8F);border-color:var(--jam,#20FC8F);color:#000}.cb-opt[aria-pressed=true] span{color:#0B3B22}' +
    '.cb-grp{display:flex;flex-direction:column;gap:8px}.cb-grp>i{font-style:normal;font-family:var(--mono,"IBM Plex Mono",monospace);font-size:11px;letter-spacing:.08em;color:#8C8C8C;text-transform:uppercase}' +
    '.cb-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}.cb input[type=text]{background:#141414;border:1px solid #343434;color:#fff;padding:14px;font-family:var(--mono,"IBM Plex Mono",monospace);font-size:16px;letter-spacing:.06em;text-transform:uppercase;outline:none;min-width:240px}' +
    '.cb input[type=text]:focus{border-color:var(--jam,#20FC8F)}.cb-file{cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border:1px dashed #595959;color:#fff;font-family:var(--mono,"IBM Plex Mono",monospace);font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase}' +
    '.cb-file:hover{border-color:var(--jam,#20FC8F);color:var(--jam,#20FC8F)}.cb-file input{display:none}.cb-logo{height:44px;max-width:160px;background:#fff;padding:6px 10px;object-fit:contain}' +
    '.cb-hint{font-size:13px;color:#8C8C8C;line-height:1.45}.cb-err{font-family:var(--mono,"IBM Plex Mono",monospace);font-size:12.5px;color:#FF273B;min-height:1em}' +
    '.cb-link{background:none;border:0;color:#BFBFBF;text-decoration:underline;cursor:pointer;font:inherit;font-size:13px;padding:0}' +
    '.cb-out{display:flex;flex-direction:column;gap:18px;border-top:1px solid #2A2A2A;padding-top:26px}.cb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:18px;align-items:start}' +
    '.cb-card{display:flex;flex-direction:column;gap:10px}.cb-card canvas{width:100%;height:auto;display:block;border:1px solid #2A2A2A;background:#000}' +
    '.cb-meta{display:flex;justify-content:space-between;align-items:center;gap:8px;font-family:var(--mono,"IBM Plex Mono",monospace);font-weight:700;font-size:11px;letter-spacing:.06em;color:#8C8C8C;text-transform:uppercase}' +
    '.cb-dl{cursor:pointer;background:transparent;border:1px solid #343434;color:#fff;padding:8px 11px;font-family:var(--mono,"IBM Plex Mono",monospace);font-weight:700;font-size:11px;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}.cb-dl:hover{border-color:var(--jam,#20FC8F);color:var(--jam,#20FC8F)}';
  document.head.appendChild(css);
  if (!document.querySelector('link[data-cb-font]')) { var lf = document.createElement('link'); lf.rel = 'stylesheet'; lf.dataset.cbFont = '1'; lf.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@700;800&family=IBM+Plex+Mono:wght@700&display=swap'; document.head.appendChild(lf); }

  /* ---------- markup ---------- */
  function chip(name, val, label, sub, on) { return '<button type="button" class="cb-opt" data-n="' + name + '" data-v="' + val + '" aria-pressed="' + (on ? 'true' : 'false') + '"><b>' + label + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</button>'; }
  ROOT.innerHTML = '<div class="cb">' +
    '<div class="cb-q"><div class="cb-ql"><b>01</b>What platform is this for?</div><div class="cb-opts">' + Object.keys(PLATFORMS).map(function (k) { return chip('platform', k, PLATFORMS[k].label, PLATFORMS[k].sub, st.platform === k); }).join('') + '</div><div class="cb-err" data-e="platform"></div></div>' +
    '<div class="cb-q"><div class="cb-ql"><b>02</b>What point of view are you sharing from?</div>' + POVS.map(function (g) { return '<div class="cb-grp"><i>' + g[0] + '</i><div class="cb-opts">' + g[1].map(function (p) { return chip('pov', p[0], p[1], '', st.pov === p[0]); }).join('') + '</div></div>'; }).join('') + '<div class="cb-err" data-e="pov"></div></div>' +
    '<div class="cb-q"><div class="cb-ql"><b>03</b>Add your logo? <span style="color:#8C8C8C">(optional)</span></div><div class="cb-row"><label class="cb-file">↑ Upload logo<input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp"></label><img class="cb-logo" alt="" hidden><button type="button" class="cb-link" data-act="rmlogo" hidden>Remove</button></div><div class="cb-hint">PNG or SVG with a transparent background works best. It sits on a white tile, so dark logos look great. Your file stays on your device.</div><div class="cb-err" data-e="logo"></div></div>' +
    '<div class="cb-q"><div class="cb-ql"><b>04</b>Have a discount code to add? <span style="color:#8C8C8C">(optional)</span></div><div class="cb-row"><input type="text" maxlength="20" placeholder="' + DEFAULT_CODE + '" value="' + (st.code || '') + '" aria-label="Discount code"></div><div class="cb-hint">Leave it blank and we’ll use <b style="color:#fff">' + DEFAULT_CODE + '</b> for 25% off any ticket.</div><div class="cb-err" data-e="code"></div></div>' +
    '<div><button type="button" class="pj-btn" data-act="go"><span class="pj-car">&gt;</span> GENERATE PARAMIJAM GRAPHICS</button></div>' +
    '<div class="cb-out" hidden><div class="cb-row" style="justify-content:space-between"><h3>Your co-branded graphics.</h3><div class="cb-opts" data-styles>' + STYLES.map(function (s) { return chip('style', s[0], s[1], '', s[0] === st.style); }).join('') + '</div></div><div class="cb-grid"></div><div class="cb-copy"></div><div class="cb-hint">Tag <b style="color:#fff">@Paramify</b> when you post. Need another size or a custom design? Email <a href="mailto:paramijam@paramify.com">paramijam@paramify.com</a>.</div></div>' +
    '</div>';
  var Q = function (s) { return ROOT.querySelector(s); }, QA = function (s) { return ROOT.querySelectorAll(s); };
  function err(k, m) { var e = Q('[data-e="' + k + '"]'); if (e) e.textContent = m ? '> ' + m : ''; }

  ROOT.addEventListener('click', function (e) {
    var b = e.target.closest('.cb-opt');
    if (b) {
      st[b.dataset.n] = b.dataset.v; err(b.dataset.n, '');
      QA('.cb-opt[data-n="' + b.dataset.n + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (b.dataset.n === 'style' && !Q('.cb-out').hidden) render();
      return;
    }
    var a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'rmlogo') { st.logo = null; st.logoLight = false; Q('.cb-logo').hidden = true; a.hidden = true; Q('input[type=file]').value = ''; }
    if (a.dataset.act === 'go') generate();
  });
  Q('input[type=file]').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; err('logo', ''); if (!f) return;
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(f.type)) { err('logo', 'Use a PNG, JPG, SVG or WebP file.'); return; }
    if (f.size > 8e6) { err('logo', 'That file is over 8 MB. Try a smaller version.'); return; }
    var r = new FileReader();
    r.onload = function () { var im = new Image(); im.onload = function () { st.logo = im; st.logoName = f.name; st.logoLight = isLight(im); var p = Q('.cb-logo'); p.src = r.result; p.style.background = st.logoLight ? '#141414' : '#fff'; p.hidden = false; Q('[data-act="rmlogo"]').hidden = false; if (!Q('.cb-out').hidden) render(); }; im.onerror = function () { err('logo', 'We couldn’t read that image. Try a PNG.'); }; im.src = r.result; };
    r.readAsDataURL(f);
  });
  Q('input[type=text]').addEventListener('input', function (e) { err('code', ''); var v = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (v !== e.target.value) e.target.value = v; st.code = v; });

  function isLight(img) { try { var c = document.createElement('canvas'), n = 48; c.width = n; c.height = Math.max(1, Math.round(n * img.height / img.width)); var x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); var d = x.getImageData(0, 0, c.width, c.height).data, s = 0, k = 0; for (var i = 0; i < d.length; i += 4) { if (d[i + 3] > 128) { s += (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114); k++; } } return k > 0 && s / k > 205; } catch (e) { return false; } }
  /* ---------- assets ---------- */
  function loadImg(src) { return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src; }); }
  function svgImg(txt, color) {
    txt = txt.replace(/<metadata>[\s\S]*?<\/metadata>/, '').replace(/fill="#FFFFFF"/gi, 'fill="' + color + '"');
    var vb = (txt.match(/viewBox="([^"]+)"/) || [])[1]; var p = vb ? vb.split(/\s+/).map(Number) : [0, 0, 518, 100];
    txt = txt.replace('<svg ', '<svg width="' + Math.round(p[2] * 4) + '" height="' + Math.round(p[3] * 4) + '" ');
    return loadImg(URL_.createObjectURL(new Blob([txt], { type: 'image/svg+xml' })));
  }
  var URL_ = window.URL || window.webkitURL;
  function ready() {
    if (!assetsReady) assetsReady = Promise.all([
      fetch(WM_URL).then(function (r) { return r.text(); }).then(function (t) { return Promise.all([svgImg(t, '#FFFFFF'), svgImg(t, '#000000')]); }).then(function (w) { wmWhite = w[0]; wmBlack = w[1]; }),
      loadImg(PHOTO_URL).then(function (i) { photo = i; }).catch(function () {}),
      document.fonts ? Promise.all([document.fonts.load('800 100px Inter'), document.fonts.load('700 40px Inter'), document.fonts.load('700 40px "IBM Plex Mono"')]).catch(function () {}) : Promise.resolve()
    ]);
    return assetsReady;
  }

  /* ---------- drawing ---------- */
  var SANS = 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif', MONO = '"IBM Plex Mono", ui-monospace, Menlo, monospace';
  function font(px, w, mono) { return (w || 800) + ' ' + Math.round(px) + 'px ' + (mono ? MONO : SANS); }
  function spaced(ctx, txt, x, y, px, ls, align) { // letter-spaced mono text
    var w = 0, chars = txt.split(''); chars.forEach(function (c) { w += ctx.measureText(c).width + px * ls; }); w -= px * ls;
    var sx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x; ctx.textAlign = 'left';
    chars.forEach(function (c) { ctx.fillText(c, sx, y); sx += ctx.measureText(c).width + px * ls; }); return w;
  }
  function wrap(ctx, words, maxW) { var lines = [], cur = ''; words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  // Fit the headline (lead + "Paramijam.") into a box: returns {size, lines}
  function fitHead(ctx, lead, maxW, maxH, start, maxLines, last) {
    last = last || 'Paramijam.';
    for (var s = start; s > 12; s -= 2) {
      ctx.font = font(s);
      var ll = wrap(ctx, lead.split(' '), maxW);
      if (ctx.measureText(last).width > maxW) continue;
      var lines = ll.concat([last]);
      if (lines.length <= maxLines && lines.length * s * 0.95 <= maxH) return { size: s, lines: lines, last: last };
    }
    return { size: 12, lines: [lead, last] };
  }
  function drawHead(ctx, hd, x, y, accent, ink) { // y = top of block
    ctx.font = font(hd.size); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    hd.lines.forEach(function (l, i) {
      var by = y + hd.size * 0.8 + i * hd.size * 0.93, last = i === hd.lines.length - 1;
      var lw = hd.last || 'Paramijam.';
      if (last && l !== lw && l.slice(-lw.length) === lw) { var lead = l.slice(0, -lw.length); ctx.fillStyle = ink; ctx.fillText(lead, x, by); ctx.fillStyle = accent; ctx.fillText(lw, x + ctx.measureText(lead).width, by); }
      else { ctx.fillStyle = last ? accent : ink; ctx.fillText(l, x, by); }
    });
    return y + hd.lines.length * hd.size * 0.93;
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  // Paramijam wordmark × partner logo. Returns width used.
  function lockup(ctx, x, y, h, dark, logo, align, maxW, logoLight) {
    var wm = dark ? wmBlack : wmWhite, wmW = wm ? h * wm.width / wm.height : h * 5.2;
    var chipH = h * 1.75, chipW = 0, lw = 0, lh = 0;
    if (logo) { var pad = chipH * 0.16, ar = logo.width / logo.height; lh = chipH - pad * 2; lw = lh * ar; var maxLw = Math.min(chipH * 3.4, (maxW || 1e9) - wmW - h * 1.6) - pad * 2; if (lw > maxLw) { lw = maxLw; lh = lw / ar; } chipW = lw + pad * 2; }
    var gap = h * 0.55, xw = logo ? h * 0.5 : 0, total = wmW + (logo ? gap * 2 + xw + chipW : 0);
    var sx = align === 'right' ? x - total : x, cy = y + chipH / 2;
    if (wm) ctx.drawImage(wm, sx, cy - h * 0.62, wmW, h);
    if (logo) {
      ctx.strokeStyle = dark ? '#000' : 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(2, h * 0.07); var cx = sx + wmW + gap + xw / 2, d = xw / 2;
      ctx.beginPath(); ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d); ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx - d, cy + d); ctx.stroke();
      var kx = sx + wmW + gap * 2 + xw; ctx.fillStyle = logoLight ? '#141414' : '#fff'; rr(ctx, kx, y, chipW, chipH, chipH * 0.12); ctx.fill();
      if (dark || logoLight) { ctx.strokeStyle = logoLight && !dark ? 'rgba(255,255,255,.35)' : '#000'; ctx.lineWidth = Math.max(2, h * 0.05); ctx.stroke(); }
      ctx.drawImage(logo, kx + (chipW - lw) / 2, y + (chipH - lh) / 2, lw, lh);
    }
    return { w: total, h: chipH };
  }
  function grid(ctx, W, H, step, color) { ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath(); for (var x = step; x < W; x += step) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); } for (var y = step; y < H; y += step) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); } ctx.stroke(); }
  function cover(ctx, img, x, y, w, h, focusY) { var s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) * (focusY == null ? 0.5 : focusY), iw, ih); }
  function codeLine(code) { return /75$/.test(code) ? '75% OFF TICKETS WITH CODE' : /25$/.test(code) ? '25% OFF ANY TICKET' : 'SAVE ON TICKETS WITH CODE'; }
  // The green (or black) code block. Returns nothing; fills box.
  function codeBox(ctx, x, y, w, h, code, theme, vertical, qr) {
    var bg = theme === 'jam' ? INK : JAM, fg = theme === 'jam' ? JAM : '#000';
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h); ctx.fillStyle = fg; ctx.strokeStyle = fg; ctx.textBaseline = 'middle';
    var u = Math.min(w, h), dashW;
    if (vertical) {
      var p = w * 0.1, s1 = Math.min(w * 0.065, h * 0.06, (w - p * 2) / (codeLine(code).length * 0.68)), sc = Math.min(w * 0.13, h * 0.12, (w - p * 2) / (code.length * 0.72 + 0.8));
      var yy = qr ? [0.13, 0.33, 0.53] : [0.2, 0.5, 0.8];
      ctx.font = font(s1, 700, true); var ty = y + h * yy[0]; spaced(ctx, codeLine(code), x + p, ty, s1, 0.06);
      ctx.font = font(sc, 700, true); var cw = ctx.measureText(code).width + code.length * sc * 0.04; var bx = x + p, by = y + h * yy[1] - sc * 0.9;
      ctx.lineWidth = Math.max(2, sc * 0.06); ctx.setLineDash([sc * 0.18, sc * 0.12]); ctx.strokeRect(bx, by, cw + sc * 0.8, sc * 1.8); ctx.setLineDash([]);
      spaced(ctx, code, bx + sc * 0.4, by + sc * 0.92, sc, 0.04);
      ctx.font = font(s1 * 1.15, 700, true); spaced(ctx, URL.toUpperCase() + ' →', x + p, y + h * yy[2], s1 * 1.15, 0.06);
      if (qr) { var qsz = Math.min(h * 0.3, w - p * 2); drawQR(ctx, qr, x + p, y + h * 0.64, qsz, fg, bg); }
      return;
    }
    var pad = h * 0.26, sc2 = h * 0.38;
    ctx.font = font(sc2, 700, true); var cw2 = ctx.measureText(code).width + code.length * sc2 * 0.04 + sc2 * 0.8, cx2 = x + w - pad - cw2;
    if (qr) { var qs = h * 0.78; drawQR(ctx, qr, x + w - pad * 0.6 - qs, y + (h - qs) / 2, qs, fg, bg); cx2 -= qs + pad * 0.6; }
    ctx.lineWidth = Math.max(2, sc2 * 0.06); ctx.setLineDash([sc2 * 0.18, sc2 * 0.12]); ctx.strokeRect(cx2, y + h * 0.2, cw2, h * 0.6); ctx.setLineDash([]);
    spaced(ctx, code, cx2 + sc2 * 0.4, y + h / 2 + 1, sc2, 0.04);
    var s3 = Math.min(h * 0.17, (cx2 - x - pad * 1.6) / 17);
    ctx.font = font(s3, 700, true); spaced(ctx, codeLine(code), x + pad, y + h * 0.36, s3, 0.06);
    ctx.font = font(s3 * 1.35, 700, true); spaced(ctx, URL.toUpperCase() + ' →', x + pad, y + h * 0.66, s3 * 1.35, 0.06);
  }
  function drawQR(ctx, qr, x, y, size, fg, bg) {
    var n = qr.getModuleCount(), q = 2, cell = size / (n + q * 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size); ctx.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(Math.floor(x + (c + q) * cell), Math.floor(y + (r + q) * cell), Math.ceil(cell), Math.ceil(cell));
  }

  // Speaker / person row: round headshot + name + title. Returns {w, h}.
  function personRow(ctx, x, y, size, pr, ink, sub, maxW) {
    if (pr.img) { ctx.save(); ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2); ctx.closePath(); ctx.clip(); cover(ctx, pr.img, x, y, size, size, 0.25); ctx.restore();
      ctx.strokeStyle = JAM; ctx.lineWidth = Math.max(3, size * 0.035); ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2); ctx.stroke(); }
    var tx = x + (pr.img ? size * 1.18 : 0), tw = maxW - (tx - x), ns = size * 0.3, ts = size * 0.17;
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.font = font(ns, 800); while (ns > 10 && ctx.measureText(pr.name).width > tw) { ns -= 1; ctx.font = font(ns, 800); }
    ctx.fillStyle = ink; ctx.fillText(pr.name, tx, y + size * 0.47);
    var line = [pr.title, pr.co].filter(Boolean).join(' · ');
    ctx.font = font(ts, 700); var ll = wrap(ctx, line.split(' '), tw).slice(0, 2);
    ctx.fillStyle = sub; ll.forEach(function (l, i) { ctx.fillText(l, tx, y + size * 0.47 + ts * 1.45 * (i + 1)); });
    return { w: maxW, h: size };
  }
  function drawPersonOrLockup(ctx, x, y, h, dark, o, maxW, ink, sub) {
    if (o.person) return personRow(ctx, x, y, h * 2.6, o.person, ink, sub, maxW);
    return lockup(ctx, x, y, h, dark, o.logo, 'left', maxW, o.logoLight);
  }
  function draw(cv, W, H, o) {
    var ctx = cv.getContext('2d'), th = o.style, dark = th === 'jam', ink = dark ? '#000' : '#fff', accent = dark ? '#000' : JAM, sub = dark ? 'rgba(0,0,0,.72)' : 'rgba(255,255,255,.78)';
    cv.width = W; cv.height = H;
    ctx.fillStyle = dark ? JAM : INK; ctx.fillRect(0, 0, W, H);
    var ar = W / H, lead = LEAD[o.pov] || 'See you at', lastW = LAST[o.pov] || 'Paramijam.', code = o.code || DEFAULT_CODE;
    if (th !== 'powder') grid(ctx, W, H, Math.round(Math.min(W, H) / 12), dark ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)');

    if (ar >= 2.6) { // ---------- banner (email header / signature)
      if (th === 'powder' && photo) { cover(ctx, photo, 0, 0, W, H, 0.35); ctx.fillStyle = 'rgba(11,10,10,.72)'; ctx.fillRect(0, 0, W, H); }
      var p = H * 0.14, cbW = Math.min(W * 0.32, H * 1.45), lx = p, avail = W - cbW - p * 3;
      var lu = o.person ? personRow(ctx, lx, p, H * 0.3, o.person, ink, sub, avail) : lockup(ctx, lx, p, H * 0.13, dark, o.logo, 'left', avail, o.logoLight);
      var hd = fitHead(ctx, lead, avail, H - p * 2.6 - lu.h - H * 0.12, H * 0.3, 2, lastW);
      if (hd.lines.length > 1 && ctx.measureText(hd.lines.join(' ')).width < avail) hd.lines = [hd.lines.join(' ')];
      ctx.font = font(hd.size); var y2 = drawHead(ctx, hd, lx, p + lu.h + H * 0.07, accent, ink);
      ctx.font = font(H * 0.075, 700, true); ctx.fillStyle = sub; ctx.textBaseline = 'alphabetic'; spaced(ctx, DATES, lx, Math.min(H - p * 0.7, y2 + H * 0.12), H * 0.075, 0.06);
      codeBox(ctx, W - p - cbW, p, cbW, H - p * 2, code, th, true, null);
      return;
    }
    if (ar > 1.25) { // ---------- landscape
      var pd = H * 0.09, colW = W * 0.62 - pd;
      if (th === 'powder' && photo) { cover(ctx, photo, 0, 0, W, H, 0.4); ctx.fillStyle = 'rgba(11,10,10,.62)'; ctx.fillRect(0, 0, W, H); }
      drawPersonOrLockup(ctx, pd, pd, H * 0.07, dark, o, colW, ink, sub);
      var hd2 = fitHead(ctx, lead, colW, H * 0.5, H * 0.17, 4, lastW), bottom = H - pd - H * 0.08;
      var hh = hd2.lines.length * hd2.size * 0.93; drawHead(ctx, hd2, pd, bottom - hh, accent, ink);
      ctx.font = font(H * 0.034, 700, true); ctx.fillStyle = sub; ctx.textBaseline = 'alphabetic'; spaced(ctx, DATES, pd, H - pd, H * 0.034, 0.06);
      var bw = W * 0.38 - pd * 1.4; codeBox(ctx, W - pd - bw, pd, bw, H - pd * 2, code, th, true, o.qr);
      return;
    }
    // ---------- square / portrait
    var P = W * 0.067, top = P, isTall = ar < 0.8;
    if (th === 'powder' && photo) {
      if (isTall) {
        var ph = H * 0.42; cover(ctx, photo, 0, 0, W, ph, 0.3);
        var g = ctx.createLinearGradient(0, ph * 0.45, 0, ph); g.addColorStop(0, 'rgba(11,10,10,0)'); g.addColorStop(1, INK); ctx.fillStyle = g; ctx.fillRect(0, 0, W, ph);
        ctx.fillStyle = 'rgba(11,10,10,.25)'; ctx.fillRect(0, 0, W, ph * 0.3);
      } else { cover(ctx, photo, 0, 0, W, H, 0.35); ctx.fillStyle = 'rgba(11,10,10,.66)'; ctx.fillRect(0, 0, W, H); }
    }
    var lu2 = drawPersonOrLockup(ctx, P, top, W * (isTall ? 0.07 : 0.065), dark, o, W - P * 2, ink, sub);
    if (o.person && wmWhite) { var wmI = dark ? wmBlack : wmWhite, wmH = W * 0.04; ctx.drawImage(wmI, W - P - wmH * wmI.width / wmI.height, top + lu2.h + W * 0.03, wmH * wmI.width / wmI.height, wmH); }
    if (!isTall || th !== 'powder') { ctx.font = font(W * 0.02, 700, true); ctx.fillStyle = sub; ctx.textBaseline = 'middle'; if (!o.logo && !o.person) spaced(ctx, 'JAN 26–28, 2027', W - P, top + lu2.h / 2, W * 0.02, 0.06, 'right'); }
    var boxH = Math.min(W * 0.15, H * 0.12), boxY = H - P - boxH, tagS = W * 0.031;
    var tagY = boxY - W * 0.055, hdMaxH = (tagY - tagS * 1.6) - (top + lu2.h + W * 0.12);
    var hd3 = fitHead(ctx, lead, W - P * 2, Math.min(hdMaxH, isTall ? H * 0.34 : H * 0.42), W * (isTall ? 0.15 : 0.13), 4, lastW);
    var blockH = hd3.lines.length * hd3.size * 0.93, headY = tagY - tagS * 1.8 - blockH - W * 0.05;
    ctx.font = font(W * 0.022, 700, true); ctx.fillStyle = accent; ctx.textBaseline = 'alphabetic';
    spaced(ctx, '> ' + DATES, P, headY - W * 0.03, W * 0.022, 0.06);
    drawHead(ctx, hd3, P, headY, accent, ink);
    ctx.font = font(tagS, 700); ctx.fillStyle = sub; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    var tagTxt = o.session ? 'Catch my session: ' + o.session : 'Party like it’s 1999. Authorize like it’s 2027.'; while (ctx.measureText(tagTxt).width > W - P * 2 && tagS > 10) { tagS -= 1; ctx.font = font(tagS, 700); }
    ctx.fillText(tagTxt, P, tagY);
    codeBox(ctx, P, boxY, W - P * 2, boxH, code, th, false, o.qr);
  }

  /* ---------- generate ---------- */
  var qrLib = null;
  function needQR() { return st.platform === 'print'; }
  function loadQR() {
    if (qrLib || !needQR()) return Promise.resolve();
    return new Promise(function (res) { if (window.qrcode) { qrLib = window.qrcode; return res(); } var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'; s.onload = function () { qrLib = window.qrcode; res(); }; s.onerror = function () { res(); }; document.head.appendChild(s); });
  }
  function makeQR() { if (!qrLib || !needQR()) return null; var q = qrLib(0, 'M'); q.addData('https://www.paramijam.com/?utm_source=print&utm_medium=cobrand&utm_campaign=' + encodeURIComponent((st.pov || 'kit'))); q.make(); return q; }
  function generate() {
    var ok = true;
    if (!st.platform) { err('platform', 'Pick a platform.'); ok = false; }
    if (!st.pov) { err('pov', 'Pick who you’re sharing as.'); ok = false; }
    if (st.code && !/^[A-Z0-9-]{3,20}$/.test(st.code)) { err('code', 'Codes are 3–20 letters or numbers.'); ok = false; }
    if (!ok) return;
    var btn = Q('[data-act="go"]'); btn.disabled = true; btn.lastChild.textContent = ' GENERATING…';
    Promise.all([ready(), loadQR()]).then(function () { render(); Q('.cb-out').hidden = false; Q('.cb-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); })
      .catch(function () { err('pov', 'Something went wrong loading the artwork. Refresh and try again.'); })
      .then(function () { btn.disabled = false; btn.lastChild.textContent = ' GENERATE PARAMIJAM GRAPHICS'; });
  }
  /* ---------- copy templates ---------- */
  var ABOUT = 'three days of continuous authorization, GRC engineering and FedRAMP 20x for teams pursuing federal ATOs, with keynotes, hands-on workshops, CPE credit, fresh powder and a lot of ’90s nostalgia';
  var COPY = {
    'c-sponsor': { li: 'We’re proud to sponsor Paramijam, January 26–28 in Park City: ' + ABOUT + '. Come find our team there.', x: 'We’re sponsoring #Paramijam in Park City, Jan 26–28. Come find us.', subj: 'Join us at Paramijam in Park City (Jan 26–28)', open: 'We’re sponsoring Paramijam this January 26–28 in Park City, Utah, and we’d love to see you there.', close: 'Let me know if you’re going and we’ll set up time to connect.' },
    'c-partner': { li: 'Proud to partner with Paramify on Paramijam, January 26–28 in Park City: ' + ABOUT + '. If federal ATOs are on your roadmap, this is the room to be in.', x: 'Proud partner of #Paramijam. Park City, Jan 26–28. See you there.', subj: 'You should be at Paramijam (Jan 26–28, Park City)', open: 'We’re partnering with Paramify on Paramijam this January 26–28 in Park City, Utah, and I think it’s worth your time.', close: 'If you go, let me know so we can connect while we’re there.' },
    'c-host': { li: 'Join us at Paramijam! January 26–28 in Park City: ' + ABOUT + '. We’ll be there hosting and we’d love to see you.', x: 'Join us at #Paramijam! Park City, Jan 26–28.', subj: 'Join us at Paramijam (Jan 26–28, Park City)', open: 'We’re hosting at Paramijam this January 26–28 in Park City, Utah, and we’d love for you to join us.', close: 'Reply and let us know if you’re coming. We’ll save you a seat.' },
    'c-attend': { li: 'Our team is heading to Paramijam, January 26–28 in Park City: ' + ABOUT + '. If you’re going too, let’s connect.', x: 'Our team is going to #Paramijam in Park City, Jan 26–28. Who else is in?', subj: 'Are you going to Paramijam? (Jan 26–28)', open: 'Our team is heading to Paramijam this January 26–28 in Park City, Utah, and I’d love for you to come too.', close: 'Let me know if you’re in and we’ll find time to meet up.' },
    'i-host': { li: 'Join me at Paramijam! January 26–28 in Park City: ' + ABOUT + '. I’m an ambassador, and I’d love to see you there.', x: 'Join me at #Paramijam! Park City, Jan 26–28.', subj: 'Join me at Paramijam (Jan 26–28, Park City)', open: 'I’m a Paramijam ambassador, and I’d love for you to join me in Park City this January 26–28.', close: 'Let me know if you’re coming. I’ll make sure you meet the right people.' },
    'i-speaker': { li: 'I’m speaking at Paramijam, January 26–28 in Park City: ' + ABOUT + '. Come to my session, then let’s hit the mountain.', x: 'I’m speaking at #Paramijam in Park City, Jan 26–28. Come say hi.', subj: 'I’m speaking at Paramijam. Come join me (Jan 26–28)', open: 'I’m speaking at Paramijam this January 26–28 in Park City, Utah, and I’d love to see you in the room.', close: 'Let me know if you’re coming and I’ll save you a seat at my session.' },
    'i-attend': { li: 'I’m heading to Paramijam, January 26–28 in Park City: ' + ABOUT + '. If you work on federal ATOs, come with me.', x: 'I’m going to #Paramijam in Park City, Jan 26–28. Who’s coming with me?', subj: 'Want to come to Paramijam with me? (Jan 26–28)', open: 'I’m going to Paramijam this January 26–28 in Park City, Utah, and I think you’d get a lot out of it.', close: 'Let me know if you’re in. It’s more fun with friends.' }
  };
  function winterOn() { return Date.now() < Date.parse('2026-12-22T00:00:00-07:00'); }
  function copySet(povArg, codeArg, sessionArg) {
    var pov = povArg || st.pov, ses = sessionArg != null ? sessionArg : st.session;
    var c = COPY[pov] || COPY['i-attend'], code = codeArg || st.code || DEFAULT_CODE, def = code === DEFAULT_CODE;
    if (pov === 'i-speaker' && ses) { c = Object.assign({}, c, { li: c.li.replace('Come to my session,', 'Come to my session, “' + ses + '”,'), x: c.x.replace('Come say hi.', 'Catch my session: ' + ses + '.'), open: c.open + ' My session is “' + ses + '.”' }); }
    var p75 = /75$/.test(code), p25 = /25$/.test(code);
    var offer = p75 ? 'Use code ' + code + ' for 75% off GA, Preferred and VIP tickets' : p25 ? 'Use code ' + code + ' for 25% off any ticket' : 'Use code ' + code + ' to save on your ticket';
    var shortOffer = p75 ? '75% off with code ' + code : p25 ? '25% off with code ' + code : 'Save with code ' + code;
    var winter = winterOn() ? '\n\nP.S. Preferred, VIP and Black tickets bought by December 21 include a free winter activity: skiing, snowboarding, bobsledding or snowmobiling (with Black).' : '';
    return [
      ['LinkedIn post', c.li + '\n\n' + offer + ' → https://www.paramijam.com\n\n#Paramijam @Paramify' + winter],
      ['Short post · X, Instagram, Threads', c.x + ' ' + shortOffer + ' → paramijam.com'],
      ['Email · subject line', c.subj],
      ['Email · body', 'Hi [first name],\n\n' + c.open + ' Paramijam is ' + ABOUT + '.\n\n' + offer + ': https://www.paramijam.com' + winter.replace('\n\nP.S.', '\n\nOne more thing:') + '\n\n' + c.close + '\n\n[Your name]'],
      ['Text, DM or Slack', c.open + ' ' + offer + ' at paramijam.com.']
    ];
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]; }); }
  function renderCopy() {
    var el = Q('.cb-copy'), set = copySet();
    el.innerHTML = '<h3>Need some social or email copy to help?</h3><div class="cb-hint" style="margin-top:-6px">Copy, paste and make it sound like you. It already has your code and the link.</div><div class="cb-copy-grid">' +
      set.map(function (x, i) { return '<div class="cb-post"><header><span>' + x[0] + '</span><button type="button" class="cb-dl" data-copy="' + i + '">COPY</button></header><pre>' + esc(x[1]) + '</pre></div>'; }).join('') + '</div>';
    el.querySelectorAll('[data-copy]').forEach(function (b) {
      b.onclick = function () {
        var txt = set[+b.dataset.copy][1], done = function () { b.textContent = 'COPIED ✓'; setTimeout(function () { b.textContent = 'COPY'; }, 1400); };
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { fb(txt); done(); }); else { fb(txt); done(); }
        try { if (window.gtag) gtag('event', 'cobrand_copy', { pov: st.pov, item: set[+b.dataset.copy][0] }); } catch (x) {}
      };
    });
  }
  function fb(txt) { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function render() {
    var gridEl = Q('.cb-grid'), sizes = PLATFORMS[st.platform].sizes, qr = makeQR();
    gridEl.innerHTML = '';
    sizes.forEach(function (s) {
      var card = document.createElement('div'); card.className = 'cb-card';
      var cv = document.createElement('canvas'); draw(cv, s[1], s[2], { person: st.person, session: st.session, logoLight: st.logoLight, pov: st.pov, logo: st.logo, code: st.code || DEFAULT_CODE, style: st.style, qr: qr });
      var meta = document.createElement('div'); meta.className = 'cb-meta';
      meta.innerHTML = '<span>' + s[0] + ' · ' + (s[3] || s[1] + '×' + s[2]) + '</span>';
      var dl = document.createElement('button'); dl.type = 'button'; dl.className = 'cb-dl'; dl.textContent = '↓ PNG';
      dl.onclick = function () { cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL_.createObjectURL(b); a.download = 'paramijam-' + slug(st.pov) + '-' + slug(s[0]) + '-' + st.style + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL_.revokeObjectURL(a.href); }, 4000); }, 'image/png'); try { if (window.gtag) gtag('event', 'cobrand_download', { platform: st.platform, pov: st.pov, style: st.style, custom_code: !!st.code, logo: !!st.logo }); } catch (x) {} };
      meta.appendChild(dl); card.appendChild(cv); card.appendChild(meta); gridEl.appendChild(card);
    });
    if (st.copyBlock) renderCopy(); else { var cbx = Q('.cb-copy'); if (cbx) cbx.hidden = true; }
  }
  /* ---------- public API for kit pages ---------- */
  function pick(name, val) { QA('.cb-opt[data-n="' + name + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.v === val ? 'true' : 'false'); }); }
  window.PJCobrand = {
    configure: function (o) {
      o = o || {}; var jobs = [];
      if ('pov' in o) { st.pov = o.pov || ''; pick('pov', st.pov); err('pov', ''); }
      if ('platform' in o) { st.platform = o.platform || ''; pick('platform', st.platform); }
      if ('code' in o) { st.code = (o.code || '').toUpperCase(); var ci = Q('input[type=text]'); if (ci) ci.value = st.code; }
      if ('session' in o) st.session = o.session || '';
      if ('copyBlock' in o) st.copyBlock = !!o.copyBlock;
      if ('logoUrl' in o) {
        st.logo = null; st.logoLight = false; var pv = Q('.cb-logo'), rm = Q('[data-act="rmlogo"]'); pv.hidden = true; rm.hidden = true;
        if (o.logoUrl) jobs.push(loadImg(o.logoUrl).then(function (im) { st.logo = im; st.logoLight = isLight(im); pv.src = o.logoUrl; pv.hidden = false; pv.style.background = st.logoLight ? '#141414' : '#fff'; rm.hidden = false; }).catch(function () {}));
      }
      if ('person' in o) {
        st.person = null;
        if (o.person) { var pr = { name: o.person.name, title: o.person.title || '', co: o.person.co || '', img: null }; st.person = pr;
          if (o.person.photo) jobs.push(loadImg(o.person.photo).then(function (im) { pr.img = im; }).catch(function () {})); }
      }
      return Promise.all(jobs).then(function () { if (!Q('.cb-out').hidden && st.platform && st.pov) return ready().then(render); });
    },
    copy: function (pov, code, session) { return copySet(pov, code, session); },
    defaultCode: DEFAULT_CODE
  };
  document.dispatchEvent(new CustomEvent('pjcobrand:ready'));
})();
