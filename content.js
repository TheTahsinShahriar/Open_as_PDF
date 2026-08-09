(() => {
  'use strict';

  if (window.__imgToPdfActive) return;
  window.__imgToPdfActive = true;

  const href = location.href;
  if (!/^(https?|file|data):$/.test(location.protocol)) return;

  const ct = (document.contentType || '').toLowerCase();
  const lowerHref = href.toLowerCase();
  const isImage =
    /\.(png|jpe?g|webp|bmp|ico|avif|jxl)(?:[?#]|$)/.test(lowerHref) ||
    /^image\//.test(ct);
  if (!isImage) return;

  if (/\.gif(?:[?#]|$)/.test(lowerHref) || ct === 'image/gif') return;

  function loadImage() {
    return new Promise((resolve) => {
      const existing = document.querySelector('img');
      if (existing && existing.complete && existing.naturalWidth) {
        resolve(existing);
        return;
      }
      const im = new Image();
      const timer = setTimeout(() => resolve(null), 6000);
      im.onload = () => { clearTimeout(timer); resolve(im.naturalWidth ? im : null); };
      im.onerror = () => { clearTimeout(timer); resolve(null); };
      im.src = href;
    });
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function buildPdf(w, h, jpeg) {
    const ptW = (w * 0.75).toFixed(2);
    const ptH = (h * 0.75).toFixed(2);
    const out = [];
    let pos = 0;
    const put = (s) => { out.push(s); pos += s.length; };

    put('%PDF-1.4\n');
    const offs = [];
    const obj = (body) => {
      offs.push(pos);
      put(offs.length + ' 0 obj\n' + body + '\nendobj\n');
    };

    obj('<< /Type /Catalog /Pages 2 0 R >>');
    obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + ptW + ' ' + ptH + '] /Resources << /XObject << /Im0 4 0 R >> /ProcSet [/PDF /ImageC] >> /Contents 5 0 R >>');

    offs.push(pos);
    put('4 0 obj\n');
    put('<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpeg.length + ' >>\nstream\n');
    const CH = 32768;
    for (let i = 0; i < jpeg.length; i += CH) {
      put(String.fromCharCode.apply(null, jpeg.subarray(i, i + CH)));
    }
    put('\nendstream\nendobj\n');

    offs.push(pos);
    const content = 'q\n' + ptW + ' 0 0 ' + ptH + ' 0 0 cm\n/Im0 Do\nQ';
    put('5 0 obj\n<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream\nendobj\n');

    const xrefPos = pos;
    put('xref\n0 6\n');
    put('0000000000 65535 f \n');
    for (const o of offs) put(String(o).padStart(10, '0') + ' 00000 n \n');
    put('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF');

    const whole = out.join('');
    const bytes = new Uint8Array(whole.length);
    for (let i = 0; i < whole.length; i++) bytes[i] = whole.charCodeAt(i) & 0xff;
    return bytes;
  }

  async function toJpeg(img, nW, nH) {
    let jpegW = nW;
    let jpegH = nH;
    let jpeg = null;
    const isJpeg = /\.jpe?g(?:[?#]|$)/.test(lowerHref) || ct === 'image/jpeg';
    if (isJpeg && /^https?:$/.test(location.protocol)) {
      try {
        const res = await fetch(href);
        if (res.ok) {
          const buf = new Uint8Array(await res.arrayBuffer());
          if (buf.length) jpeg = buf;
        }
      } catch (e) {}
    }
    if (!jpeg) {
      const scale = Math.min(1, 8192 / Math.max(nW, nH));
      const cw = Math.max(1, Math.round(nW * scale));
      const ch = Math.max(1, Math.round(nH * scale));
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, 0, 0, cw, ch);
      jpeg = base64ToBytes(c.toDataURL('image/jpeg', 0.92).split(',')[1]);
      jpegW = cw;
      jpegH = ch;
    }
    return { jpeg, jpegW, jpegH };
  }

  const overlay = document.createElement('div');
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:2147483646;background:#525659;display:none;';
  const embed = document.createElement('embed');
  embed.type = 'application/pdf';
  embed.style.cssText = 'display:block;width:100%;height:100%;border:none;';
  overlay.appendChild(embed);
  document.documentElement.appendChild(overlay);

  function showPdf(url) {
    embed.src = url;
    overlay.style.display = 'block';
    btn.style.display = 'none';
    history.pushState({ view: 'pdf' }, '');
  }

  function showImage() {
    overlay.style.display = 'none';
    btn.style.display = '';
    btn.disabled = false;
    btn.textContent = 'Open as PDF';
  }

  function convert() {
    loadImage().then((img) => {
      if (!img) return;
      const nW = img.naturalWidth;
      const nH = img.naturalHeight;
      if (!nW || !nH) return;
      toJpeg(img, nW, nH).then(({ jpeg, jpegW, jpegH }) => {
        const url = URL.createObjectURL(new Blob([buildPdf(jpegW, jpegH, jpeg)], { type: 'application/pdf' }));
        showPdf(url);
      });
    });
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Open as PDF';
  btn.style.cssText =
    'position:fixed;z-index:2147483647;' +
    'padding:8px 14px;font:13px/1.4 system-ui,sans-serif;color:#F1F1F1;' +
    'background:#3c3c3c;border:none;border-radius:6px;cursor:pointer;' +
    'box-shadow:0 2px 6px rgba(0,0,0,.3);touch-action:none;user-select:none;';
  btn.addEventListener('mouseenter', () => { btn.style.background = '#4b4b4b'; });
  btn.addEventListener('mouseleave', () => { btn.style.background = '#3c3c3c'; });

  function snapToCorner(corner, animate) {
    const w = btn.offsetWidth || 0;
    const h = btn.offsetHeight || 0;
    const inset = 16;
    const left = corner[0] === 'l' ? inset : window.innerWidth - w - inset;
    const top = corner[1] === 't' ? inset : window.innerHeight - h - inset;
    btn.style.transition = animate ? 'left .15s ease, top .15s ease' : 'none';
    btn.style.left = Math.max(0, left) + 'px';
    btn.style.top = Math.max(0, top) + 'px';
    btn.style.right = 'auto';
    btn.style.bottom = 'auto';
    try { sessionStorage.setItem('imgpdf-corner', corner); } catch (e) {}
  }

  document.documentElement.appendChild(btn);
  snapToCorner('rt', false);

  let dragging = false;
  let moved = false;
  let suppressClick = false;
  let sx = 0, sy = 0, ox = 0, oy = 0;

  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = false;
    suppressClick = false;
    sx = e.clientX; sy = e.clientY;
    ox = btn.offsetLeft; oy = btn.offsetTop;
    btn.style.transition = 'none';
    btn.setPointerCapture(e.pointerId);
  });

  btn.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    if (!moved && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 4) moved = true;
    if (moved) {
      btn.style.left = ox + (e.clientX - sx) + 'px';
      btn.style.top = oy + (e.clientY - sy) + 'px';
      btn.style.right = 'auto';
      btn.style.bottom = 'auto';
    }
  });

  btn.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (moved) {
      suppressClick = true;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      let deg = Math.atan2(dy, dx) * 180 / Math.PI;
      if (deg < 0) deg += 360;
      const nearestDiag = ((Math.round((deg - 45) / 90)) % 4 + 4) % 4;
      const diagDeg = nearestDiag * 90 + 45;
      const distDiag = Math.min(Math.abs(deg - diagDeg), 360 - Math.abs(deg - diagDeg));
      let corner;
      if (distDiag < 12.5) {
        corner = ['rb', 'lb', 'lt', 'rt'][nearestDiag];
      } else if (deg < 90 || (deg >= 180 && deg < 270)) {
        corner = (deg < 90 ? 'r' : 'l') + (oy < window.innerHeight / 2 ? 't' : 'b');
      } else {
        corner = (ox < window.innerWidth / 2 ? 'l' : 'r') + (deg < 180 ? 'b' : 't');
      }
      snapToCorner(corner, true);
      setTimeout(() => { btn.style.transition = 'none'; }, 200);
    }
  });

  btn.addEventListener('click', () => {
    if (suppressClick) { suppressClick = false; return; }
    btn.disabled = true;
    btn.textContent = 'Converting…';
    convert();
  });

  window.addEventListener('popstate', (e) => {
    if (e.state && e.state.view === 'pdf') {
      overlay.style.display = 'block';
      btn.style.display = 'none';
    } else {
      showImage();
    }
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      if (history.state && history.state.view === 'pdf') {
        overlay.style.display = 'block';
        btn.style.display = 'none';
      } else {
        showImage();
      }
    }
  });
})();
