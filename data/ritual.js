/* Shared building blocks for the Craft ceremonies (North Star working).
   ILLUSTRATIVE ONLY: the floorwork needs checking by a DC or Preceptor before anyone learns from it.
   Cues describe movement only; no ritual text is included. */
window.Tessellate = window.Tessellate || {};
(function () {
  const R = (Tessellate.ritual = {});

  // ---------- Shorthand for actions ----------
  R.mv = (id, to, face, o) => Object.assign({ move: id, to }, face ? { face } : {}, o || {});
  R.sq = (id, to, face, o) => R.mv(id, to, face, Object.assign({ path: 'square' }, o));
  R.dr = (id, to, face, o) => R.mv(id, to, face, Object.assign({ path: 'direct' }, o));
  R.say = (from, text, to, dur) => Object.assign({ say: text, from }, to ? { to } : {}, dur ? { dur } : {});
  R.seq = (...xs) => ({ seq: xs });
  R.beat = (text, ...acts) => ({ text, do: acts });
  // A beat in which the named Deacons are not escorting a Candidate, so do not carry their wands.
  R.noWand = (b, ...who) => Object.assign(b, { noWand: who });
  R.knock = (n, at, by) => ({ knock: n, at, by });
  // The guide escorts the Candidate side by side to their two places (Candidate, guide), facing `face`.
  R.esc = (guide, cand, to, guideTo, face, o) => Object.assign({ escort: [guide, cand], to, guideTo, face }, o || {});
  R.salute = (who) => ({ focus: who, dur: 1.6 });
  R.face = (who, dir) => ({ face: dir, who });
  R.pose = (who, pose, target) => Object.assign({ pose, who }, target ? { target } : {});
  // The three principal officers each give one knock.
  R.threeKnocks = () => R.seq(R.knock(1, 'WM', 'WM'), R.knock(1, 'SW', 'SW'), R.knock(1, 'JW', 'JW'));

  // ---------- The officers (seats match the lodge plan) ----------
  // Officers carry an item only while the ritual says they do (the IG takes up the poniard, square or
  // compasses to admit the Candidate); the Deacons and DC have their wands, the Principal Officers gavels.
  // As a rule the WM leaves his pedestal by the S side and sits by the N; the SW leaves by the N and
  // sits by the S; the JW leaves by the W and sits by the E.
  R.officers = (o) => [
    { id: 'WM', name: 'Worshipful Master', group: 'principal', home: [40, 240], face: 'W', hold: 'gavel' },
    { id: 'SW', name: 'Senior Warden', group: 'principal', home: [684, 240], face: 'E', hold: 'gavel' },
    { id: 'JW', name: 'Junior Warden', group: 'principal', home: [362, 38], face: 'N', hold: 'gavel' },
    { id: 'SD', name: 'Senior Deacon', group: 'deacon', home: [122, 442], face: 'S', carries: 'wand' },
    { id: 'JD', name: 'Junior Deacon', group: 'deacon', home: [684, 144], face: 'E', carries: 'wand' },
    { id: 'DC', name: 'Director of Ceremonies', group: 'assistant', home: [122, 38], face: 'N', hold: 'wand' },
    { id: 'AD1', name: 'Assistant Deacon (1)', group: 'assistant', home: [170, 38], face: 'N' },
    { id: 'AD2', name: 'Assistant Deacon (2)', group: 'assistant', home: [218, 38], face: 'N' },
    { id: 'IG', name: 'Inner Guard', group: 'officer', home: [684, 336], face: 'E', hold: o.igHold || null },
    // The IPM sits level with the JD and the Chaplain one seat further S, leaving the S side of the
    // WM's pedestal clear for him to leave by.
    { id: 'IPM', name: 'Immediate Past Master', group: 'officer', home: [40, 144], face: 'W' },
    { id: 'CH', name: 'Chaplain', group: 'officer', home: [40, 96], face: 'W' },
    { id: 'SEC', name: 'Secretary', group: 'officer', home: [386, 442], face: 'S' },
    { id: 'TR', name: 'Treasurer', group: 'officer', home: [338, 442], face: 'S' },
    { id: 'PM', name: 'Past Master', group: 'officer', home: [266, 38], face: 'N' },
    { id: 'Bro', name: 'Brother', group: 'officer', home: [458, 38], face: 'N' },
    { id: 'TY', name: 'Tyler', group: 'officer', home: [750, 364], face: 'E' },
  ].concat(o.candidates);

  // Candidates waiting outside the door, or seated in the lodge (spare chairs).
  const OUTSIDE = [[748, 410], [794, 410], [840, 410], [886, 410]];
  R.candidates = (n, homes) => Array.from({ length: n }, (_, i) => ({
    id: 'C' + (i + 1), name: n > 1 ? `Candidate ${i + 1}` : 'Candidate', group: 'candidate',
    home: (homes || OUTSIDE)[i], face: homes ? (homes[i][1] < 240 ? 'N' : 'S') : 'E',
  }));
  R.OUTSIDE = OUTSIDE;

  // ---------- Stations named in the ritual ----------
  R.places = {
    // Just inside the door: the Candidate, with a Deacon on his right (S) and left (N), facing E.
    inC: [650, 408], inR: [640, 364], inL: [650, 448], threshold: [716, 408],
    // The SW's kneeling stool brought onto the floor in the West for the prayer; drawn aside; its home.
    prayerStool: [580, 240], stoolAside: [500, 240], stoolHome: [637, 240], stoolPlacer: [600, 300],
    // Before the stool, facing E: the Candidate, a Deacon on his right (S) and left (N); kneeling at it.
    stoolC: [600, 240], stoolR: [600, 196], stoolL: [600, 284], kneelW: [574, 240],
    // E side of the JW's pedestal, facing W: the Candidate, and his Deacon on his right (N).
    JWc: [314, 66], JWg: [314, 110],
    // S of the SW's pedestal, facing N: the Candidate, and his Deacon on his right (E).
    SWsC: [660, 190], SWsG: [616, 190], SWapproach: [572, 190],
    // N of the SW's pedestal, on the floor, facing E: the Candidate, and on his left (N) and right (S).
    SWnC: [592, 296], SWnL: [592, 338], SWnR: [592, 254],
    // Before the WM's pedestal, facing E: the Candidate, and on his right (S) and left (N).
    // He kneels where he stands, at the stool.
    WMc: [108, 240], WMr: [112, 196], WMl: [112, 284],
    // N side of the WM's pedestal facing S: the Candidate stands at NWM, his Deacon on his right (W).
    NWMg: [98, 328],
    // NE corner facing S, SE corner facing N: the Candidate and his Deacon beside him.
    NEc: [132, 350], NEg: [176, 350], SEc: [132, 130], SEg: [178, 104],
    // One pace N and three paces E of the SW's pedestal, facing E: the Candidate and his Deacon (right).
    qC: [560, 296], qR: [560, 254],
    // Where the IG stands in front of his chair to report, and where he hands the WM a tool.
    IGfront: [640, 336], IGatWM: [104, 372],
    // The WM's way out round the S side of his pedestal.
    wmOutS1: [58, 200], wmOutS2: [62, 172], wmOutS3: [100, 158],
    // Beside the SW's pedestal, where tools are laid on it and picked up from it.
    atSWped: [668, 292],
  };

  // ---------- Recurring sequences ----------

  // The report at the door and the colloquy with the Tyler, down to "admit him in due form".
  // o: { tyKnocks, jwKnocks, pass (the Candidate gives a pass grip and word at the door) }
  R.report = (o) => [
    R.beat('The Tyler knocks on the door', R.knock(o.tyKnocks, 'doorway', 'TY')),
    R.beat('The IG rises in front of his chair and reports to the JW', R.seq(R.mv('IG', 'IGfront', 'E'), R.say('IG', 'Reports', 'JW'))),
    R.beat(o.jwKnocks ? 'The JW knocks, rises and reports to the WM' : 'The JW (giving no knocks) rises and reports to the WM',
      R.seq(...(o.jwKnocks ? [R.knock(o.jwKnocks, 'JW', 'JW')] : []), R.say('JW', 'Reports', 'WM'))),
    R.beat('The WM directs the JW, who directs the IG', R.seq(R.say('WM', 'Directs', 'JW', 1.6), R.say('JW', 'Directs', 'IG', 1.6))),
    R.beat('The IG goes to the door, opens it, and questions the Tyler from the threshold',
      R.seq(R.mv('IG', 'IGdoor', 'W'), { door: 'open', by: 'IG' }, R.say('IG', 'Questions', 'TY', 1.6), R.say('TY', 'Answers for the Candidate', 'IG'),
        ...(o.pass ? [R.say('C1', 'Gives the pass grip and word', 'IG', 2)] : []))),
    R.beat('The IG closes the door and reports to the WM from in front of his chair',
      R.seq({ door: 'closed', by: 'IG' }, R.mv('IG', 'IGfront', 'E'), R.say('IG', 'Reports', 'WM'), R.say('WM', 'Questions', 'IG', 1.6), R.say('IG', 'Vouches', 'WM', 1.4))),
    R.beat('The WM directs that the Candidate be admitted in due form', R.say('WM', 'Admit in due form', 'IG', 1.8)),
  ];

  // A single Candidate admitted and led to the kneeling stool in the West.
  // o: { right, left (also places the stool), tool (its name), item (its icon), lights,
  //      layTool (the IG lays it on the SW's pedestal afterwards) }
  R.admit = (o) => [
    R.noWand(R.beat(`The ${o.left} places the kneeling stool in position in the West`,
      R.seq(R.dr(o.left, 'stoolPlacer', 'W'), { furniture: 'stoolW', to: 'prayerStool', by: o.left })), o.left),
    R.beat(`The IG takes the ${o.tool} and goes to the door, followed by the ${o.right} and the ${o.left}`
      + (o.lights ? "; all lights but the WM's are put out" : ''),
      ...(o.item ? [{ hold: o.item, who: 'IG' }] : []),
      R.mv('IG', 'IGdoor', 'W'),
      R.mv(o.right, 'inR', 'W', o.right === 'JD' ? { via: [[640, 190], [612, 300]] } : { path: 'direct' }),
      R.mv(o.left, 'inL', 'W'),
      ...(o.lights ? [{ delay: 0.6, lights: 'dim' }] : [])),
    R.beat(`The IG opens the door and applies the ${o.tool} to the Candidate`,
      R.seq({ door: 'open', by: 'IG' }, R.mv('C1', 'threshold', 'E'), R.pose('IG', 'raise', 'threshold'), { wait: 0.8 }, R.pose('IG', 'stand'))),
    R.beat('The Candidate is admitted and stands between the Deacons', R.mv('C1', 'inC', 'E')),
    R.beat(`The ${o.right} takes the Candidate by the right hand and leads him to the kneeling stool, the ${o.left} on his left; all three face E`,
      R.esc(o.right, 'C1', 'stoolC', 'stoolR', 'E', { via: [[600, 330]] }),
      R.mv(o.left, 'stoolL', 'E', { via: [[650, 330]], delay: 1.2 })),
    o.layTool
      ? R.beat(`The IG closes the door, lays the ${o.tool} on the SW's pedestal and resumes his seat`,
        R.seq({ door: 'closed', by: 'IG' }, R.mv('IG', 'atSWped', 'W'), { hold: null, who: 'IG' }, R.mv('IG', 'home', 'E')))
      : R.beat('The IG closes the door and resumes his seat',
        R.seq({ door: 'closed', by: 'IG' }, ...(o.item ? [{ hold: null, who: 'IG' }] : []), R.mv('IG', 'home', 'E'))),
  ];

  // The prayer at the kneeling stool, for a single Candidate.
  // o: { right, left (draws the stool aside), assistKneel (who helps him kneel) }
  R.prayer = (o) => [
    R.beat('The Candidate kneels at the stool', R.pose('C1', 'kneel')),
    R.beat("The WM and Wardens each knock once; all stand; the Deacons cross their wands over the Candidate's head; the WM says the prayer",
      R.seq(R.threeKnocks(), [R.pose([o.right, o.left], 'raise', 'stoolC'), R.say('WM', 'Prayer', null, 3.4)], R.say('IPM', 'Responds', null, 1.2))),
    R.beat('The Candidate rises; the Deacons lower their wands', R.pose([o.right, o.left, 'C1'], 'stand')),
    R.beat(`The ${o.left} draws the kneeling stool aside, out of the way`,
      R.mv(o.left, [470, 262], 'E'), { furniture: 'stoolW', to: 'stoolAside', by: o.left }),
  ];

  // Back to the stool's home, then the officer's seat (run alongside the next movement).
  R.replaceStool = (who, delay, how) => R.seq({ wait: delay || 0 }, R.mv(who, [600, 246], 'W'),
    { furniture: 'stoolW', to: 'stoolHome', by: who }, R.mv(who, 'home', null, { path: how || 'direct' }));

  // The Candidate retires: to the N of the SW's pedestal, salutes, and is let out.
  // o: { guide, how (text for the first move), via (a route avoiding something on the floor) }
  R.retire = (o) => [
    R.beat(o.how || `The ${o.guide} leads the Candidate to the N of the SW's pedestal; both face E`,
      R.esc(o.guide, 'C1', 'SWnC', 'SWnL', 'E', o.via ? { via: o.via } : {})),
    R.beat('The Candidate salutes the WM before leaving the Lodge', R.salute('C1')),
    R.beat(`The ${o.guide} wheels him and takes him to the door; the IG goes ahead and opens it`,
      R.mv('IG', 'IGdoor', 'W'), R.esc(o.guide, 'C1', 'inC', 'inL', 'W', { via: [[600, 380]] })),
    R.beat('The Candidate leaves the Lodge; the IG closes the door',
      R.seq({ door: 'open', by: 'IG' }, R.mv('C1', 'threshold', 'E'), R.mv('C1', OUTSIDE[0], 'E'), { door: 'closed', by: 'IG' })),
    R.beat(`The ${o.guide} and the IG resume their seats`, R.dr(o.guide, 'home'), R.mv('IG', 'home', 'E')),
  ];

  // The Candidate returns, properly clothed. o: { tyKnocks, guide }
  R.returnIn = (o) => [
    R.beat('The Tyler knocks; the IG rises in front of his chair and reports to the JW',
      R.seq(R.knock(o.tyKnocks, 'doorway', 'TY'), R.mv('IG', 'IGfront', 'E'), R.say('IG', 'Reports', 'JW'))),
    R.beat("At the WM's nod the JW, seated, knocks once; the IG goes to the door and looks out",
      R.seq(R.knock(1, 'JW', 'JW'), R.mv('IG', 'IGdoor', 'W'), { door: 'open', by: 'IG' }, R.say('TY', 'The Candidate on his return', 'IG'))),
    R.beat('The IG closes the door and reports from in front of his chair; the WM directs him to admit',
      R.seq({ door: 'closed', by: 'IG' }, R.mv('IG', 'IGfront', 'E'), R.say('IG', 'Reports', 'WM'), R.say('WM', 'Admit him', 'IG', 1.4))),
    R.beat(`The ${o.guide} follows the IG to the door; the IG admits the Candidate, who comes to stand beside him`,
      R.seq([R.mv('IG', 'IGdoor', 'W'), R.dr(o.guide, 'inR', 'W')], { door: 'open', by: 'IG' }, R.mv('C1', 'inC', 'E', { via: ['threshold'] }))),
    R.beat(`The ${o.guide} leads him to the N of the SW's pedestal, both facing E; the IG closes the door and sits`,
      R.esc(o.guide, 'C1', 'SWnC', 'SWnR', 'E', { via: [[600, 360]] }),
      R.seq({ wait: 1.2 }, { door: 'closed', by: 'IG' }, R.mv('IG', 'home', 'E'))),
    R.beat('The Candidate salutes the WM', R.salute('C1')),
  ];

  // A single-candidate ceremony: the Assistant Deacons, Past Master and Brother are not needed
  // (their seats stay as empty chairs), and the Candidate is simply 'C'.
  const NOT_IN_SINGLE = ['AD1', 'AD2', 'PM', 'Bro'];
  R.single = (c) => {
    const rename = (v) => {
      if (v === 'C1') return 'C';
      if (Array.isArray(v)) return v.map(rename);
      if (v && typeof v === 'object') {
        const o = {};
        for (const k in v) o[k] = typeof v[k] === 'function' ? v[k] : rename(v[k]);
        return o;
      }
      return v;
    };
    const out = rename(c);
    out.chairs = (c.chairs || []).concat(c.officers.filter((o) => NOT_IN_SINGLE.includes(o.id)).map((o) => o.home));
    out.officers = out.officers.filter((o) => !NOT_IN_SINGLE.includes(o.id));
    return out;
  };

  // A line of [guide, candidate] pairs squaring the lodge to a point (the leader stops there).
  R.line = (pairs, to, o) => Object.assign({ procession: pairs, path: 'square', to }, o || {});

  // Candidates' seats after the ceremony (spare chairs).
  R.SEATS_N = [[170, 442], [218, 442], [506, 442], [554, 442]];
  R.SEATS_S = [[506, 38], [554, 38], [602, 38]];
})();
