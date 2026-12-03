/* Tessellate app: SVG renderer, timeline and running-order panel. */
(function () {
  'use strict';
  const T = window.Tessellate;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);
  const R = (T.lodge && T.lodge.tokenRadius) || 12; // token radius
  // Where a door knocker sits in the door leaf's own frame (side +1 = inside the lodge, -1 = outside).
  const KNOCKER = (side) => [lodge.door.length / 2, side * 11];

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
    // The leaf swings with a knocker on each face: a gavel on its side, handle towards the door.
    // In the leaf's own frame +y is the lodge side once it is closed.
    layers.door = el('g', {}, g);
    el('line', { class: 'door', x1: 0, y1: 0, x2: d.length, y2: 0 }, layers.door);
    [['inside', 1], ['outside', -1]].forEach(([, side]) => {
      const [kx, ky] = KNOCKER(side);
      el('use', { class: 'knocker', href: '#i-gavel', x: -5, y: -5, width: 10, height: 10,
        transform: `translate(${kx},${ky}) rotate(${side > 0 ? 180 : 0})` }, layers.door);
    });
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
    // A wand put down beside its owner's seat when he hasn't got it with him: a small mark just in
    // front of the chair, to one side, pointing towards the carpet.
    layers.seatWands = {};
    const sw = el('g', { class: 'seat-wands' }, svg);
    const pv = lodge.pavement;
    C.order.forEach((id) => {
      const a = C.actors[id];
      if (!a.carries) return;
      const [hx, hy] = a.home;
      // Which way the carpet is from the seat.
      const dx = hx < pv.x ? 1 : hx > pv.x + pv.w ? -1 : 0, dy = dx ? 0 : (hy < pv.y ? 1 : -1);
      const side = 9; // off to the chair's right as he faces the carpet
      const bx = hx + dx * 25 - dy * side, by = hy + dy * 25 + dx * side;
      const g = el('g', { class: 'seat-wand' }, sw);
      el('line', { x1: bx, y1: by, x2: bx + dx * 12, y2: by + dy * 12 }, g);
      el('circle', { cx: bx + dx * 12, cy: by + dy * 12, r: 1.7 }, g);
      el('title', {}, g).textContent = `${a.name}'s wand`;
      layers.seatWands[id] = g;
    });
    layers.actors = el('g', { class: 'actors' }, svg);
    // Wands are drawn over the tokens, so a wand crossed over a Candidate's head is plain to see.
    layers.wands = el('g', { class: 'wands' }, svg);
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
      // What he holds: right hand at the top right, left hand at the top left.
      const prop = el('g', { class: 'prop', transform: `translate(${R * 0.8},${-R * 0.8})` }, g);
      el('circle', { r: 8.5 }, prop);
      const use = el('use', { x: -6, y: -6, width: 12, height: 12 }, prop);
      const propL = el('g', { class: 'prop', transform: `translate(${-R * 0.8},${-R * 0.8})` }, g);
      el('circle', { r: 8.5 }, propL);
      const useL = el('use', { x: -6, y: -6, width: 12, height: 12 }, propL);
      propL.style.display = 'none';
      // The sign being given, as a small tag at the bottom right (the held item is top right).
      const sg = el('g', { class: 'sign-tag', transform: `translate(${R * 0.55},${R * 0.82})` }, g);
      const sgPath = el('path', {}, sg);
      const sgText = el('text', { x: 0, y: 3.1 }, sg);
      sg.style.display = 'none';
      nodes[id] = { g, rot, prop, use, propL, useL, sg, sgPath, sgText, token: g.querySelector('.token'), item: undefined, itemL: undefined, sign: undefined };
    });
  }

  // ---------- Per-frame rendering ----------
  function render() {
    const S = C.stateAt(t);
    if (plan.on) planApply(S);

    // Door leaf.
    const d = lodge.door;
    const ang = d.closed + (d.open - d.closed) * S.door;
    layers.door.setAttribute('transform', `translate(${d.hinge[0]},${d.hinge[1]}) rotate(${ang})`);

    // Furniture that moves, appears or is taken up.
    Object.entries(S.furniture).forEach(([id, f]) => {
      const r = layers.furniture[id];
      r.setAttribute('x', f.x.toFixed(2)); r.setAttribute('y', f.y.toFixed(2));
      r.setAttribute('opacity', f.opacity.toFixed(3));
      r.setAttribute('transform', f.rot ? `rotate(${f.rot.toFixed(1)} ${f.cx.toFixed(2)} ${f.cy.toFixed(2)})` : '');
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

      // Raising uses the wand, or whatever tool he holds (e.g. the IG's poniard); reaching is a tap
      // with the hand. A Deacon raises his wand in his left hand, so anything in his right (e.g. the
      // square at the Second Degree obligation) stays shown on his token.
      const usingWand = s.pose === 'raise' || s.pose === 'reach';
      const deaconWand = s.pose === 'raise' && C.actors[id].carries === 'wand';
      // Crossing, the wand moves to his left hand, so whatever was in his left goes to his right.
      const item = deaconWand ? (s.holdL || (s.hold && s.hold !== 'wand' ? s.hold : null)) : (usingWand ? null : s.hold);
      const itemL = usingWand ? null : (s.holdL || null);
      if (item !== n.item) {
        n.item = item;
        n.prop.style.display = item ? '' : 'none';
        if (item) n.use.setAttribute('href', `#i-${item}`);
      }
      if (itemL !== n.itemL) {
        n.itemL = itemL;
        n.propL.style.display = itemL ? '' : 'none';
        if (itemL) n.useL.setAttribute('href', `#i-${itemL}`);
      }
      if (s.sign !== n.sign) {
        n.sign = s.sign;
        n.sg.style.display = s.sign ? '' : 'none';
        if (s.sign) {
          n.sgText.textContent = s.sign;
          const w = s.sign.length > 1 ? 15 : 10; // body width
          n.sgPath.setAttribute('d', `M${-w / 2},-5.5 H${w / 2} L${w / 2 + 5},0 L${w / 2},5.5 H${-w / 2} Z`);
        }
      }
      if (s.pose === 'reach') drawTap(s, S);
      else if (usingWand) drawWand(s, S, deaconWand);

      const sw = layers.seatWands[id];
      if (sw) sw.style.display = s.wandAtSeat ? '' : 'none';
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

  // A tap with the hand (on a shoulder or temple): an arm reaching out that strikes in time with
  // each tap's ripple, ending in a hand rather than a wand's gold tip.
  function drawTap(s, S) {
    let target = s.target;
    if (s.targetId) {
      const o = S.actors[s.targetId];
      const dx = o.x - s.x, dy = o.y - s.y, L = Math.hypot(dx, dy) || 1;
      target = [o.x - (dx / L) * (R - 4), o.y - (dy / L) * (R - 4)];
    }
    if (!target) return;
    const dx = target[0] - s.x, dy = target[1] - s.y, L = Math.hypot(dx, dy) || 1;
    const sx = s.x + (dx / L) * (R - 2), sy = s.y + (dy / L) * (R - 2);
    // The taps land at 0.3s and then every 0.45s (with their ripples); after the last the arm withdraws.
    const k = (s.poseSince || 0) - 0.3, last = ((s.taps || 1) - 1) * 0.45;
    const reach = k < 0 ? 1 + k / 0.3
      : k <= last ? 0.7 + 0.3 * Math.cos((k / 0.45) * 2 * Math.PI)
        : 1 - (k - last) / 0.4;
    if (reach <= 0.02) return;
    const ex = sx + (target[0] - sx) * reach, ey = sy + (target[1] - sy) * reach;
    el('line', { class: 'tap-arm', x1: sx, y1: sy, x2: ex, y2: ey }, layers.wands);
    el('circle', { class: 'tap-hand', cx: ex, cy: ey, r: 4.2 }, layers.wands);
  }

  function drawWand(s, S, deaconWand) {
    let target = s.target;
    if (s.targetId) {
      const o = S.actors[s.targetId];
      const dx = o.x - s.x, dy = o.y - s.y, L = Math.hypot(dx, dy) || 1;
      target = [o.x - (dx / L) * (R - 2), o.y - (dy / L) * (R - 2)];
    }
    if (!target) return;
    const grow = Math.min(1, (s.poseSince || 0) / 0.45);
    let dx = target[0] - s.x, dy = target[1] - s.y, L = Math.hypot(dx, dy) || 1;
    // A wand is only so long: held out it reaches no further than over the head of the Candidate
    // beside him (two tokens' width from his centre), however far away it is pointed.
    const WAND_REACH = 2 * R + 4;
    if (!(s.hold && s.hold !== 'wand' && s.hold !== 'gavel' && !deaconWand) && L > WAND_REACH) {
      target = [s.x + (dx / L) * WAND_REACH, s.y + (dy / L) * WAND_REACH];
      dx = target[0] - s.x; dy = target[1] - s.y; L = WAND_REACH;
    }
    const sx = s.x + (dx / L) * (R - 2), sy = s.y + (dy / L) * (R - 2);
    const ex = sx + (target[0] - sx) * grow, ey = sy + (target[1] - sy) * grow;
    const tool = !deaconWand && s.hold && s.hold !== 'wand' && s.hold !== 'gavel' ? s.hold : null;
    if (tool === 'poniard' || tool === 'sword') {
      // A blade held out at the target: grip, cross-guard, then a tapering blade to the point.
      const ux = dx / L, uy = dy / L, px = -uy, py = ux;
      const len = Math.hypot(ex - sx, ey - sy);
      if (len < 4) return;
      const at = (d, w) => [sx + ux * d + px * w, sy + uy * d + py * w];
      const grip = Math.min(9, len * 0.3), bw = tool === 'sword' ? 3.2 : 4;
      const g = el('g', { class: 'blade' }, layers.wands);
      el('line', { class: 'blade-grip', x1: sx, y1: sy, x2: at(grip, 0)[0], y2: at(grip, 0)[1] }, g);
      const q = (p) => p.map((v) => v.toFixed(1)).join(',');
      el('polygon', { class: 'blade-steel', points: [at(grip, bw), at(len, 0), at(grip, -bw)].map(q).join(' ') }, g);
      el('line', { class: 'blade-guard', x1: at(grip, 7)[0], y1: at(grip, 7)[1], x2: at(grip, -7)[0], y2: at(grip, -7)[1] }, g);
      return;
    }
    if (tool) {
      // Another tool (the square, the compasses) is shown held against the Candidate.
      const pr = el('g', { class: 'prop held', transform: `translate(${ex.toFixed(1)},${ey.toFixed(1)})` }, layers.wands);
      el('circle', { r: 8.5 }, pr);
      el('use', { href: `#i-${tool}`, x: -6, y: -6, width: 12, height: 12 }, pr);
      return;
    }
    // Drawn straight from the token towards the target, so crossed wands meet symmetrically.
    el('line', { class: 'wand-halo', x1: sx, y1: sy, x2: ex, y2: ey }, layers.wands);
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
        const at = knockOrigin(f, S);
        const gap = 0.45;
        let done = 0;
        for (let i = 0; i < f.n; i++) {
          const a = f.age - i * gap;
          if (a < 0) continue;
          done++;
          if (a < 0.7) {
            const u = a / 0.7;
            el('circle', { class: 'fx-knock', cx: at[0], cy: at[1], r: (f.soft ? R * 0.5 : 8) + u * (f.soft ? 26 : 16), opacity: 1 - u }, layers.over);
          }
        }
        for (let i = 0; i < f.n; i++) {
          el('circle', { class: `fx-knock-dot${i < done ? '' : ' off'}`, cx: at[0] - (f.n - 1) * 3.5 + i * 7, cy: at[1] - (f.soft ? R + 7 : 13), r: 2.3 }, layers.over);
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

  // Where a knock sounds: the knocker on the door (outside for the Tyler, inside for the IG),
  // the gavel of an officer holding one, or else the shoulder or place it was aimed at.
  function knockOrigin(f, S) {
    if (f.targetId) { const o = S.actors[f.targetId]; return [o.x, o.y]; }
    if (f.door || f.by === 'TY' || f.by === 'IG') {
      const d = lodge.door, ang = (d.closed + (d.open - d.closed) * S.door) * Math.PI / 180;
      const [kx, ky] = KNOCKER(f.by === 'IG' ? 1 : -1);
      return [d.hinge[0] + kx * Math.cos(ang) - ky * Math.sin(ang), d.hinge[1] + kx * Math.sin(ang) + ky * Math.cos(ang)];
    }
    const s = f.by && S.actors[f.by];
    if (s && s.hold === 'gavel' && s.pose !== 'raise' && s.pose !== 'reach') return [s.x + R * 0.8, s.y - R * 0.8];
    if (s) return [s.x, s.y];
    return f.at;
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
    const lg = $('legendPeople');
    const tools = $('legendTools');
    lg.textContent = '';
    tools.textContent = '';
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
      tools.appendChild(item);
    });
  }

  // Marks the beat text when it runs past its two lines, so a tap can show the rest.
  function markCaptionMore() {
    const cb = $('captionBeat');
    if (cb.classList.contains('open')) return;
    cb.classList.toggle('more', cb.scrollHeight > cb.clientHeight + 1);
    cb.title = cb.classList.contains('more') ? 'Show the whole description' : '';
  }

  function updateBeat() {
    const b = C.beatAt(t);
    if (b.index === shownBeat) return;
    shownBeat = b.index;
    const step = C.steps[b.step];
    $('captionStep').textContent = `Step ${b.step + 1} of ${C.steps.length} · ${step.title}`;
    const cb = $('captionBeat');
    cb.textContent = b.text;
    cb.classList.remove('open');
    markCaptionMore();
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
    // (A frame's timestamp can be a little before the press that started playback: never step back.)
    const dt = Math.max(0, Math.min(0.1, (now - lastFrame) / 1000));
    lastFrame = now;
    let nt = t + dt * rate;
    if ($('optPause').checked) {
      // The beat now playing: at the exact end of one beat (where it paused), that is the next one.
      const cur = C.beatAt(t + 1e-3);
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
    { id: 'planning', label: 'Planning' },
  ];
  const CANDIDATES = { single: 'Single candidate', multiple: 'Multiple candidates' };
  // Default: the first ceremony in the picker, and the first candidate option (Single).
  let choice = { ceremony: CEREMONIES[0].id, candidates: Object.keys(CANDIDATES)[0] };

  // Which ceremonies are offered, set in the admin pop-out and kept in this browser. Each degree is
  // offered for single and multiple candidates separately ('first-single'); the rest by their id.
  const AVAIL_KEY = 'tessellate-available';
  const AVAIL_DEFAULT = ['first-single', 'first-multiple'];
  let available = (() => { try { return JSON.parse(localStorage.getItem(AVAIL_KEY)) || AVAIL_DEFAULT; } catch (e) { return AVAIL_DEFAULT; } })();
  const isOn = (key) => available.includes(key);
  const offered = (def) => (def.degree ? Object.keys(CANDIDATES).some((c) => isOn(def.id + '-' + c)) : isOn(def.id));
  function fillPicker() {
    const pick = $('ceremony');
    pick.textContent = '';
    CEREMONIES.filter(offered).forEach((c) => {
      const o = document.createElement('option');
      o.value = c.id;
      o.textContent = c.label;
      pick.appendChild(o);
    });
  }

  function choose(next) {
    choice = Object.assign({}, choice, next);
    let def = CEREMONIES.find((c) => c.id === choice.ceremony) || CEREMONIES[0];
    // Only what the admin has made available (anything else goes to the first that is).
    if (!offered(def)) {
      const first = CEREMONIES.find(offered);
      if (first && first !== def) return choose({ ceremony: first.id });
    }
    if (def.degree && !isOn(def.id + '-' + choice.candidates)) {
      const other = Object.keys(CANDIDATES).find((c) => isOn(def.id + '-' + c));
      if (other) return choose({ candidates: other });
    }
    $('ceremony').value = def.id;
    plan.on = def.id === 'planning';
    document.body.classList.toggle('planning', plan.on);
    $('planTools').hidden = !plan.on;
    const seg = $('candidates');
    seg.hidden = !def.degree;
    seg.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-checked', String(b.dataset.value === choice.candidates));
      b.hidden = !isOn(def.id + '-' + b.dataset.value);
    });
    if (plan.on) {
      history.replaceState(null, '', '#planning');
      $('stageEmpty').hidden = true;
      setPlaying(false);
      load(planCeremony());
      planDraw();
      return;
    }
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

  // ---------- Planning ----------
  // Every officer and four Candidates, free to drag, turn and draw paths between, to work out new
  // floorwork. The plan (positions and lines) is kept in this browser and can be copied out as JSON.
  const PLAN_KEY = 'tessellate-plan';
  const plan = Object.assign({ on: false, mode: 'move', pos: {}, lines: [], current: null },
    (() => { try { return JSON.parse(localStorage.getItem(PLAN_KEY)) || {}; } catch (e) { return {}; } })(), { on: false, current: null });
  const planSave = () => localStorage.setItem(PLAN_KEY, JSON.stringify({ pos: plan.pos, lines: plan.lines }));

  function planCeremony() {
    const RR = T.ritual;
    return {
      id: 'planning', title: 'Planning', subtitle: 'Free placement · all officers and four Candidates', candidates: 'multiple',
      places: RR.places, officers: RR.officers({ candidates: RR.candidates(4) }),
      steps: [{ title: 'Planning', beats: [{ text: 'Drag the officers and Candidates into place and draw their paths' }] }],
    };
  }

  // Put everyone where the plan has them (standing, facing as set); Deacons away from their
  // seats have their wands.
  function planApply(S) {
    Object.entries(plan.pos).forEach(([id, p]) => {
      const s = S.actors[id];
      if (!s) return;
      s.x = p[0]; s.y = p[1]; s.face = p[2];
      s.pose = 'stand'; s.moving = false; s.sign = null; s.holdL = null;
      const a = C.actors[id];
      if (a.carries) {
        const away = Math.hypot(p[0] - a.home[0], p[1] - a.home[1]) > 6;
        s.hold = away ? a.carries : null;
        s.wandAtSeat = !away;
      }
    });
  }

  const svgPoint = (e) => {
    const p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    const snap = $('planSnap').checked ? 10 : 1;
    return [Math.round(q.x / snap) * snap, Math.round(q.y / snap) * snap];
  };

  // The drawn lines sit above the floor and routes, beneath the officers.
  function planDraw() {
    if (!plan.on) return;
    if (!layers.plan || !layers.plan.isConnected) {
      layers.plan = el('g', { class: 'plan-lines' });
      svg.insertBefore(layers.plan, layers.actors);
    }
    layers.plan.textContent = '';
    const draw = (pts, cls) => {
      if (!pts.length) return;
      el('polyline', { class: cls, points: pts.map((p) => p.join(',')).join(' ') }, layers.plan);
      pts.forEach((p, i) => (i === 0 || i === pts.length - 1) && el('circle', { cx: p[0], cy: p[1], r: i ? 4.5 : 3 }, layers.plan));
    };
    plan.lines.forEach((l) => draw(l, ''));
    if (plan.current) draw(plan.current.concat(plan.hover ? [plan.hover] : []), 'current');
  }

  function planSetMode(mode) {
    plan.mode = mode;
    plan.current = null; plan.hover = null;
    document.body.classList.toggle('plan-draw', mode === 'draw');
    document.querySelectorAll('.plan-mode button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === mode)));
    planDraw();
  }

  function planFinishLine() {
    if (plan.current) {
      // (A double-click also lands two clicks on the last point: drop the repeats.)
      const pts = plan.current.filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
      if (pts.length > 1) plan.lines.push(pts);
    }
    plan.current = null; plan.hover = null;
    planSave(); planDraw();
  }

  function planTurn(id, by) {
    const s = C.stateAt(t).actors[id];
    const p = plan.pos[id] || [s.x, s.y, s.face];
    plan.pos[id] = [p[0], p[1], Math.round(((p[2] + by) % 360 + 360) % 360)];
    planSave(); render();
  }

  function planFromBeat(value) {
    if (!value) return;
    const [cid, bi] = value.split('|');
    const K = T.compile(T.ceremonies.find((c) => c.id === cid), lodge);
    const S = K.stateAt(K.beats[+bi].t1);
    plan.pos = {};
    K.order.forEach((id) => {
      const to = id === 'C' ? 'C1' : id;
      if (!C.actors[to]) return;
      const s = S.actors[id];
      plan.pos[to] = [Math.round(s.x), Math.round(s.y), Math.round(((s.face % 360) + 360) % 360)];
    });
    planSave(); render();
  }

  function planExport() {
    // Facing as a compass point (W is 0°, N 90°, E 180°, S 270° on this plan).
    const dir = (f) => ['W', 'NW', 'N', 'NE', 'E', 'SE', 'S', 'SW'][Math.round((((f % 360) + 360) % 360) / 45) % 8];
    const positions = {};
    C.order.forEach((id) => {
      const s = C.stateAt(t).actors[id];
      const p = plan.pos[id] || [Math.round(s.x), Math.round(s.y), Math.round(s.face)];
      positions[id] = [p[0], p[1], dir(p[2])];
    });
    const text = JSON.stringify({ positions, lines: plan.lines }, null, 0)
      .replace(/"positions":\{/, '"positions":{\n  ').replace(/\],"/g, '],\n  "').replace(/"lines":/, '\n"lines":');
    $('planOut').hidden = false;
    $('planOut').value = text;
    $('planOut').select();
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
      () => { $('planCopy').textContent = 'Copied ✓'; setTimeout(() => ($('planCopy').textContent = 'Copy plan'), 1600); },
      () => { document.execCommand && document.execCommand('copy'); });
  }

  function planInit() {
    document.querySelectorAll('.plan-mode button').forEach((b) => b.addEventListener('click', () => planSetMode(b.dataset.mode)));
    $('planFinish').addEventListener('click', planFinishLine);
    $('planUndo').addEventListener('click', () => { if (plan.current) plan.current = null; else plan.lines.pop(); planSave(); planDraw(); });
    $('planClearLines').addEventListener('click', () => { plan.lines = []; plan.current = null; planSave(); planDraw(); });
    $('planReset').addEventListener('click', () => { plan.pos = {}; planSave(); render(); });
    $('planCopy').addEventListener('click', planExport);
    $('planFrom').addEventListener('change', (e) => { planFromBeat(e.target.value); e.target.value = ''; });
    // Beats to start from: the First Degree ceremonies, each at the end of the beat.
    ['first-multiple', 'first-single'].forEach((cid) => {
      const c = (T.ceremonies || []).find((x) => x.id === cid);
      if (!c) return;
      const K = T.compile(c, lodge);
      const og = document.createElement('optgroup');
      og.label = `${c.title} · ${c.subtitle}`;
      K.beats.forEach((b) => {
        const o = document.createElement('option');
        o.value = `${cid}|${b.index}`;
        o.textContent = `${b.step + 1}.${b.index + 1} ${b.text}`.slice(0, 110);
        og.appendChild(o);
      });
      $('planFrom').appendChild(og);
    });

    let drag = null;
    let overId = null;
    svg.addEventListener('pointerdown', (e) => {
      if (!plan.on) return;
      const g = e.target.closest && e.target.closest('.actor');
      if (plan.mode === 'move') {
        if (!g) return;
        const id = g.dataset.id;
        const p = svgPoint(e);
        const s = C.stateAt(t).actors[id];
        const cur = plan.pos[id] || [s.x, s.y, s.face];
        drag = { id, dx: cur[0] - p[0], dy: cur[1] - p[1], face: cur[2] };
        svg.setPointerCapture(e.pointerId);
        e.preventDefault();
      } else {
        if (e.button === 2) return; // right-click finishes (see contextmenu)
        const p = svgPoint(e);
        // A second click quickly on the same spot finishes the line (a double-click).
        const last = plan.current && plan.current[plan.current.length - 1];
        const now = performance.now();
        if (last && now - (plan.lastClick || 0) < 450 && Math.hypot(p[0] - last[0], p[1] - last[1]) < 8) {
          plan.lastClick = 0;
          planFinishLine();
          return;
        }
        plan.lastClick = now;
        plan.current = (plan.current || []).concat([p]);
        planDraw();
      }
    });
    svg.addEventListener('pointermove', (e) => {
      if (!plan.on) return;
      const g = e.target.closest && e.target.closest('.actor');
      overId = g ? g.dataset.id : null;
      if (drag) {
        const p = svgPoint(e);
        plan.pos[drag.id] = [p[0] + drag.dx, p[1] + drag.dy, drag.face];
        render();
      } else if (plan.mode === 'draw' && plan.current) {
        plan.hover = svgPoint(e);
        planDraw();
      }
    });
    svg.addEventListener('pointerup', () => { if (drag) { drag = null; planSave(); } });
    svg.addEventListener('contextmenu', (e) => { if (plan.on && plan.mode === 'draw') { e.preventDefault(); planFinishLine(); } });
    svg.addEventListener('wheel', (e) => {
      if (!plan.on || plan.mode !== 'move') return;
      const g = e.target.closest && e.target.closest('.actor');
      if (!g) return;
      e.preventDefault();
      planTurn(g.dataset.id, e.deltaY > 0 ? 45 : -45);
    }, { passive: false });
    document.addEventListener('keydown', (e) => {
      if (!plan.on) return;
      if (e.key === 'Escape') { plan.current = null; plan.hover = null; planDraw(); }
      else if (e.key === 'Enter') planFinishLine();
      else if ((e.key === 'q' || e.key === 'e') && overId) planTurn(overId, e.key === 'e' ? 45 : -45);
    });
  }

  // ---------- Admin ----------
  // Opened by clicking the name, top left. The password only keeps the settings out of casual reach:
  // it is checked here in the page, so it is no protection against anyone who reads the source.
  const ADMIN_PASSWORD = 'mosaic';
  function adminInit() {
    const dlg = $('admin');
    const unlocked = () => sessionStorage.getItem('tessellate-admin') === 'yes';
    const show = () => {
      $('adminLock').hidden = unlocked();
      $('adminBody').hidden = !unlocked();
      $('adminError').hidden = true;
      $('adminPass').value = '';
      dlg.showModal();
      (unlocked() ? dlg.querySelector('.admin-body input') : $('adminPass')).focus();
    };
    $('brand').addEventListener('click', show);
    $('adminLock').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('adminPass').value !== ADMIN_PASSWORD) { $('adminError').hidden = false; $('adminPass').select(); return; }
      sessionStorage.setItem('tessellate-admin', 'yes');
      show();
    });
    dlg.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

    // One tick box per ceremony; for each degree, one each for single and multiple candidates.
    const list = $('adminCeremonies');
    const box = (key, label, indent) => {
      const l = document.createElement('label');
      l.className = 'admin-check' + (indent ? ' indent' : '');
      l.innerHTML = '<input type="checkbox"><span></span>';
      l.lastChild.textContent = label;
      const cb = l.firstChild;
      cb.checked = isOn(key);
      cb.addEventListener('change', () => {
        const next = cb.checked ? [...available, key] : available.filter((k) => k !== key);
        // At least one ceremony must stay available.
        if (!next.length) { cb.checked = true; return; }
        available = next;
        localStorage.setItem(AVAIL_KEY, JSON.stringify(available));
        fillPicker();
        choose({});
      });
      list.appendChild(l);
    };
    CEREMONIES.forEach((c) => {
      if (!c.degree) return box(c.id, c.label);
      const g = document.createElement('div');
      g.className = 'admin-group';
      g.textContent = c.label;
      list.appendChild(g);
      Object.keys(CANDIDATES).forEach((k) => box(c.id + '-' + k, k === 'single' ? 'Single' : 'Multiple', true));
    });
  }

  function init() {
    planInit();
    const pick = $('ceremony');
    fillPicker();
    adminInit();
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
    // Locations (in the admin pop-out), kept in this browser.
    $('optPlaces').checked = localStorage.getItem('tessellate-locations') === 'on';
    const showPlaces = () => {
      svg.classList.toggle('show-places', $('optPlaces').checked);
      localStorage.setItem('tessellate-locations', $('optPlaces').checked ? 'on' : 'off');
    };
    $('optPlaces').addEventListener('change', showPlaces); showPlaces();
    $('follow').addEventListener('change', (e) => {
      follow = e.target.value;
      svg.classList.toggle('following', !!follow);
      C.order.forEach((id) => nodes[id].g.classList.toggle('me', id === follow));
      shownBeat = -1;
      render();
    });

    // The beat text: two lines, with a tap showing the rest over the top of the floor.
    $('captionBeat').addEventListener('click', (e) => {
      const cb = e.currentTarget;
      if (cb.classList.contains('more')) cb.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#captionBeat')) $('captionBeat').classList.remove('open');
    });
    window.addEventListener('resize', markCaptionMore);
    // The Key: collapsible, remembered between visits.
    const lbox = $('legendBox');
    lbox.open = localStorage.getItem('tessellate-key') !== 'closed';
    lbox.addEventListener('toggle', () => localStorage.setItem('tessellate-key', lbox.open ? 'open' : 'closed'));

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
  window.TessellateApp = { seek: (s) => { setPlaying(false); seek(s); }, check, audit, get compiled() { return C; }, get time() { return t; }, get playing() { return playing; } };

  init();
})();
