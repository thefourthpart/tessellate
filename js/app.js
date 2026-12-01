/* Tessellate app: SVG renderer, timeline and running-order panel. */
(function () {
  'use strict';
  const T = window.Tessellate;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);
  const R = (T.lodge && T.lodge.tokenRadius) || 12; // token radius

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  const GROUP_LABEL = {
    principal: 'Principal Officers', deacon: 'Deacons', assistant: 'DC & Assistant Deacons',
    officer: 'Other Officers', candidate: 'Candidates',
  };
  const ITEM_LABEL = {
    wand: 'Wand', gavel: 'Gavel', poniard: 'Poniard', sword: 'Sword',
    square: 'Square', compasses: 'Compasses', plumb: 'Plumb rule', level: 'Level',
  };

  // ---------- State ----------
  const lodge = T.lodge;
  let C = null;            // compiled ceremony
  let t = 0;
  let playing = false;
  let rate = 1;
  let follow = '';
  let lastFrame = 0;
  let shownBeat = -1;
  const nodes = {};        // per-actor svg nodes
  let layers = {};

  // ---------- Stage construction ----------
  const svg = $('stage');

  function buildDefs() {
    const defs = el('defs', {}, svg);
    const pv = lodge.pavement;
    const pat = el('pattern', { id: 'checker', patternUnits: 'userSpaceOnUse', x: pv.x, y: pv.y, width: pv.tile * 2, height: pv.tile * 2 }, defs);
    el('rect', { width: pv.tile * 2, height: pv.tile * 2, fill: '#fdfcf8' }, pat);
    // Dark tiles slightly muted so avatars and routes stay readable on the carpet.
    el('rect', { width: pv.tile, height: pv.tile, fill: '#1c1f26', 'fill-opacity': 0.75 }, pat);
    el('rect', { x: pv.tile, y: pv.tile, width: pv.tile, height: pv.tile, fill: '#1c1f26', 'fill-opacity': 0.75 }, pat);

    const sh = el('filter', { id: 'shadow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    el('feDropShadow', { dx: 0, dy: 1.2, stdDeviation: 1.2, 'flood-color': '#071630', 'flood-opacity': 0.28 }, sh);

    // Item pictograms (16x16).
    const sym = (id, d) => { const s = el('symbol', { id, viewBox: '0 0 16 16' }, defs); s.innerHTML = d; };
    sym('i-wand', '<line x1="8" y1="5" x2="8" y2="15.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M8 0.8 C10.6 1.6 11.2 3.6 8 5.2 C4.8 3.6 5.4 1.6 8 0.8Z" fill="#b8954a"/>');
    sym('i-gavel', '<rect x="2.5" y="2.5" width="11" height="5" rx="1.3" fill="currentColor"/><line x1="8" y1="7" x2="8" y2="15.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>');
    sym('i-poniard', '<path d="M8 0.5 L9.6 9 L6.4 9 Z" fill="currentColor"/><line x1="4.5" y1="9.6" x2="11.5" y2="9.6" stroke="#b8954a" stroke-width="1.6" stroke-linecap="round"/><line x1="8" y1="10.5" x2="8" y2="15.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>');
    sym('i-square', '<g transform="translate(0 -2.6) rotate(-45 8 8)"><path d="M4 3 V12 H13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="miter"/></g>');
    sym('i-compasses', '<circle cx="8" cy="2.6" r="1.7" fill="currentColor"/><path d="M8 3.5 L3.2 15 M8 3.5 L12.8 15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>');
    sym('i-plumb', '<path d="M5 15.2 V4.6 C5 3.6 5.6 3.4 6.3 3.2 A1.8 1.8 0 1 1 9.7 3.2 C10.4 3.4 11 3.6 11 4.6 V15.2 Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 3.6 V12" stroke="#b8954a" stroke-width="1.2"/><circle cx="8" cy="13" r="1.15" fill="#b8954a"/>');
    sym('i-level', '<path d="M1.2 14.6 H14.8 C12.4 13.4 10.4 11.6 10.2 8.2 C10.1 6 10.6 4.4 9.6 3 A2 2 0 1 0 6.4 3 C5.4 4.4 5.9 6 5.8 8.2 C5.6 11.6 3.6 13.4 1.2 14.6 Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 3.4 V11" stroke="#b8954a" stroke-width="1.2"/><circle cx="8" cy="12" r="1.25" fill="#b8954a"/>');
    sym('i-sword', '<path d="M8 0 L9.2 11 L6.8 11 Z" fill="currentColor"/><line x1="3.5" y1="11.6" x2="12.5" y2="11.6" stroke="#b8954a" stroke-width="1.6" stroke-linecap="round"/><line x1="8" y1="12.4" x2="8" y2="16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>');
  }

  function buildRoom() {
    const g = el('g', { class: 'room' }, svg);
    const rm = lodge.room, an = lodge.anteroom, dz = lodge.dais, pv = lodge.pavement;
    el('rect', { class: 'anteroom', x: an.x, y: an.y, width: an.w, height: an.h, rx: 4 }, g);
    const at = el('text', { class: 'anteroom-label', x: an.x + an.w / 2 + 4, y: an.y + an.h + 13, 'text-anchor': 'middle' }, g);
    at.textContent = 'Outside the door';
    el('rect', { class: 'room-floor', x: rm.x, y: rm.y, width: rm.w, height: rm.h, rx: 3 }, g);
    el('rect', { class: 'dais', x: dz.x + 2, y: dz.y, width: dz.w, height: dz.h, rx: 3 }, g);

    // Mosaic pavement with its tessellated border.
    const B = pv.border || 10;
    // The border is muted to the same strength as the dark squares.
    const bg = el('g', { opacity: 0.75 }, g);
    el('rect', { x: pv.x - B, y: pv.y - B, width: pv.w + 2 * B, height: pv.h + 2 * B, fill: '#1a2a6e' }, bg);
    // Tessellated border: red lozenges on the blue band. Each side gets a whole number of
    // lozenges, stretched slightly so they fit exactly; the corners belong to the long sides.
    const loz = [];
    const run = (x0, y0, len, horiz) => {
      const n = Math.max(1, Math.round(len / B)), c = len / n, k = B * 0.04;
      for (let i = 0; i < n; i++) {
        const a = i * c;
        loz.push(horiz
          ? `M${x0 + a + k},${y0 + B / 2} L${x0 + a + c / 2},${y0 + k} L${x0 + a + c - k},${y0 + B / 2} L${x0 + a + c / 2},${y0 + B - k}Z`
          : `M${x0 + B / 2},${y0 + a + k} L${x0 + B - k},${y0 + a + c / 2} L${x0 + B / 2},${y0 + a + c - k} L${x0 + k},${y0 + a + c / 2}Z`);
      }
    };
    run(pv.x - B, pv.y - B, pv.w + 2 * B, true);
    run(pv.x - B, pv.y + pv.h, pv.w + 2 * B, true);
    run(pv.x - B, pv.y, pv.h, false);
    run(pv.x + pv.w, pv.y, pv.h, false);
    el('path', { d: loz.join(''), fill: '#d8303f' }, bg);
    el('rect', { class: 'pavement-edge', x: pv.x - B + 0.6, y: pv.y - B + 0.6, width: pv.w + 2 * B - 1.2, height: pv.h + 2 * B - 1.2 }, g);
    el('rect', { class: 'pavement-edge', x: pv.x - 0.6, y: pv.y - 0.6, width: pv.w + 1.2, height: pv.h + 1.2 }, g);
    el('rect', { x: pv.x, y: pv.y, width: pv.w, height: pv.h, fill: 'url(#checker)' }, g);

    layers.furniture = {};
    C.furniture.forEach((f) => {
      const r = el('rect', { class: f.kind, x: f.x, y: f.y, width: f.w, height: f.h, rx: f.kind === 'stool' ? 3 : 2.5 }, g);
      el('title', {}, r).textContent = f.label;
      if (f.id) layers.furniture[f.id] = r;
    });

    lodge.compass.forEach((c) => {
      const tx = el('text', { class: 'compass', x: c.x, y: c.y, 'text-anchor': 'middle', transform: `rotate(${c.rotate} ${c.x} ${c.y})` }, g);
      tx.textContent = c.text;
    });

    // Door: a gap in the wall plus a swinging leaf.
    const d = lodge.door;
    el('line', { class: 'door-gap', x1: d.hinge[0], y1: d.hinge[1] + 2, x2: d.hinge[0], y2: d.hinge[1] + d.length - 2 }, g);
    layers.door = el('line', { class: 'door', x1: 0, y1: 0, x2: d.length, y2: 0 }, g);
    el('circle', { cx: d.hinge[0], cy: d.hinge[1], r: 2.6, fill: '#12295a' }, g);
  }

  function buildSeats() {
    const g = el('g', { class: 'seats' }, svg);
    layers.seats = {};
    // Spare chairs for the rest of the brethren: always empty, never labelled.
    (lodge.chairs || []).concat(C.chairs || []).forEach((p) => {
      const s = el('g', { class: 'seat spare', transform: `translate(${p[0]},${p[1]})` }, g);
      el('rect', { x: -R - 2, y: -R - 2, width: 2 * R + 4, height: 2 * R + 4, rx: R * 0.5 }, s);
    });
    C.order.forEach((id) => {
      const a = C.actors[id];
      // Candidates and the Tyler (outside the door) have no seat in the lodge.
      if (a.group === 'candidate' || a.id === 'TY') return;
      const s = el('g', { class: 'seat', transform: `translate(${a.home[0]},${a.home[1]})` }, g);
      el('rect', { x: -R - 2, y: -R - 2, width: 2 * R + 4, height: 2 * R + 4, rx: R * 0.5 }, s);
      const tx = el('text', { y: 4 }, s);
      tx.textContent = id;
      layers.seats[id] = s;
    });
  }

  // Named places (for authoring): a small ring and label at each, places sharing a spot combined.
  function buildPlaces() {
    const g = el('g', { class: 'places' }, svg);
    // Lodge places and this ceremony's own places are drawn in different colours.
    const spots = {};
    [['lodge', lodge.places || {}], ['ceremony', C.places || {}]].forEach(([kind, set]) => {
      Object.entries(set).forEach(([name, p]) => {
        const k = kind + p.join(',');
        (spots[k] = spots[k] || { p, kind, names: [] }).names.push(name);
      });
    });
    Object.values(spots).forEach(({ p, kind, names }) => {
      const sg = el('g', { class: `place-${kind}` }, g);
      el('circle', { cx: p[0], cy: p[1], r: 4 }, sg);
      const tx = el('text', { x: p[0] + 7, y: p[1] - 6 }, sg);
      tx.textContent = names.join(' / ');
      el('title', {}, tx).textContent = `[${p.join(', ')}]`;
    });
    layers.places = g;
  }

  function buildActors() {
    // Dims the room when the lights are lowered (officers stay readable on top).
    layers.dark = el('rect', { class: 'dark', x: lodge.viewBox[0], y: lodge.viewBox[1], width: lodge.viewBox[2], height: lodge.viewBox[3], opacity: 0 }, svg);
    layers.trails = el('g', { class: 'trails' }, svg);
    layers.under = el('g', { class: 'fx-under' }, svg);
    layers.wands = el('g', { class: 'wands' }, svg);
    layers.actors = el('g', { class: 'actors' }, svg);
    layers.over = el('g', { class: 'fx-over' }, svg);

    C.order.forEach((id) => {
      const a = C.actors[id];
      const g = el('g', { class: `actor g-${a.group}`, 'data-id': id }, layers.actors);
      const title = el('title', {}, g); title.textContent = a.name;
      el('circle', { class: 'halo', r: R + 6 }, g);
      el('circle', { class: 'kneel-ring', r: R + 3.5 }, g);
      const rot = el('g', { class: 'rot' }, g);
      el('path', { class: 'pointer', d: `M${R - 1},-6.5 L${R + 8},0 L${R - 1},6.5 Z` }, rot);
      el('circle', { class: 'token', r: R, filter: 'url(#shadow)' }, g);
      const lbl = el('text', { class: 'lbl', y: 4.5 }, g);
      lbl.textContent = id;
      const prop = el('g', { class: 'prop', transform: `translate(${R * 0.8},${-R * 0.8})` }, g);
      el('circle', { r: 8.5 }, prop);
      const use = el('use', { x: -6, y: -6, width: 12, height: 12 }, prop);
      nodes[id] = { g, rot, prop, use, token: g.querySelector('.token'), item: undefined };
    });
  }

  // ---------- Per-frame rendering ----------
  function render() {
    const S = C.stateAt(t);

    // Door leaf.
    const d = lodge.door;
    const ang = d.closed + (d.open - d.closed) * S.door;
    layers.door.setAttribute('transform', `translate(${d.hinge[0]},${d.hinge[1]}) rotate(${ang})`);

    // Furniture that moves, appears or is taken up.
    Object.entries(S.furniture).forEach(([id, f]) => {
      const r = layers.furniture[id];
      r.setAttribute('x', f.x.toFixed(2)); r.setAttribute('y', f.y.toFixed(2));
      r.setAttribute('opacity', f.opacity.toFixed(3));
    });
    layers.dark.setAttribute('opacity', ((1 - S.lights) * 0.42).toFixed(3));

    // Actors.
    layers.wands.textContent = '';
    C.order.forEach((id) => {
      const s = S.actors[id];
      const n = nodes[id];
      const kneel = s.pose === 'kneel', lie = s.pose === 'lie';
      n.g.setAttribute('transform', `translate(${s.x.toFixed(2)},${s.y.toFixed(2)})${kneel || lie ? ' scale(.86)' : ''}`);
      n.rot.setAttribute('transform', `rotate(${s.face.toFixed(1)})`);
      n.g.classList.toggle('kneeling', kneel);
      n.g.classList.toggle('lying', lie);

      const usingWand = s.pose === 'raise' || s.pose === 'reach';
      const item = usingWand ? null : s.hold;
      if (item !== n.item) {
        n.item = item;
        n.prop.style.display = item ? '' : 'none';
        if (item) n.use.setAttribute('href', `#i-${item}`);
      }
      if (usingWand) drawWand(s, S);

      const seat = layers.seats[id];
      if (seat) {
        const a = C.actors[id];
        seat.classList.toggle('empty', Math.hypot(s.x - a.home[0], s.y - a.home[1]) > 8);
      }
    });

    drawFx(S);
    updateBeat();
    $('scrub').value = t;
    $('time').textContent = `${fmt(t)} / ${fmt(C.duration)}`;
  }

  function drawWand(s, S) {
    let target = s.target;
    if (s.targetId) {
      const o = S.actors[s.targetId];
      const dx = o.x - s.x, dy = o.y - s.y, L = Math.hypot(dx, dy) || 1;
      target = [o.x - (dx / L) * (R - 2), o.y - (dy / L) * (R - 2)];
    }
    if (!target) return;
    const grow = Math.min(1, (s.poseSince || 0) / 0.45);
    const dx = target[0] - s.x, dy = target[1] - s.y, L = Math.hypot(dx, dy) || 1;
    const sx = s.x + (dx / L) * (R - 2), sy = s.y + (dy / L) * (R - 2);
    const ex = sx + (target[0] - sx) * grow, ey = sy + (target[1] - sy) * grow;
    el('line', { class: 'wand-line', x1: sx, y1: sy, x2: ex, y2: ey }, layers.wands);
    el('circle', { class: 'wand-tip', cx: ex, cy: ey, r: 3.4 }, layers.wands);
  }

  function drawFx(S) {
    layers.under.textContent = '';
    layers.over.textContent = '';
    S.fx.forEach((f) => {
      if (f.type === 'focus') {
        const pulse = 0.5 + 0.5 * Math.sin(f.age * 5);
        f.ids.forEach((id) => {
          const s = S.actors[id];
          el('circle', { class: 'fx-focus', cx: s.x, cy: s.y, r: R + 5 + pulse * 3, opacity: 0.4 + pulse * 0.6 }, layers.under);
        });
      } else if (f.type === 'knock') {
        let at = f.at;
        if (f.targetId) { const o = S.actors[f.targetId]; at = [o.x, o.y]; }
        const gap = 0.45;
        let done = 0;
        for (let i = 0; i < f.n; i++) {
          const a = f.age - i * gap;
          if (a < 0) continue;
          done++;
          if (a < 0.7) {
            const u = a / 0.7;
            el('circle', { class: 'fx-knock', cx: at[0], cy: at[1], r: (f.soft ? R * 0.5 : R * 0.7) + u * 26, opacity: 1 - u }, layers.over);
          }
        }
        for (let i = 0; i < f.n; i++) {
          el('circle', { class: `fx-knock-dot${i < done ? '' : ' off'}`, cx: at[0] - (f.n - 1) * 5 + i * 10, cy: at[1] - (f.soft ? R + 10 : R + 30), r: 3.4 }, layers.over);
        }
      } else if (f.type === 'say') {
        const a = S.actors[f.from];
        const fade = Math.min(1, f.age / 0.25, (f.t1 - f.t0 - f.age) / 0.25);
        if (f.to) {
          const b = S.actors[f.to];
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
          const bend = Math.min(60, L * 0.18);
          const cx = mx - (dy / L) * bend, cy = my + (dx / L) * bend;
          el('path', {
            class: 'fx-say-line', d: `M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`,
            'stroke-dashoffset': -f.age * 20, opacity: fade,
          }, layers.under);
        }
        pill(a.x, a.y - R - 12, f.from + (f.to ? ` → ${f.to}` : ''), f.text, fade);
      }
    });
  }

  function pill(x, y, who, text, opacity) {
    const g = el('g', { class: 'fx-pill', opacity }, layers.over);
    const t1 = el('text', { class: 'who', x: 0, y: 0 }, g);
    t1.textContent = who;
    const t2 = el('text', { x: 0, y: 0 }, g);
    t2.textContent = text;
    const w1 = t1.getComputedTextLength(), w2 = t2.getComputedTextLength();
    const w = w1 + w2 + 22;
    // Keep pills on the plan.
    const vb = lodge.viewBox;
    let left = Math.max(vb[0] + 4, Math.min(x - w / 2, vb[0] + vb[2] - w - 4));
    let top = y - 16;
    if (top < vb[1] + 2) top = y + 2 * R + 20;
    const rect = el('rect', { x: left, y: top, width: w, height: 17, rx: 8.5 }, g);
    g.insertBefore(rect, t1);
    t1.setAttribute('x', left + 9); t1.setAttribute('y', top + 11.8);
    t2.setAttribute('x', left + 13 + w1); t2.setAttribute('y', top + 11.8);
  }

  // ---------- Routes for the current beat ----------
  function drawTrails(beat) {
    layers.trails.textContent = '';
    if (!$('optRoutes').checked) return;
    C.order.forEach((id) => {
      const a = C.actors[id];
      a.events.forEach((ev) => {
        if (ev.type !== 'move' || ev.t0 < beat.t0 - 1e-6 || ev.t0 >= beat.t1) return;
        const g = el('g', { class: `trail trail-${a.group}${id === follow ? ' me' : ''}` }, layers.trails);
        const pts = ev.samples.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
        el('polyline', { class: 'halo-line', points: pts }, g);
        el('polyline', { class: 'route-line', points: pts }, g);
        const end = ev.samples[ev.samples.length - 1];
        el('circle', { class: 'dest', cx: end[0], cy: end[1], r: R + 1 }, g);
      });
    });
  }

  // ---------- Running order panel ----------
  function buildPanel() {
    $('ceremonyTitle').textContent = C.title;
    $('ceremonySub').textContent = C.subtitle;
    const ol = $('steps');
    ol.textContent = '';
    C.steps.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'step';
      const btn = document.createElement('button');
      btn.innerHTML = `<span class="num">${String(i + 1).padStart(2, '0')}</span><span></span>`;
      btn.lastChild.textContent = s.title;
      btn.addEventListener('click', () => seek(s.t0, true));
      li.appendChild(btn);
      const beats = document.createElement('ol');
      beats.className = 'beats';
      s.beats.forEach((b) => {
        const bl = document.createElement('li');
        bl.className = 'beat';
        bl.dataset.index = b.index;
        bl.appendChild(document.createTextNode(b.text));
        const chips = document.createElement('div');
        chips.className = 'chips';
        [...b.actors].forEach((id) => {
          const c = document.createElement('span');
          c.className = 'chip';
          c.dataset.id = id;
          c.textContent = id;
          chips.appendChild(c);
        });
        bl.appendChild(chips);
        bl.addEventListener('click', () => seek(b.t0, true));
        beats.appendChild(bl);
        b.el = bl;
      });
      li.appendChild(beats);
      s.el = li;
      ol.appendChild(li);
    });

    // Timeline ticks.
    const ticks = $('ticks');
    ticks.textContent = '';
    C.beats.forEach((b) => {
      const sp = document.createElement('span');
      const isStep = C.steps[b.step].t0 === b.t0;
      sp.className = isStep ? '' : 'minor';
      sp.style.left = `calc(${(b.t0 / C.duration) * 100}% + ${7 - (b.t0 / C.duration) * 14}px)`;
      ticks.appendChild(sp);
    });
    $('scrub').max = C.duration;

    // Follow list.
    const sel = $('follow');
    sel.length = 1;
    C.order.forEach((id) => {
      const a = C.actors[id];
      const o = document.createElement('option');
      o.value = id;
      o.textContent = `${a.name} (${id})`;
      sel.appendChild(o);
    });

    buildLegend();
  }

  function buildLegend() {
    const lg = $('legend');
    lg.textContent = '';
    Object.keys(GROUP_LABEL).forEach((grp) => {
      const sample = C.order.find((id) => C.actors[id].group === grp);
      if (!sample) return;
      const item = document.createElement('div');
      item.className = 'item';
      item.innerHTML = `<svg viewBox="-12 -12 24 24"><g class="actor g-${grp}"><circle class="token" r="9"/></g></svg><span></span>`;
      // 'Candidate' unless the ceremony has more than one.
      const many = C.order.filter((id) => C.actors[id].group === 'candidate').length > 1;
      item.lastChild.textContent = grp === 'candidate' && !many ? 'Candidate' : GROUP_LABEL[grp];
      lg.appendChild(item);
    });
    Object.keys(ITEM_LABEL).forEach((k) => {
      const item = document.createElement('div');
      item.className = 'item';
      item.innerHTML = `<svg viewBox="0 0 16 16" style="color:#0b1f44"><use href="#i-${k}"/></svg><span></span>`;
      item.lastChild.textContent = ITEM_LABEL[k];
      lg.appendChild(item);
    });
  }

  function updateBeat() {
    const b = C.beatAt(t);
    if (b.index === shownBeat) return;
    shownBeat = b.index;
    const step = C.steps[b.step];
    $('captionStep').textContent = `Step ${b.step + 1} of ${C.steps.length} · ${step.title}`;
    $('captionBeat').textContent = b.text;
    C.steps.forEach((s) => s.el.classList.toggle('active', s === step));
    C.beats.forEach((x) => {
      x.el.classList.toggle('current', x === b);
      x.el.classList.toggle('done', x.index < b.index);
    });
    // Keep the current beat visible inside the running order without scrolling the page.
    const box = $('steps');
    const top = b.el.offsetTop - box.offsetTop;
    if (top < box.scrollTop + 40 || top + b.el.offsetHeight > box.scrollTop + box.clientHeight - 20) {
      box.scrollTo({ top: Math.max(0, top - box.clientHeight / 3), behavior: 'smooth' });
    }
    drawTrails(b);
    updateYou();
  }

  function updateYou() {
    const box = $('youBox');
    C.beats.forEach((x) => {
      x.el.classList.toggle('mine', !!follow && x.actors.has(follow));
      x.el.querySelectorAll('.chip').forEach((c) => c.classList.toggle('me', c.dataset.id === follow));
    });
    if (!follow) { box.hidden = true; return; }
    box.hidden = false;
    $('youRole').textContent = C.actors[follow].name;
    const cur = C.beats[shownBeat];
    const next = C.beats.find((x) => x.index >= cur.index && x.actors.has(follow));
    $('youText').textContent = next
      ? (next === cur ? 'Now: ' : `Step ${next.step + 1}: `) + next.text
      : 'Nothing further in this section.';
  }

  // ---------- Playback ----------
  function seek(time, andPlay) {
    t = Math.max(0, Math.min(C.duration, time));
    shownBeat = -1;
    render();
    if (andPlay) setPlaying(true);
  }

  function setPlaying(on) {
    if (on && t >= C.duration - 1e-3) t = 0;
    playing = on;
    document.body.classList.toggle('playing', on);
    $('btnPlay').setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (on) { lastFrame = performance.now(); requestAnimationFrame(tick); }
  }

  function tick(now) {
    if (!playing) return;
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    let nt = t + dt * rate;
    if ($('optPause').checked) {
      const cur = C.beatAt(t);
      if (nt >= cur.t1 - 1e-6 && cur.index < C.beats.length - 1) {
        t = cur.t1; render(); setPlaying(false); return;
      }
    }
    if (nt >= C.duration) { t = C.duration; render(); setPlaying(false); return; }
    t = nt;
    render();
    requestAnimationFrame(tick);
  }

  function stepBeat(dir) {
    const cur = C.beatAt(t);
    if (dir < 0) {
      const target = t - cur.t0 > 0.4 ? cur : C.beats[Math.max(0, cur.index - 1)];
      seek(target.t0, false);
    } else {
      const nx = C.beats[cur.index + 1];
      if (nx) seek(nx.t0, true);
    }
  }

  // ---------- Wiring ----------
  function load(ceremony) {
    C = T.compile(ceremony, lodge);
    svg.textContent = '';
    layers = {};
    const vb = lodge.viewBox;
    svg.setAttribute('viewBox', vb.join(' '));
    buildDefs();
    buildRoom();
    buildSeats();
    buildPlaces();
    buildActors();
    buildPanel();
    seek(0, false);
  }

  // The ceremony picker. Scripts say where they belong with `ceremony` (and, for the degrees,
  // `candidates`); anything not scripted yet shows the empty lodge with a notice.
  const CEREMONIES = [
    { id: 'opening', label: 'Opening' },
    { id: 'first', label: 'First Degree', degree: true },
    { id: 'second', label: 'Second Degree', degree: true },
    { id: 'third', label: 'Third Degree', degree: true },
    { id: 'installation', label: 'Installation' },
    { id: 'closing', label: 'Closing' },
  ];
  const CANDIDATES = { single: 'Single candidate', multiple: 'Multiple candidates' };
  // Default: the first ceremony in the picker, and the first candidate option (Single).
  let choice = { ceremony: CEREMONIES[0].id, candidates: Object.keys(CANDIDATES)[0] };

  function choose(next) {
    choice = Object.assign({}, choice, next);
    const def = CEREMONIES.find((c) => c.id === choice.ceremony) || CEREMONIES[0];
    $('ceremony').value = def.id;
    const seg = $('candidates');
    seg.hidden = !def.degree;
    seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === choice.candidates)));
    const script = T.ceremonies.find((c) => c.ceremony === def.id && (!def.degree || c.candidates === choice.candidates));
    const sub = def.degree ? CANDIDATES[choice.candidates] : '';
    history.replaceState(null, '', '#' + def.id + (def.degree ? '-' + choice.candidates : ''));
    $('stageEmpty').hidden = !!script;
    if (script) { load(script); return; }
    $('stageEmptyTitle').textContent = def.label + (sub ? ' · ' + sub : '');
    setPlaying(false);
    load({
      id: 'empty', title: def.label, subtitle: sub || 'Not yet scripted', officers: [],
      steps: [{ title: 'Not yet scripted', beats: [{ text: "The floorwork for this hasn't been scripted yet." }] }],
    });
  }

  function init() {
    const pick = $('ceremony');
    CEREMONIES.forEach((c) => {
      const o = document.createElement('option');
      o.value = c.id;
      o.textContent = c.label;
      pick.appendChild(o);
    });
    pick.addEventListener('change', () => choose({ ceremony: pick.value }));
    $('candidates').querySelectorAll('button').forEach((b) =>
      b.addEventListener('click', () => choose({ candidates: b.dataset.value })));

    $('btnPlay').addEventListener('click', () => setPlaying(!playing));
    $('btnPrev').addEventListener('click', () => stepBeat(-1));
    $('btnNext').addEventListener('click', () => stepBeat(1));
    $('btnStart').addEventListener('click', () => { setPlaying(false); seek(0); });
    $('scrub').addEventListener('input', (e) => { setPlaying(false); seek(+e.target.value); });
    $('speed').addEventListener('change', (e) => (rate = +e.target.value));
    $('optRoutes').addEventListener('change', () => { shownBeat = -1; render(); });
    const showPlaces = () => svg.classList.toggle('show-places', $('optPlaces').checked);
    $('optPlaces').addEventListener('change', showPlaces); showPlaces();
    $('optSeats').addEventListener('change', (e) => svg.classList.toggle('hide-seat-labels', !e.target.checked));
    $('follow').addEventListener('change', (e) => {
      follow = e.target.value;
      svg.classList.toggle('following', !!follow);
      C.order.forEach((id) => nodes[id].g.classList.toggle('me', id === follow));
      shownBeat = -1;
      render();
    });

    document.addEventListener('keydown', (e) => {
      if (e.target.matches('select, input[type=text]')) return;
      if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepBeat(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepBeat(-1); }
      else if (e.key === 'Home') { setPlaying(false); seek(0); }
    });

    // Start from the address (e.g. #first-single) if it names a choice, otherwise the first in the picker.
    const [h, cand] = location.hash.slice(1).split('-');
    choose(CEREMONIES.some((c) => c.id === h) ? { ceremony: h, candidates: CANDIDATES[cand] ? cand : choice.candidates } : {});
  }

  // Handy for debugging from the console: TessellateApp.seek(42)
  // TessellateApp.check() compiles every ceremony and lists, per beat, any two officers whose
  // centres come within `near` units of each other (tokens are 40 across), plus any script errors.
  function check(near = 33) {
    const out = {};
    T.ceremonies.forEach((c) => {
      let K;
      try { K = T.compile(c, lodge); } catch (e) { out[c.id] = 'ERROR: ' + e.message; return; }
      const hits = {};
      for (let t = 0; t < K.duration; t += 0.1) {
        const S = K.stateAt(t);
        for (let i = 0; i < K.order.length; i++) {
          for (let j = i + 1; j < K.order.length; j++) {
            const a = S.actors[K.order[i]], b = S.actors[K.order[j]];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d >= near) continue;
            const bt = K.beatAt(t);
            const k = `${bt.index} ${K.order[i]}-${K.order[j]}`;
            hits[k] = Math.min(hits[k] || 99, Math.round(d));
          }
        }
      }
      out[c.id] = { seconds: Math.round(K.duration), beats: K.beats.length, closest: hits };
    });
    return out;
  }
  // TessellateApp.audit() lists every Candidate move with no officer walking alongside him (within 60
  // units, also moving) for most of the way. Entering, leaving, rising to stand beside a Deacon and
  // being laid down or raised are expected to appear; anything else breaks the escorting rule.
  function audit() {
    const out = {};
    T.ceremonies.forEach((c) => {
      let K;
      try { K = T.compile(c, lodge); } catch (e) { out[c.id] = 'ERROR: ' + e.message; return; }
      const list = [];
      K.order.filter((id) => K.actors[id].group === 'candidate').forEach((id) => {
        K.actors[id].events.forEach((e) => {
          if (e.type !== 'move') return;
          let len = 0;
          for (let i = 1; i < e.samples.length; i++) len += Math.hypot(e.samples[i][0] - e.samples[i - 1][0], e.samples[i][1] - e.samples[i - 1][1]);
          if (len < 10) return;
          let ok = 0, n = 0;
          for (let t = e.t0 + 0.05; t < e.t1; t += 0.1) {
            n++;
            const S = K.stateAt(t), me = S.actors[id];
            if (K.order.some((o) => o !== id && K.actors[o].group !== 'candidate' && S.actors[o].moving
              && Math.hypot(S.actors[o].x - me.x, S.actors[o].y - me.y) < 60)) ok++;
          }
          if (ok / n < 0.6) {
            const a = e.at(0), b = e.at(1), bt = K.beatAt(e.t0);
            list.push(`${id} beat ${bt.index} (${Math.round(a.x)},${Math.round(a.y)})→(${Math.round(b.x)},${Math.round(b.y)}): ${bt.text}`);
          }
        });
      });
      out[c.id] = list;
    });
    return out;
  }
  window.TessellateApp = { seek: (s) => { setPlaying(false); seek(s); }, check, audit, get compiled() { return C; } };

  init();
})();
