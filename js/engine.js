/* Tessellate engine: compiles a ceremony script into timed per-avatar tracks,
   then answers "what does the lodge look like at time t?" as a pure function. */
(function () {
  'use strict';
  const T = (window.Tessellate = window.Tessellate || {});

  // Screen-space headings (degrees). The plan follows the MetGL deck: East on the left, South at the top.
  const DIRS = { E: 180, W: 0, S: -90, N: 90 };
  const DEFAULT_SPEED = 85; // plan units per second
  const BEAT_GAP = 0.6;     // breathing space after each beat
  const MIN_BEAT = 1.2;

  const toDeg = (r) => (r * 180) / Math.PI;
  const toRad = (d) => (d * Math.PI) / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const smooth = (u) => u * u * (3 - 2 * u);
  const avg = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

  function lerpAngle(a, b, u) {
    let d = ((b - a + 540) % 360) - 180;
    return a + d * u;
  }

  class Path {
    constructor(points) {
      this.pts = [];
      points.forEach((p) => {
        if (!this.pts.length || dist(p, this.pts[this.pts.length - 1]) > 0.01) this.pts.push([p[0], p[1]]);
      });
      this.cum = [0];
      for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + dist(this.pts[i - 1], this.pts[i]));
      this.L = this.cum[this.cum.length - 1];
    }
    at(s) {
      const p = this.pts;
      if (p.length === 1) return p[0].slice();
      s = clamp(s, 0, this.L);
      let i = 0;
      while (i < p.length - 2 && this.cum[i + 1] < s) i++;
      const seg = this.cum[i + 1] - this.cum[i] || 1;
      const u = (s - this.cum[i]) / seg;
      return [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u];
    }
    dirAt(s, w = 10) {
      if (this.pts.length === 1) return null;
      const a = this.at(Math.max(0, s - w));
      const b = this.at(Math.min(this.L, s + w));
      if (dist(a, b) < 0.01) return null;
      return toDeg(Math.atan2(b[1] - a[1], b[0] - a[0]));
    }
  }

  // Round each corner of a polyline with a circular arc of radius r (smaller where the legs are
  // short). Used for processions: with r equal to how far the inner walker is offset from the centre
  // line, he pivots on the spot at a corner while the outer one wheels round him, instead of the
  // inner walker's offset path folding back on itself in a little loop.
  function fillet(points, r) {
    if (points.length < 3 || r <= 0) return points;
    // A leg much shorter than the radius (e.g. a short step onto a lane) is cut across instead,
    // since rounding it would need a tighter turn than the walkers' spacing allows.
    let pts = points.slice();
    for (let i = 1; i < pts.length - 1; ) {
      if (dist(pts[i - 1], pts[i]) < r * 0.9) pts.splice(i, 1); else i++;
    }
    points = pts;
    if (points.length < 3) return points;
    const out = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const A = out[out.length - 1], B = points[i], C = points[i + 1];
      const ab = dist(A, B), bc = dist(B, C);
      if (ab < 0.01 || bc < 0.01) { out.push(B); continue; }
      const u = [(B[0] - A[0]) / ab, (B[1] - A[1]) / ab], v = [(C[0] - B[0]) / bc, (C[1] - B[1]) / bc];
      const cross = u[0] * v[1] - u[1] * v[0], dot = clamp(u[0] * v[0] + u[1] * v[1], -1, 1);
      const theta = Math.acos(dot);
      if (Math.abs(cross) < 1e-3 || theta < 0.05) { out.push(B); continue; }
      const tanHalf = Math.tan(theta / 2);
      // (A leg from the start or to the end has no other corner to share it, so may be used whole.)
      const t = Math.min(r * tanHalf, i === 1 ? ab : ab / 2, i === points.length - 2 ? bc : bc / 2);
      const rr = t / tanHalf;
      const P1 = [B[0] - u[0] * t, B[1] - u[1] * t];
      const sgn = Math.sign(cross);
      const n = [-u[1] * sgn, u[0] * sgn];
      const O = [P1[0] + n[0] * rr, P1[1] + n[1] * rr];
      const a0 = Math.atan2(P1[1] - O[1], P1[0] - O[0]);
      const steps = Math.max(2, Math.ceil(theta / (Math.PI / 16)));
      for (let k = 0; k <= steps; k++) {
        const a = a0 + sgn * theta * (k / steps);
        out.push([O[0] + Math.cos(a) * rr, O[1] + Math.sin(a) * rr]);
      }
    }
    out.push(points[points.length - 1]);
    return out;
  }

  T.compile = function compile(ceremony, lodge) {
    const speed = ceremony.speed || DEFAULT_SPEED;
    const places = Object.assign({}, lodge.places || {}, ceremony.places || {});
    const actors = {};
    const order = [];
    const globals = [];

    ceremony.officers.forEach((o) => {
      const face = typeof o.face === 'number' ? o.face : DIRS[o.face] ?? 0;
      actors[o.id] = Object.assign({}, o, {
        face0: face, hold0: o.hold || null, holdNow: o.hold || null, carries: o.carries || null, events: [], noCarry: [], wandUse: [], trips: [],
        pos: o.home.slice(), face,
      });
      order.push(o.id);
    });

    // Furniture: the lodge's plus any the ceremony brings (e.g. a sheet). Pieces with an id can
    // be moved, shown or hidden by the script.
    const kind = String(ceremony.candidates || '').startsWith('multiple') ? 'multiple' : 'single';
    const furniture = (lodge.furniture || []).concat(ceremony.furniture || [])
      .filter((f) => !f.only || f.only === kind)
      .map((f) => Object.assign({}, f));
    const furn = {};
    furniture.forEach((f) => {
      if (!f.id) return;
      f.c0 = [f.x + f.w / 2, f.y + f.h / 2];
      f.cur = f.c0.slice();
      f.curRot = f.rot || 0;
      f.vis = !f.hidden;
      f.events = [];
      furn[f.id] = f;
    });

    const who = (w) => [].concat(w || []);
    const actor = (id) => {
      if (!actors[id]) throw new Error('Unknown officer: ' + id);
      return actors[id];
    };
    // A point: [x, y], a named place ('S', 'C', 'NW'…), or failing that an officer's current position.
    function pt(p) {
      if (Array.isArray(p)) return p;
      if (places[p]) return places[p];
      if (actors[p]) return actors[p].pos.slice();
      throw new Error('Unknown place: ' + p);
    }
    // Something to look at: an officer first (so face: 'JD' means the Junior Deacon), then a place.
    function lookAt(f) {
      if (typeof f === 'string' && actors[f]) return actors[f].pos.slice();
      return pt(f);
    }
    function headingFrom(pos, f) {
      if (f == null) return null;
      if (typeof f === 'number') return f;
      if (DIRS[f] != null) return DIRS[f];
      const target = lookAt(f);
      return toDeg(Math.atan2(target[1] - pos[1], target[0] - pos[0]));
    }

    let beat = null; // current beat being compiled (collects participants)

    // ---------- Movement rules ----------
    // Lanes run round the carpet. Lane n is the line n squares in from the carpet's edge:
    // 1 ('outer') is the middle of the outer two squares, 3 ('inner') is one set of two squares
    // further in, and 2 is the centre line of a Deacon and Candidate walking side by side.
    const pv = lodge.pavement;
    const LANES = { outer: 1, inner: 3, pair: 2 };
    function laneRect(lane) {
      const n = typeof lane === 'number' ? lane : LANES[lane || 'outer'];
      if (n == null) throw new Error('Unknown lane: ' + lane);
      const d = n * pv.tile;
      return { x1: pv.x + d, y1: pv.y + d, x2: pv.x + pv.w - d, y2: pv.y + pv.h - d };
    }
    const onCarpet = (p) => p[0] >= pv.x - 0.5 && p[0] <= pv.x + pv.w + 0.5 && p[1] >= pv.y - 0.5 && p[1] <= pv.y + pv.h + 0.5;
    // Nearest point on a lane.
    function project(p, r) {
      const x = clamp(p[0], r.x1, r.x2), y = clamp(p[1], r.y1, r.y2);
      if (x !== p[0] || y !== p[1]) return [x, y];
      const d = [p[0] - r.x1, r.x2 - p[0], p[1] - r.y1, r.y2 - p[1]];
      const m = Math.min(...d);
      if (m === d[0]) return [r.x1, y];
      if (m === d[1]) return [r.x2, y];
      if (m === d[2]) return [x, r.y1];
      return [x, r.y2];
    }
    // Distance round a lane, measured sunwise (E -> S -> W -> N) from its SE corner.
    function perim(p, r) {
      const W = r.x2 - r.x1, H = r.y2 - r.y1, e = 0.5;
      if (Math.abs(p[1] - r.y1) < e) return p[0] - r.x1;            // South side, walking West
      if (Math.abs(p[0] - r.x2) < e) return W + (p[1] - r.y1);      // West side, walking North
      if (Math.abs(p[1] - r.y2) < e) return W + H + (r.x2 - p[0]);  // North side, walking East
      return 2 * W + H + (r.y2 - p[1]);                             // East side, walking South
    }
    // Squaring: along the lane from a to b, turning square at each corner passed.
    function squareRoute(a, b, r, dir) {
      const W = r.x2 - r.x1, H = r.y2 - r.y1, L = 2 * (W + H);
      const cs = [0, W, W + H, 2 * W + H];
      const cp = [[r.x1, r.y1], [r.x2, r.y1], [r.x2, r.y2], [r.x1, r.y2]];
      let sa = perim(a, r), sb = perim(b, r);
      if (dir === 'shortest') {
        const fwd = ((sb - sa) % L + L) % L;
        dir = fwd <= L / 2 ? 'sunwise' : 'against';
      }
      const out = [];
      if (dir === 'against') {
        if (sb > sa) sb -= L;
        for (let k = 3; k >= -4; k--) {
          const s = cs[(k + 8) % 4] + (k < 0 ? -L : 0);
          if (s < sa - 0.5 && s > sb + 0.5) out.push(cp[(k + 8) % 4]);
        }
      } else {
        if (sb < sa) sb += L;
        for (let k = 0; k < 8; k++) {
          const s = cs[k % 4] + (k >= 4 ? L : 0);
          if (s > sa + 0.5 && s < sb - 0.5) out.push(cp[k % 4]);
        }
      }
      return out;
    }
    // Plan a route from `start` through `targets` (resolved points).
    //   direct: step onto the lane if starting off the carpet, then straight to the target
    //           (stepping off the lane at the end if the target is off the carpet).
    //   square: onto the lane, round it (sunwise unless dir says otherwise), then off it if
    //           the target is off the carpet; a target on the carpet is squared to its lane point.
    //   free (default): straight through each point exactly as given.
    function plan(start, targets, path, lane, dir) {
      const pts = [start];
      if (!path || path === 'free') return pts.concat(targets);
      if (path !== 'direct' && path !== 'square') throw new Error('Unknown path: ' + path);
      const r = laneRect(lane);
      let cur = start;
      targets.forEach((q) => {
        if (path === 'direct') {
          if (!onCarpet(cur)) pts.push(project(cur, r));
          if (!onCarpet(q)) pts.push(project(q, r));
          pts.push(q);
        } else {
          const a = project(cur, r), b = project(q, r);
          pts.push(a, ...squareRoute(a, b, r, dir || 'sunwise'), b);
          if (!onCarpet(q)) pts.push(q);
        }
        cur = pts[pts.length - 1];
      });
      return pts;
    }
    const targetsOf = (a, ac) => [...(a.via || []), a.to].filter((x) => x != null)
      .map((x) => (x === 'home' && ac ? ac.home.slice() : pt(x)));

    function addFace(ac, t0, heading) {
      if (heading == null) return t0;
      ac.events.push({ type: 'face', t0, t1: t0 + 0.4, to: heading });
      ac.face = heading;
      return t0 + 0.4;
    }

    function run(a, t0) {
      if (Array.isArray(a)) return Math.max(t0, ...a.map((x) => run(x, t0)));
      if (a.delay) t0 += a.delay;
      if (a.seq) return a.seq.reduce((t, x) => run(x, t), t0);

      if (a.wait != null) return t0 + a.wait;

      if (a.move) {
        const ac = actor(a.move);
        beat.actors.add(ac.id);
        const P = new Path(plan(ac.pos.slice(), targetsOf(a, ac), a.path, a.lane, a.dir));
        let t = t0;
        if (P.L > 0.5) {
          t = t0 + P.L / (a.speed || speed);
          // backwards: true steps back along the path, still facing the way he came.
          const turn = (h) => (h == null ? h : a.backwards ? h + 180 : h);
          ac.events.push({
            type: 'move', t0, t1: t,
            at: (u) => { const s = u * P.L; const p = P.at(s); return { x: p[0], y: p[1], h: turn(P.dirAt(s)) }; },
            samples: P.pts,
          });
          ac.pos = P.pts[P.pts.length - 1].slice();
          ac.face = turn(P.dirAt(P.L)) ?? ac.face;
        }
        // Back in his seat with no facing given, he sits the way his seat faces.
        const f = a.face == null && a.to === 'home' ? ac.face0 : headingFrom(ac.pos, a.face);
        return addFace(ac, t, f);
      }

      if (a.face != null && a.who) {
        return Math.max(t0, ...who(a.who).map((id) => {
          const ac = actor(id);
          beat.actors.add(id);
          return addFace(ac, t0, headingFrom(ac.pos, a.face));
        }));
      }

      if (a.pose) {
        who(a.who).forEach((id) => {
          beat.actors.add(id);
          actor(id).events.push({ type: 'pose', t0, pose: a.pose, target: a.target ? pt(a.target) : null });
          if (a.pose === 'raise') actor(id).wandUse.push(t0 + 0.1);
        });
        return t0 + (a.dur || 0.6);
      }

      if (a.hold !== undefined) {
        who(a.who).forEach((id) => {
          beat.actors.add(id);
          actor(id).events.push({ type: 'hold', t0, item: a.hold });
          actor(id).holdNow = a.hold;
          if (a.hold === false) actor(id).wandUse.push(t0 + 0.1); // handing his wand to someone
        });
        return t0 + 0.3;
      }

      if (a.say) {
        const dur = a.dur || 2.2;
        beat.actors.add(a.from);
        globals.push({ type: 'say', t0, t1: t0 + dur, from: a.from, to: a.to || null, text: a.say });
        return t0 + dur;
      }

      if (a.knock) {
        const dur = a.knock * 0.5 + 0.5;
        if (a.by) beat.actors.add(a.by);
        // A Principal Officer takes up his gavel to knock and lays it down again afterwards.
        const kb = a.by && actors[a.by];
        if (kb && kb.gavel) {
          kb.events.push({ type: 'hold', t0, item: 'gavel' }, { type: 'hold', t0: t0 + dur, item: kb.holdNow });
        }
        globals.push({ type: 'knock', t0, t1: t0 + dur, at: pt(a.at), n: a.knock, by: a.by || null, door: a.at === 'doorway' });
        return t0 + dur;
      }

      if (a.tap) {
        const dur = a.tap * 0.5 + 0.6;
        const ac = actor(a.by);
        beat.actors.add(a.by);
        ac.events.push({ type: 'pose', t0, t1: t0 + dur, pose: 'reach', targetId: a.target, n: a.tap });
        globals.push({ type: 'knock', t0: t0 + 0.3, t1: t0 + dur, targetId: a.target, n: a.tap, soft: true });
        return t0 + dur;
      }

      if (a.door) {
        if (a.by) beat.actors.add(a.by);
        globals.push({ type: 'door', t0, t1: t0 + 0.8, open: a.door === 'open' });
        return t0 + 0.8;
      }

      // { furniture: 'stoolW', to: 'prayerStool', by: 'SD' }  moves a piece (its centre) to a point;
      // { furniture: 'sheet', show: true }  lays it out (or takes it up with show: false).
      // turn: 90 also turns it to that angle (degrees, clockwise from how lodge.js draws it).
      if (a.furniture) {
        const f = furn[a.furniture];
        if (!f) throw new Error('Unknown furniture: ' + a.furniture);
        if (a.by) who(a.by).forEach((id) => beat.actors.add(id));
        const dur = a.dur || (a.to ? 1.2 : 0.8);
        const ev = { t0, t1: t0 + dur, from: f.cur.slice() };
        if (a.to) { ev.to = pt(a.to).slice(); f.cur = ev.to.slice(); }
        if (a.show != null) { ev.show = !!a.show; f.vis = ev.show; }
        ev.rFrom = f.curRot; if (a.turn != null) f.curRot = a.turn; ev.rTo = f.curRot;
        f.events.push(ev);
        return t0 + dur;
      }

      // { lights: 'dim' } or { lights: 'on' }
      if (a.lights) {
        globals.push({ type: 'lights', t0, t1: t0 + 1.2, on: a.lights === 'on' });
        return t0 + 1.2;
      }

      // { sign: 'EA', who, dur, except }  gives a sign: F (fidelity), R (reverence), EA, FC, MM or G
      // (grand). With dur it is held that long; otherwise until { sign: null, who }. who: 'ALL' is
      // every officer in the Lodge (not the Tyler or a Candidate); ids not in this ceremony are skipped.
      if (a.sign !== undefined) {
        const ex = [].concat(a.except || []);
        const ids = (a.who === 'ALL'
          ? order.filter((id) => id !== 'TY' && actors[id].group !== 'candidate')
          : [].concat(a.who).filter((id) => actors[id])).filter((id) => !ex.includes(id));
        ids.forEach((id) => {
          beat.actors.add(id);
          actors[id].events.push({ type: 'sign', t0, t1: a.dur ? t0 + a.dur : null, sign: a.sign });
        });
        return t0 + (a.dur || 0.3);
      }

      if (a.focus) {
        const dur = a.dur || 2;
        who(a.focus).forEach((id) => beat.actors.add(id));
        globals.push({ type: 'focus', t0, t1: t0 + dur, ids: who(a.focus) });
        return t0 + dur;
      }

      // { escort: ['JD', 'C1'], to: 'SWnC', guideTo: 'SWnL', face: 'E', via, path, lane, wheel }
      // The Deacon and Candidate walk side by side (the Deacon on the Candidate's right) to the point
      // between their two places, then turn together into them, both facing the same way throughout
      // (never spinning about each other). `wheel` can be 'clockwise' or 'anticlockwise'; otherwise
      // they turn the shorter way.
      if (a.escort) {
        const [g, c] = a.escort;
        const cT = pt(a.to), gT = pt(a.guideTo);
        const ctr = [(cT[0] + gT[0]) / 2, (cT[1] + gT[1]) / 2];
        const gp = actor(g).pos, cp = actor(c).pos;
        let t = t0;
        const start = [(gp[0] + cp[0]) / 2, (gp[1] + cp[1]) / 2];
        const width = a.width || Math.max(dist(cT, gT), 40);
        if (dist(start, ctr) > 1) {
          // Plan the centre line (squaring or direct if asked), always finishing exactly at the centre.
          const route = plan(start, [...(a.via || []).map(pt), ctr], a.path, a.lane || 'pair', a.dir).slice(1);
          if (dist(route[route.length - 1], ctr) > 0.5) route.push(ctr);
          if (a.pivot === 'candidate') {
            // End the walk with the Candidate exactly on his place (the Deacon on his right).
            // The way they arrive: from the last point well back along the route.
            const prev = [start, ...route.slice(0, -1)].reverse().find((p) => dist(p, ctr) > 30) || start;
            // (Settle the arrival heading and end point together: each depends on the other.)
            let end = ctr;
            for (let k = 0; k < 4; k++) {
              const ha = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
              end = [cT[0] - Math.sin(ha) * width / 2, cT[1] + Math.cos(ha) * width / 2];
            }
            route[route.length - 1] = end;
          }
          t = procession({ procession: [[g, c]], route, width, speed: a.speed, turnRadius: a.turnRadius }, t);
        }
        // Then they turn together into their places: about the point between them, or (pivot:
        // 'candidate') the Candidate turns on the spot while the Deacon steps back round him.
        const fT = headingFrom(cT, a.face) ?? toDeg(Math.atan2(cT[0] - gT[0], gT[1] - cT[1]));
        return turnPair(g, c, gT, cT, a.pivot === 'candidate' ? actor(c).pos.slice() : ctr, fT, t, a.wheel);
      }

      // { pairTurn: ['JD', 'C1'], to, guideTo, about: 'guide' | 'candidate' | 'middle', face, wheel }
      // A Deacon and his Candidate turn on the spot together into their two places (no walking):
      // about the Deacon (the Candidate walks round him), the Candidate, or the point between them.
      if (a.pairTurn) {
        const [g, c] = a.pairTurn;
        const cQ = pt(a.to), gQ = pt(a.guideTo);
        const O = a.about === 'candidate' ? actor(c).pos.slice() : a.about === 'middle'
          ? [(actor(g).pos[0] + actor(c).pos[0]) / 2, (actor(g).pos[1] + actor(c).pos[1]) / 2] : actor(g).pos.slice();
        const f = headingFrom(cQ, a.face) ?? actor(c).face;
        actor(g).wandUse.push(t0 + 0.1);
        return turnPair(g, c, gQ, cQ, O, f, t0, a.wheel);
      }

      // { groupTurn: { C1: [x, y], JD: [x, y], ... }, about: [x, y], face, wheel }
      // A whole group wheels together about a point into new places, like a line wheeling, all
      // facing the same way throughout (turning from their common facing to `face`).
      if (a.groupTurn) {
        const O = pt(a.about);
        const list = Object.entries(a.groupTurn).map(([id, q]) => [actor(id), pt(q)]);
        list.forEach(([ac]) => beat.actors.add(ac.id));
        const norm = (x) => { while (x > Math.PI) x -= 2 * Math.PI; while (x < -Math.PI) x += 2 * Math.PI; return x; };
        const f0 = list[0][0].face, f1 = headingFrom(O, a.face) ?? f0;
        let df = f1 - f0; while (df > 180) df -= 360; while (df < -180) df += 360;
        if (a.wheel === 'clockwise' && df < 0) df += 360;
        if (a.wheel === 'anticlockwise' && df > 0) df -= 360;
        const plans = list.map(([ac, Q]) => {
          const P = ac.pos.slice();
          const a0 = Math.atan2(P[1] - O[1], P[0] - O[0]);
          // Everyone turns through the same angle as the facing does.
          const dd = toRad(df) + norm(Math.atan2(Q[1] - O[1], Q[0] - O[0]) - a0 - toRad(df));
          return { ac, P, Q, a0, dd, r0: dist(P, O), r1: dist(Q, O) };
        });
        const len = Math.max(...plans.map((p) => Math.abs(p.dd) * Math.max(p.r0, p.r1) + Math.abs(p.r1 - p.r0)));
        const t1 = t0 + Math.max(0.6, len / (speed * 0.6));
        plans.forEach((p) => {
          const at = (u) => {
            const w = smooth(u), ang = p.a0 + p.dd * w, r = p.r0 + (p.r1 - p.r0) * w;
            return { x: O[0] + Math.cos(ang) * r, y: O[1] + Math.sin(ang) * r, h: f0 + df * w };
          };
          const samples = [];
          for (let k = 0; k <= 24; k++) { const q = at(k / 24); samples.push([q.x, q.y]); }
          p.ac.events.push({ type: 'move', t0, t1, at, samples });
          p.ac.pos = p.Q.slice(); p.ac.face = f1;
          if (p.ac.carries) p.ac.wandUse.push(t0 + 0.1);
        });
        return t1;
      }

      if (a.procession) return procession(a, t0);

      throw new Error('Unknown action: ' + JSON.stringify(a));
    }

    // A line of units (single avatars or [guide, candidate] pairs) snaking along the leader's route.
    // Each unit walks through the positions of the units ahead of it, then the route, travelling
    // the same distance as the leader, so spacing is preserved and the line wheels naturally.
    // Turn a group about a centre point, each walker ending on his target (used to finish an escort).
    function wheelInto(list, O, t0, sense) {
      const plans = list.map(([id, Q]) => {
        const ac = actor(id);
        beat.actors.add(id);
        const P = ac.pos.slice();
        const a0 = Math.atan2(P[1] - O[1], P[0] - O[0]);
        let d = Math.atan2(Q[1] - O[1], Q[0] - O[0]) - a0;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        return { ac, P, Q, a0, d, r0: dist(P, O), r1: dist(Q, O) };
      });
      // Both walkers turn the same way; ignore rounding-level angles so nobody spins a full circle.
      const lead = plans.reduce((m, p) => (Math.abs(p.d) > Math.abs(m.d) ? p : m), plans[0]);
      const sgn = sense === 'clockwise' ? 1 : sense === 'anticlockwise' ? -1 : Math.sign(lead.d) || 1;
      plans.forEach((p) => {
        if (Math.abs(p.d) < 0.05) p.d = 0;
        else if (sgn > 0 && p.d < 0) p.d += 2 * Math.PI;
        else if (sgn < 0 && p.d > 0) p.d -= 2 * Math.PI;
      });
      const len = Math.max(...plans.map((p) => Math.abs(p.d) * Math.max(p.r0, p.r1) + Math.abs(p.r1 - p.r0)));
      if (len < 1) {
        plans.forEach((p) => (p.ac.pos = p.Q.slice()));
        return t0;
      }
      const t1 = t0 + Math.max(0.5, len / (speed * 0.6));
      plans.forEach((p) => {
        const at = (u) => {
          const w = smooth(u), ang = p.a0 + p.d * w, r = p.r0 + (p.r1 - p.r0) * w;
          return { x: O[0] + Math.cos(ang) * r, y: O[1] + Math.sin(ang) * r, h: toDeg(ang) + (p.d >= 0 ? 90 : -90) };
        };
        const samples = [];
        for (let k = 0; k <= 24; k++) { const q = at(k / 24); samples.push([q.x, q.y]); }
        p.ac.events.push({ type: 'move', t0, t1, at, samples });
        p.ac.pos = p.Q.slice();
        p.ac.face = at(1).h;
      });
      return t1;
    }

    // A Deacon and Candidate turn together about O (the Candidate himself, or the point between
    // them) into gQ and cQ, both turning to face `face` (degrees) as they go: they never face
    // different ways or spin about each other. `sense` fixes the way round.
    function turnPair(g, c, gQ, cQ, O, face, t0, sense) {
      const G = actor(g), Cn = actor(c);
      beat.actors.add(g); beat.actors.add(c);
      const norm = (x) => { while (x > Math.PI) x -= 2 * Math.PI; while (x < -Math.PI) x += 2 * Math.PI; return x; };
      // The way round is set by the walker furthest from O.
      const far = dist(G.pos, O) >= dist(Cn.pos, O) ? [G.pos, gQ] : [Cn.pos, cQ];
      let d = norm(Math.atan2(far[1][1] - O[1], far[1][0] - O[0]) - Math.atan2(far[0][1] - O[1], far[0][0] - O[0]));
      if (Math.abs(d) < 0.05) d = 0;
      else if (sense === 'clockwise' && d < 0) d += 2 * Math.PI;
      else if (sense === 'anticlockwise' && d > 0) d -= 2 * Math.PI;
      const turn = (from) => { let x = face - from; while (x > 180) x -= 360; while (x < -180) x += 360; return x; };
      const plans = [[G, gQ], [Cn, cQ]].map(([ac, Q]) => {
        const P = ac.pos.slice(), r0 = dist(P, O), r1 = dist(Q, O);
        const a0 = r0 < 2 ? Math.atan2(Q[1] - O[1], Q[0] - O[0]) : Math.atan2(P[1] - O[1], P[0] - O[0]);
        // A walker standing (nearly) on O just turns on the spot.
        const dd = r0 < 2 && r1 < 2 ? 0 : (r0 < 2 ? 0 : norm(Math.atan2(Q[1] - O[1], Q[0] - O[0]) - a0 - d) + d);
        // Both turn from the Candidate's facing, so they never face different ways as they go.
        return { ac, P, Q, r0, r1, a0, dd, f0: Cn.face, df: turn(Cn.face) };
      });
      const len = Math.max(...plans.map((p) => Math.abs(p.dd) * Math.max(p.r0, p.r1) + Math.abs(p.r1 - p.r0) + Math.abs(p.df) * 0.15));
      if (len < 1) { plans.forEach((p) => { p.ac.pos = p.Q.slice(); p.ac.face = face; }); return t0; }
      const t1 = t0 + Math.max(0.6, len / (speed * 0.6));
      plans.forEach((p) => {
        const at = (u) => {
          const w = smooth(u), h = p.f0 + p.df * w;
          if (p.r0 < 2 && p.r1 < 2) return { x: p.P[0] + (p.Q[0] - p.P[0]) * w, y: p.P[1] + (p.Q[1] - p.P[1]) * w, h };
          const ang = p.a0 + p.dd * w, r = p.r0 + (p.r1 - p.r0) * w;
          return { x: O[0] + Math.cos(ang) * r, y: O[1] + Math.sin(ang) * r, h };
        };
        const samples = [];
        for (let k = 0; k <= 24; k++) { const q = at(k / 24); samples.push([q.x, q.y]); }
        p.ac.events.push({ type: 'move', t0, t1, at, samples });
        p.ac.pos = p.Q.slice(); p.ac.face = face;
      });
      return t1;
    }

    // Before a pair sets off it turns to face the way it is going, the Deacon ending on the
    // Candidate's right. Normally the Candidate turns on the spot while his Deacon walks round him
    // (e.g. leaving a Warden, where they stood facing him); if that would take the Deacon into
    // someone, they turn about the point between them, or the Deacon turns on the spot instead.
    function preWheel(g, c, toward, t) {
      const gp = actor(g).pos, cp = actor(c).pos;
      const start = [(gp[0] + cp[0]) / 2, (gp[1] + cp[1]) / 2];
      if (!toward || dist(toward, start) < 5) return t;
      const h0 = Math.atan2(toward[1] - start[1], toward[0] - start[0]);
      const n = [-Math.sin(h0), Math.cos(h0)];
      const w = Math.max(dist(gp, cp), 20);
      const gNow = [gp[0] - cp[0], gp[1] - cp[1]];
      const off = Math.acos(clamp((gNow[0] * n[0] + gNow[1] * n[1]) / (Math.hypot(...gNow) || 1), -1, 1));
      const faceNow = Math.abs(((actor(c).face - toDeg(h0)) % 360 + 540) % 360 - 180);
      if (off <= 0.5 && faceNow < 30) return t;
      const mid = [(gp[0] + cp[0]) / 2, (gp[1] + cp[1]) / 2];
      const options = [
        { O: cp, gQ: [cp[0] + n[0] * w, cp[1] + n[1] * w], cQ: cp.slice() },
        { O: mid, gQ: [mid[0] + n[0] * w / 2, mid[1] + n[1] * w / 2], cQ: [mid[0] - n[0] * w / 2, mid[1] - n[1] * w / 2] },
        { O: gp, gQ: gp.slice(), cQ: [gp[0] - n[0] * w, gp[1] - n[1] * w] },
      ];
      // Clearance: the nearest any other officer comes to either walker's sweep (arc sampled).
      const others = order.filter((id) => id !== g && id !== c).map((id) => actors[id].pos);
      const sweep = (P, Q, O) => {
        const r0 = dist(P, O), r1 = dist(Q, O);
        if (r0 < 2 && r1 < 2) return [P];
        const a0 = Math.atan2(P[1] - O[1], P[0] - O[0]);
        let d = Math.atan2(Q[1] - O[1], Q[0] - O[0]) - a0;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        const pts = [];
        for (let k = 0; k <= 12; k++) { const u = k / 12, r = r0 + (r1 - r0) * u; pts.push([O[0] + Math.cos(a0 + d * u) * r, O[1] + Math.sin(a0 + d * u) * r]); }
        return pts;
      };
      options.forEach((o) => {
        const pts = sweep(gp, o.gQ, o.O).concat(sweep(cp, o.cQ, o.O));
        o.clear = Math.min(Infinity, ...others.map((q) => Math.min(...pts.map((p) => dist(p, q)))));
      });
      const pick = options.find((o) => o.clear >= 2 * (lodge.tokenRadius || 12) + 2)
        || options.reduce((m, o) => (o.clear > m.clear ? o : m));
      return turnPair(g, c, pick.gQ, pick.cQ, pick.O, toDeg(h0), t);
    }

    function procession(a, t0) {
      const units = a.procession.map((u) => [].concat(u));
      // The guide of a [guide, candidate] pair is escorting, so needs his wand.
      units.forEach((u) => { if (u.length === 2) actor(u[0]).wandUse.push(t0 + 0.2); });
      if (units[0].length === 2 && units.filter((u) => u.length > 1).length === 1) {
        // A lone pair first turns to face the way it sets off. (Lines of several pairs are drawn up
        // by the script already facing their way, and turning in a crowd would collide.)
        const c0 = avg(units[0].map((id) => actor(id).pos));
        const r0 = a.route ? a.route.map(pt)
          : plan(c0, targetsOf(a), a.path, a.lane ?? (units.some((u) => u.length === 2) ? 'pair' : 'outer'), a.dir).slice(1);
        // Aim for where the route really heads, not a short first step onto a lane.
        const first = r0.find((p) => dist(p, c0) > 60) || r0[r0.length - 1];
        let tw = t0;
        tw = preWheel(units[0][0], units[0][1], first, t0);
        t0 = tw;
      }
      const half = (a.width || lodge.pairWidth || 2 * pv.tile) / 2;
      const centres = units.map((u) => avg(u.map((id) => actor(id).pos)));
      const route = a.route ? a.route.map(pt)
        : plan(centres[0], targetsOf(a), a.path, a.lane ?? (units.some((u) => u.length === 2) ? 'pair' : 'outer'), a.dir).slice(1);
      // Corner radius: the offset of the outermost walker from the centre line, so the inner one pivots.
      const widest = Math.max(...units.map((u) => u.length));
      // (turnRadius widens it, so the inner walker keeps walking round the corner too.)
      const turnR = a.turnRadius || Math.max(12, (widest - 1) * half);
      const L0 = new Path(fillet([centres[0], ...route], turnR)).L;
      const v = a.speed || speed;

      // Where each member of each unit is when its unit has walked distance s.
      const members = units.map((u, i) => {
        const chain = [];
        for (let j = i; j >= 0; j--) chain.push(centres[j]);
        const P = new Path(fillet(chain.concat(route), turnR));
        return u.map((id, k) => {
          const ac = actor(id);
          beat.actors.add(id);
          const start = ac.pos.slice();
          // Side by side, the first on the right of the direction of travel: a [guide, candidate]
          // pair, or a [guide, candidate, guide] three abreast.
          const sign = ((u.length - 1) / 2 - k) * 2;
          const lastH = ac.face;
          const at = (s) => {
            const c = P.at(s);
            const h = P.dirAt(s, 2) ?? lastH;
            const r = toRad(h);
            let x = c[0] - Math.sin(r) * half * sign;
            let y = c[1] + Math.cos(r) * half * sign;
            const w = smooth(Math.min(1, s / 30));
            x = start[0] + (x - start[0]) * w;
            y = start[1] + (y - start[1]) * w;
            return { x, y, h };
          };
          return { ac, at };
        });
      });

      // Concertina: the leading unit walks steadily; each following unit keeps up but never
      // closes to within an officer's width of the unit ahead (e.g. while the inner Deacon
      // ahead wheels round a corner), so it pauses briefly and then carries on.
      const minD = 2 * (lodge.tokenRadius || 12) + 2;
      const DT = 1 / 30;
      const gapTo = (i, s, sAhead) => {
        let m = Infinity;
        members[i].forEach((p) => {
          const a1 = p.at(s);
          members[i - 1].forEach((q) => { const b1 = q.at(sAhead); m = Math.min(m, Math.hypot(a1.x - b1.x, a1.y - b1.y)); });
        });
        return m;
      };
      const cur = units.map(() => 0);
      const prog = units.map(() => [0]);
      const stalled = units.map(() => 0);
      for (let n = 0; n < 100000 && cur.some((x) => x < L0 - 1e-6); n++) {
        units.forEach((u, i) => {
          let s1 = Math.min(L0, cur[i] + v * DT);
          // Never wait on a unit that has already arrived, nor for more than a second and a half:
          // where the script places units close together, it means it.
          if (i > 0 && s1 > cur[i] && cur[i - 1] < L0 - 1e-6 && stalled[i] < 1.5) {
            const before = gapTo(i, cur[i], cur[i - 1]);
            const ok = (sx) => { const g = gapTo(i, sx, cur[i - 1]); return g >= minD || g >= before - 1e-6; };
            if (!ok(s1)) {
              let lo = cur[i], hi = s1;
              for (let it = 0; it < 8; it++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
              s1 = lo;
            }
          }
          stalled[i] = s1 - cur[i] < v * DT * 0.25 && s1 < L0 ? stalled[i] + DT : 0;
          cur[i] = s1;
          prog[i].push(s1);
        });
      }
      const N = prog[0].length - 1;
      const t1 = t0 + Math.max(N * DT, 0.01);

      members.forEach((ms, i) => {
        const sAt = (u) => {
          const f = clamp(u, 0, 1) * N, k = Math.floor(f);
          if (k >= N) return prog[i][N];
          return prog[i][k] + (prog[i][k + 1] - prog[i][k]) * (f - k);
        };
        ms.forEach(({ ac, at }) => {
          const samples = [];
          for (let q = 0; q <= 80; q++) { const p = at((q / 80) * L0); samples.push([p.x, p.y]); }
          const end = at(L0);
          ac.events.push({ type: 'move', t0, t1, at: (u) => at(sAt(u)), samples });
          ac.pos = [end.x, end.y];
          ac.face = end.h;
        });
      });
      return t1;
    }

    // Walk the script.
    let t = 0;
    const steps = [];
    const beats = [];
    ceremony.steps.forEach((s, si) => {
      const step = { index: si, title: s.title, t0: t, beats: [] };
      s.beats.forEach((b) => {
        beat = { index: beats.length, step: si, text: b.text, cue: b.cue || null, t0: t, actors: new Set() };
        const end = run(b.do || [], t);
        beat.t1 = Math.max(end, t + MIN_BEAT) + BEAT_GAP;
        [].concat(b.noWand || []).forEach((id) => actor(id).noCarry.push([beat.t0, beat.t1]));
        t = beat.t1;
        step.beats.push(beat);
        beats.push(beat);
      });
      step.t1 = t;
      steps.push(step);
    });

    order.forEach((id) => actors[id].events.sort((a, b) => a.t0 - b.t0));
    globals.sort((a, b) => a.t0 - b.t0);

    // A Deacon's wand is a real object: it rests at his seat while he sits there. Each time he leaves
    // his seat (a trip) he takes it with him if he will need it before he sits again (to escort a
    // Candidate, raise it, or hand it to someone), and otherwise leaves it at his seat.
    order.forEach((id) => {
      const ac = actors[id];
      if (!ac.carries) return;
      let start = null;
      const step = 0.1;
      for (let tt = 0; tt <= t + step; tt += step) {
        const s = actorAt(ac, tt, true);
        const away = Math.hypot(s.x - ac.home[0], s.y - ac.home[1]) > 6;
        if (away && start == null) start = tt;
        if ((!away || tt > t) && start != null) {
          // He stands (and takes up his wand) at the start of the beat in which he leaves, together
          // with anyone else leaving in it, even if he then waits a moment before moving off.
          const inBeat = beats.filter((x) => x.t0 <= start).pop();
          const last = ac.trips.length ? ac.trips[ac.trips.length - 1].b : -Infinity;
          const a0 = Math.max(last, Math.min(start - step, inBeat ? inBeat.t0 : start - step)), b0 = tt;
          ac.trips.push({ a: a0, b: b0, wand: !!ac.alwaysCarries || ac.wandUse.some((u) => u >= a0 && u <= b0) });
          start = null;
        }
      }
    });

    function actorAt(ac, time, bare) {
      const st = { x: ac.home[0], y: ac.home[1], face: ac.face0, pose: 'stand', hold: ac.hold0, moving: false, target: null, sign: null };
      // An officer with `carries` (a Deacon's wand) has it in hand on a trip from his seat on which he
      // needs it (see above), unless holding something else; an explicit hold of false means
      // empty-handed (he has handed it to someone). `bare` skips the wand (used to find the trips).
      for (const ev of ac.events) {
        if (ev.t0 > time) break;
        if (ev.type === 'move') {
          const u = clamp((time - ev.t0) / (ev.t1 - ev.t0 || 1), 0, 1);
          const p = ev.at(u);
          st.x = p.x; st.y = p.y;
          if (p.h != null) st.face = p.h;
          st.moving = u < 1;
        } else if (ev.type === 'face') {
          const u = clamp((time - ev.t0) / (ev.t1 - ev.t0), 0, 1);
          st.face = lerpAngle(st.face, ev.to, smooth(u));
        } else if (ev.type === 'pose') {
          if (ev.t1 && time > ev.t1) { st.pose = 'stand'; st.target = null; st.targetId = null; }
          else { st.pose = ev.pose; st.target = ev.target; st.targetId = ev.targetId || null; st.poseSince = time - ev.t0; st.taps = ev.n || 1; }
          if (ev.pose === 'stand') st.target = null;
        } else if (ev.type === 'sign') {
          st.sign = ev.t1 != null && time >= ev.t1 ? null : ev.sign;
        } else if (ev.type === 'hold') {
          st.hold = ev.item;
        }
      }
      if (ac.carries && !bare) {
        const away = Math.hypot(st.x - ac.home[0], st.y - ac.home[1]) > 6;
        // (On a trip he may still be by his seat: standing, about to move off.)
        const trip = ac.trips.find((p) => time >= p.a && time <= p.b);
        const withHim = !!(trip && trip.wand);
        // One thing per hand: the wand is carried in the right hand, so anything else he is given
        // goes in his left (holdL).
        if (withHim && st.hold == null) st.hold = ac.carries;
        else if (withHim && st.hold && st.hold !== ac.carries) { st.holdL = st.hold; st.hold = ac.carries; }
        st.wandAtSeat = !withHim; // drawn resting at his seat
      }
      return st;
    }

    function furnitureAt(f, time) {
      let x = f.c0[0], y = f.c0[1], o = f.hidden ? 0 : 1, rot = f.rot || 0;
      for (const ev of f.events) {
        if (ev.t0 > time) break;
        const u = smooth(clamp((time - ev.t0) / (ev.t1 - ev.t0), 0, 1));
        if (ev.to) { x = ev.from[0] + (ev.to[0] - ev.from[0]) * u; y = ev.from[1] + (ev.to[1] - ev.from[1]) * u; }
        if (ev.show != null) o = ev.show ? Math.max(o, u) : Math.min(o, 1 - u);
        rot = ev.rFrom + (ev.rTo - ev.rFrom) * u;
      }
      return { x: x - f.w / 2, y: y - f.h / 2, cx: x, cy: y, rot, opacity: o };
    }

    function stateAt(time) {
      const out = { t: time, actors: {}, door: 0, lights: 1, furniture: {}, fx: [] };
      order.forEach((id) => (out.actors[id] = actorAt(actors[id], time)));
      Object.values(furn).forEach((f) => (out.furniture[f.id] = furnitureAt(f, time)));
      for (const g of globals) {
        if (g.t0 > time) break;
        if (g.type === 'door') {
          const u = smooth(clamp((time - g.t0) / (g.t1 - g.t0), 0, 1));
          out.door = g.open ? u : 1 - u;
        } else if (g.type === 'lights') {
          const u = smooth(clamp((time - g.t0) / (g.t1 - g.t0), 0, 1));
          out.lights = g.on ? u : 1 - u;
        } else if (time <= g.t1) {
          out.fx.push(Object.assign({ age: time - g.t0 }, g));
        }
      }
      return out;
    }

    function beatAt(time) {
      let b = beats[0];
      for (const x of beats) { if (x.t0 <= time + 1e-6) b = x; else break; }
      return b;
    }

    order.forEach((id) => {
      const ac = actors[id];
      ac.events = ac.events.map((ev, i) => [ev, i]).sort((x, y) => x[0].t0 - y[0].t0 || x[1] - y[1]).map(([ev]) => ev);
    });

    // The Tyler, when he is the only one outside the door, stands guard facing W (away from the
    // door); as soon as anyone else is outside with him he turns back to face the door (E).
    if (actors.TY && lodge.room) {
      const TY = actors.TY, wall = lodge.room.x + lodge.room.w;
      const others = order.filter((id) => id !== 'TY');
      const alone = (time) => others.every((id) => actorAt(actors[id], time).x <= wall)
        && !actorAt(TY, time).moving;
      const turns = [];
      let was = false;
      for (let tt = 0; tt <= t + 0.05; tt += 0.1) {
        const now = alone(tt);
        if (now !== was) turns.push({ type: 'face', t0: tt, t1: tt + 0.5, to: now ? DIRS.W : DIRS.E });
        was = now;
      }
      if (turns.length) {
        TY.events = TY.events.concat(turns).map((ev, i) => [ev, i])
          .sort((x, y) => x[0].t0 - y[0].t0 || x[1] - y[1]).map(([ev]) => ev);
      }
    }

    return { title: ceremony.title, subtitle: ceremony.subtitle, places: ceremony.places || {}, chairs: ceremony.chairs || [], furniture, actors, order, steps, beats, duration: t, stateAt, beatAt };
  };
})();
