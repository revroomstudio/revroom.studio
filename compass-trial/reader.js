/* RevRoom plan reader (trial, 26 Dec 2026).
   Reads the room names printed on a floor plan, on the buyer's own phone: the file is never sent anywhere for reading.
   A PDF with real text is read directly; a picture, or a PDF that is only a picture, is read with Tesseract (free, runs here).
   Answer: {canvas, box: [x0,y0,x1,y1] in canvas pixels, labels: [{type, raw, x, y}], skipped: [{raw, x, y}], pages, how}
   type is one of the report's room types; skipped holds names with no Vastu rule (wash area, utility...). */
(function () {
  const BASE = new URL('ocr/', document.currentScript ? document.currentScript.src : location.href).href;
  const MAXSIDE = 2000;
  const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.appendChild(s); });

  // what a printed name means. Order matters: the first match wins.
  const SKIP = /\b(WASH|UTILITY|LAUNDRY|DRESS(ING)?|LOBBY|PASSAGE|CORRIDOR|LIFT|DUCT|SHAFT|FOYER|OTS|SHOE)\b/;
  const RULES = [
    [/\bMASTER\s*BED/, 'Master bedroom'],
    [/\b(LIVING|DRAWING|LOUNGE|HALL|FAMILY)\b/, 'Living room'],
    [/\b(KITCHEN|KIT)\b/, 'Kitchen'],
    [/\b(DINING|DINNING|DINE)\b/, 'Dining'],
    [/\b(TOILET|TOILETS|W\s?\.?\s?C|BATH|BATHROOM|WASHROOM|LAVATORY|LAV)\b/, 'Toilet'],
    [/\b(MANDIR|PUJA|POOJA|PRAYER|THAKUR|TEMPLE|PUJA\s*ROOM|DEVGHAR)\b/, 'Pooja room'],
    [/\bSTAIR(S|CASE)?\b/, 'Staircase'],
    [/\b(GUEST|G\s?\.\s?BED)/, 'Guest bedroom'],
    [/\b(CHILD|CHILDREN|CHILDRENS|KIDS?)\b/, "Children's bedroom"],
    [/\b(BED\s?ROOM|BEDROOM|BED\s?RM|BED)\b/, 'Bedroom'],
    [/\b(STUDY|OFFICE|LIBRARY|READING)\b/, 'Study'],
    [/\b(STORE|STORAGE|PANTRY|GODOWN)\b/, 'Store'],
    [/\b(BALCONY|BALCONIES|VERANDAH?|SIT\s?OUT|SITOUT)\b/, 'Balcony'],
    [/\b(PARKING|GARAGE|CAR\s?PORCH)\b/, 'Parking'],
    [/\b(SEPTIC)\b/, 'Septic tank'],
    [/\b(SUMP|BOREWELL|BORE\s?WELL|UG\s?TANK|UNDERGROUND\s?TANK)\b/, 'Borewell or sump'],
    [/\b(O\.?\s?H\.?\s?T|OVERHEAD)\b/, 'Overhead tank']
  ];
  const TITLE = /\b(LAYOUT|PLAN|FLOOR|SCALE|DRAWING\s*NO|DRG|CLIENT|PROJECT|ARCHITECT|SHEET|DATE|NORTH|SECTION|ELEVATION|DETAIL|NOTE|SITE)\b/;
  const clean = t => String(t || '').toUpperCase().replace(/[‘’`´]/g, "'").replace(/[^A-Z0-9'"./\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  function classify(raw) {
    const t = clean(raw); if (!t || t.length > 40) return null;
    const words = t.replace(/[^A-Z\s]/g, ' ').trim().split(/\s+/).filter(w => w.length > 1);
    if (/^(UP|DN|DOWN)$/.test(t.replace(/[^A-Z]/g, ''))) return {stair: true};
    if (TITLE.test(t) && !/\b(DINING|LIVING|KITCHEN|TOILET|BEDROOM|BALCONY|MANDIR|POOJA|PUJA)\b/.test(t)) return null;
    for (const [re, type] of RULES) if (re.test(t)) return {type};
    if (SKIP.test(t)) return {skip: true};
    return null;
  }

  async function fromFile(file, say) {
    if (file.type === 'application/pdf') {
      say('pdf');
      const pdfjs = await import(BASE + 'pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = BASE + 'pdf.worker.min.mjs';
      const doc = await pdfjs.getDocument({data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, disableFontFace: false}).promise;
      const page = await doc.getPage(1), v1 = page.getViewport({scale: 1});
      const scale = Math.min(5, MAXSIDE / Math.max(v1.width, v1.height)), vp = page.getViewport({scale});
      const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
      await page.render({canvasContext: g, viewport: vp}).promise;
      // the PDF's own text, if it has any (CAD exports often do)
      let items = [];
      try {
        const tc = await page.getTextContent();
        items = tc.items.filter(it => it.str && it.str.trim()).map(it => {
          const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]);
          const h = Math.hypot(it.transform[2], it.transform[3]) * scale || 10, w = (it.width || 0) * scale;
          const ang = Math.atan2(it.transform[1], it.transform[0]);
          return {s: it.str, x, y, w, h, ang};
        });
      } catch {}
      return {cv, items, pages: doc.numPages};
    }
    say('img');
    const url = URL.createObjectURL(file);
    try {
      const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = url; });
      const big = Math.max(im.naturalWidth, im.naturalHeight), s = big > MAXSIDE ? MAXSIDE / big : big < 1200 ? 1400 / big : 1;
      const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
      return {cv, items: [], pages: 1};
    } finally { URL.revokeObjectURL(url); }
  }

  // words of the PDF's own text, joined into phrases along a line
  function phrasesFromText(items) {
    const L = items.filter(i => Math.abs(i.ang) < 0.2 || Math.abs(Math.abs(i.ang) - Math.PI / 2) < 0.2).map(i => ({...i}));
    const vert = i => Math.abs(Math.abs(i.ang) - Math.PI / 2) < 0.2;
    L.sort((a, b) => (vert(a) - vert(b)) || (vert(a) ? a.x - b.x || b.y - a.y : a.y - b.y || a.x - b.x));
    const out = [];
    for (const it of L) {
      const p = out.find(q => q.v === vert(it) && (q.v ? Math.abs(q.x - it.x) < q.h * 0.6 && Math.abs(it.y - q.ny) < q.h * 1.6 : Math.abs(q.y - it.y) < q.h * 0.6 && Math.abs(it.x - q.nx) < q.h * 1.6));
      if (p) { p.s += (/\s$/.test(p.s) ? '' : ' ') + it.s; if (p.v) { p.ny = it.y - it.w; p.y1 = it.y - it.w; } else { p.nx = it.x + it.w; p.x1 = it.x + it.w; } }
      else out.push({s: it.s, v: vert(it), x: it.x, y: it.y, h: it.h, nx: it.x + it.w, ny: it.y - it.w, x0: it.x, y0: it.y, x1: it.x + it.w, y1: it.y - it.w});
    }
    return out.map(p => p.v ? {t: p.s, x: p.x - p.h / 2, y: (p.y0 + p.y1) / 2, c: 100} : {t: p.s, x: (p.x0 + p.x1) / 2, y: p.y - p.h * 0.35, c: 100});
  }

  let worker = null;
  async function ocr(cv, say, psm = '11') {
    say('ocr');
    if (!window.Tesseract) await loadScript(BASE + 'tesseract.min.js');
    if (!worker) {
      worker = await Tesseract.createWorker('eng', 1, {workerPath: BASE + 'worker.min.js', corePath: BASE, langPath: BASE.replace(/\/$/, ''), gzip: true, workerBlobURL: false,
        logger: m => { if (m && m.status === 'recognizing text' && typeof m.progress === 'number') say('ocr', m.progress); }});
    }
    await worker.setParameters({tessedit_pageseg_mode: psm});
    const {data} = await worker.recognize(cv, {}, {blocks: true, text: false});
    const out = [];
    (data.blocks || []).forEach(b => b.paragraphs.forEach(p => p.lines.forEach(l => { const t = (l.text || '').trim(); if (t) out.push({t, c: l.confidence, x: (l.bbox.x0 + l.bbox.x1) / 2, y: (l.bbox.y0 + l.bbox.y1) / 2, w: l.bbox.x1 - l.bbox.x0, h: l.bbox.y1 - l.bbox.y0}); })));
    return out;
  }

  // the outer walls: thick dark or grey strokes (thin lines, text and furniture wash out), near the room names
  function wallBox(cv, near, thin) {
    const s = Math.min(1, (thin ? 1400 : 900) / Math.max(cv.width, cv.height)), w = Math.max(1, Math.round(cv.width * s)), h = Math.max(1, Math.round(cv.height * s));
    const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const g = c2.getContext('2d'); g.drawImage(cv, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, ink = new Uint8Array(w * h);
    for (let i = 0, j = 0; i < d.length; i += 4, j++) { const r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); ink[j] = mx < (thin ? 235 : 225) && mx - mn < 40 ? 1 : 0; }
    // erode with a k x k block: only strokes at least k pixels thick stay
    const k = thin ? 1 : Math.max(3, Math.round(Math.max(w, h) / 300));
    const er = (src, dx, dy) => { const o = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let ok = 1; for (let t = 0; t < k && ok; t++) { const xx = x + dx * t, yy = y + dy * t; if (xx >= w || yy >= h || !src[yy * w + xx]) ok = 0; } o[y * w + x] = ok; } return o; };
    if (thin) { // long lines near the sheet's edges are its border and title block: cut them so the building stands alone
      const rows = [], cols = [];
      for (let y = 0; y < h; y++) { let c = 0; for (let x = 0; x < w; x++) c += ink[y * w + x]; if (c > w * 0.6 && (y < h * 0.15 || y > h * 0.85)) rows.push(y); }
      for (let x = 0; x < w; x++) { let c = 0; for (let y = 0; y < h; y++) c += ink[y * w + x]; if (c > h * 0.6 && (x < w * 0.15 || x > w * 0.85)) cols.push(x); }
      for (const y of rows) ink.fill(0, y * w, y * w + w);
      for (const x of cols) for (let y = 0; y < h; y++) ink[y * w + x] = 0;
    }
    const m = k > 1 ? er(er(ink, 1, 0), 0, 1) : ink;
    // connected pieces
    const lab = new Int32Array(w * h), comps = []; let n = 0; const st = [];
    for (let i = 0; i < w * h; i++) if (m[i] && !lab[i]) {
      n++; let a = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; st.push(i); lab[i] = n;
      while (st.length) { const q = st.pop(), x = q % w, y = (q / w) | 0; a++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (const nb of [q - 1, q + 1, q - w, q + w]) if (nb >= 0 && nb < w * h && m[nb] && !lab[nb] && Math.abs((nb % w) - x) <= 1) { lab[nb] = n; st.push(nb); } }
      comps.push({a, x0, y0, x1, y1});
    }
    const min = w * h * 0.0004, gap = Math.max(w, h) * (thin ? 0.012 : 0.06);
    const big = comps.filter(c => c.a >= min && c.x0 > 2 && c.y0 > 2 && c.x1 < w - 3 && c.y1 < h - 3); // nothing touching the sheet's edge (border, title strip)
    let bx = null;
    if (near) {
      const [nx0, ny0, nx1, ny1] = near.map(v => v * s);
      // start from the walls among the room names, then take in every wall piece that touches them
      for (const c of big) if (!(c.x1 < nx0 || c.x0 > nx1 || c.y1 < ny0 || c.y0 > ny1)) bx = bx ? [Math.min(bx[0], c.x0), Math.min(bx[1], c.y0), Math.max(bx[2], c.x1), Math.max(bx[3], c.y1)] : [c.x0, c.y0, c.x1, c.y1];
      for (let grew = true, guard = 0; bx && grew && guard < 40; guard++) {
        grew = false;
        for (const c of big) {
          if (c.x0 >= bx[0] && c.x1 <= bx[2] && c.y0 >= bx[1] && c.y1 <= bx[3]) continue;
          if (c.x1 < bx[0] - gap || c.x0 > bx[2] + gap || c.y1 < bx[1] - gap || c.y0 > bx[3] + gap) continue;
          bx = [Math.min(bx[0], c.x0), Math.min(bx[1], c.y0), Math.max(bx[2], c.x1), Math.max(bx[3], c.y1)]; grew = true;
        }
      }
    }
    if (!bx) return null;
    const area = (bx[2] - bx[0]) * (bx[3] - bx[1]);
    if (area < w * h * 0.04) return null;
    return [bx[0] / s, bx[1] / s, (bx[2] + 1) / s, (bx[3] + 1) / s];
  }

  async function read(file, say = () => {}) {
    const {cv, items, pages} = await fromFile(file, say);
    let how = 'text', ph = phrasesFromText(items);
    let hits = ph.map(p => ({...p, k: classify(p.t)})).filter(p => p.k);
    if (hits.filter(h => h.k.type).length < 6) { // few names in the file's own text: read the picture too, and keep both
      const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < Math.max(cv.width, cv.height) * 0.03;
      const pick = arr => arr.filter(p => p.c >= 55).map(p => ({...p, k: classify(p.t)})).filter(p => p.k);
      let oh = pick(await ocr(cv, say));
      if (oh.filter(h => h.k.type).length < 6) { // sparse reading missed names (clean drawings): read again as a whole page, keep both
        const o2 = pick(await ocr(cv, say, '3'));
        oh = oh.concat(o2.filter(o => !oh.some(t => near(t, o))));
      }
      how = hits.length ? 'text+ocr' : 'ocr';
      hits = hits.concat(oh.filter(o => !hits.some(t => near(t, o))));
    }
    say('walls');
    // the cluster of room names, before the walls are known
    const named = hits.filter(h => h.k.type || h.k.skip);
    let lb = null;
    if (named.length) lb = [Math.min(...named.map(h => h.x)), Math.min(...named.map(h => h.y)), Math.max(...named.map(h => h.x)), Math.max(...named.map(h => h.y))];
    const holds = b => b && named.filter(h => h.x >= b[0] && h.x <= b[2] && h.y >= b[1] && h.y <= b[3]).length >= Math.ceil(named.length * 0.6);
    let box = lb ? wallBox(cv, lb) : null, boxHow = 'walls';
    if (!holds(box)) { box = lb ? wallBox(cv, lb, true) : null; boxHow = 'lines'; }
    if (!holds(box)) box = null;
    if (!box && lb) { boxHow = 'names'; const mx = Math.max((lb[2] - lb[0]) * 0.14, cv.width * 0.04), my = Math.max((lb[3] - lb[1]) * 0.14, cv.height * 0.04);
      box = [Math.max(0, lb[0] - mx), Math.max(0, lb[1] - my), Math.min(cv.width, lb[2] + mx), Math.min(cv.height, lb[3] + my)]; }
    const inB = h => box && h.x >= box[0] - 4 && h.x <= box[2] + 4 && h.y >= box[1] - 4 && h.y <= box[3] + 4;
    const labels = [], skipped = [];
    const typed = hits.filter(h => h.k.type && inB(h));
    for (const h of hits) {
      if (!inB(h)) continue;
      if (h.k.type) labels.push({type: h.k.type, raw: h.t.trim(), x: h.x, y: h.y});
      else if (h.k.skip) skipped.push({raw: h.t.trim(), x: h.x, y: h.y});
      else if (h.k.stair && !typed.some(t => t.k.type === 'Staircase') && !labels.some(l => l.type === 'Staircase')) labels.push({type: 'Staircase', raw: h.t.trim(), x: h.x, y: h.y});
    }
    // the same room read twice (two lines of one label): keep one
    const keep = labels.filter((l, i) => !labels.some((o, j) => j < i && o.type === l.type && Math.hypot(o.x - l.x, o.y - l.y) < Math.max(cv.width, cv.height) * 0.02));
    return {canvas: cv, box, boxHow, labels: keep, skipped, pages, how};
  }
  window.RRReader = {read, classify};
})();
