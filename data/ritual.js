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
  // Formerly marked a beat in which the named Deacons left their wands behind. No longer needed: the
  // engine works out from the script whether a Deacon takes his wand when he leaves his seat.
  R.noWand = (b, ...who) => Object.assign(b, { noWand: who });
  R.knock = (n, at, by) => ({ knock: n, at, by });
  // The guide escorts the Candidate side by side to their two places (Candidate, guide), facing `face`.
  R.esc = (guide, cand, to, guideTo, face, o) => Object.assign({ escort: [guide, cand], to, guideTo, face }, o || {});
  // A salute: the given signs one after another (e.g. 'EA', 'FC'), each given and cut.
  R.salute = (who, ...signs) => signs.length
    ? [{ focus: who, dur: signs.length * 1.2 + 0.2 }, R.seq(...signs.map((s) => ({ sign: s, who, dur: 1.2 })))]
    : { focus: who, dur: 1.6 };
  // Hold a sign (until R.cut), give one for a while, or cut it.
  R.sign = (who, s, dur) => (s === undefined ? { wait: 0 } : Object.assign({ sign: s, who }, dur ? { dur } : {}));
  R.cut = (who) => ({ sign: null, who });
  R.face = (who, dir) => ({ face: dir, who });
  R.pose = (who, pose, target) => Object.assign({ pose, who }, target ? { target } : {});
  // The three principal officers each give one knock.
  R.threeKnocks = () => R.seq(R.knock(1, 'WM', 'WM'), R.knock(1, 'SW', 'SW'), R.knock(1, 'JW', 'JW'));

  // ---------- The officers (seats match the lodge plan) ----------
  // Officers carry an item only while the ritual says they do (the IG takes up the poniard, square or
  // compasses to admit the Candidate); the Deacons and DC have their wands. The Principal Officers
  // (gavel: true) take up their gavels only to knock with them.
  // As a rule the WM leaves his pedestal by the S side and sits by the N; the SW leaves by the N and
  // sits by the S; the JW leaves by the W and sits by the E.
  R.officers = (o) => [
    { id: 'WM', name: 'Worshipful Master', group: 'principal', home: [40, 240], face: 'W', gavel: true },
    { id: 'SW', name: 'Senior Warden', group: 'principal', home: [684, 240], face: 'E', gavel: true },
    { id: 'JW', name: 'Junior Warden', group: 'principal', home: [362, 38], face: 'N', gavel: true },
    { id: 'SD', name: 'Senior Deacon', group: 'deacon', home: [122, 442], face: 'S', carries: 'wand' },
    { id: 'JD', name: 'Junior Deacon', group: 'deacon', home: [684, 144], face: 'E', carries: 'wand' },
    // The DC always has his wand with him when he is up, and puts it down beside his chair when he sits.
    { id: 'DC', name: 'Director of Ceremonies', group: 'assistant', home: [122, 38], face: 'N', carries: 'wand', alwaysCarries: true },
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
    inC: [650, 408], inR: [640, 364], inL: [650, 448], threshold: [724, 408],
    // The SW's kneeling stool brought onto the floor in the West for the prayer (N of the SW's pedestal,
    // so the left-hand Deacon stands in the NW); drawn aside, turned lengthways, just N of the carpet;
    // its home. stoolPlacer is where the Deacon puts it down from, stoolTake where it is picked up again.
    prayerStool: [580, 303], stoolAside: [545, 399], stoolHome: [637, 240], stoolPlacer: [608, 303], stoolTake: [490, 399],
    // Before the stool, facing E: the Candidate, a Deacon on his right (S) and left (N); kneeling at it.
    stoolC: [600, 304], stoolR: [600, 260], stoolL: [600, 348], kneelW: [574, 304],
    // Before the JW, facing him (S) head on: the Deacon directly in front of the JW, just S of 'S',
    // and the Candidate on his left (E).
    JWc: [314, 110], JWg: [362, 110],
    // Before the SW, facing him (W) head on: the Deacon directly in front of the SW, and the
    // Candidate on his left (S).
    SWsC: [612, 190], SWsG: [612, 240], SWapproach: [572, 190],
    // N of the SW's pedestal, on the floor, facing E: the Candidate, and on his left (N) and right (S).
    SWnC: [592, 296], SWnL: [592, 338], SWnR: [592, 254],
    // Where the SW presents a single Candidate: standing between the SW and the IG, off the carpet,
    // facing E. His Deacon brings him there (presL, a step in front of him on his left), gives his
    // hand to the SW, then waits in the NW while he is presented. Afterwards the Deacon fetches him
    // back onto the carpet: the Candidate on the NW spot, the Deacon on his right (presBackR).
    presC: [684, 288], presL: [636, 306], presBackR: [592, 306],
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
    IGfront: [640, 336],
    // The WM's way out round the S side of his pedestal.
    wmOutS1: [58, 200], wmOutS2: [62, 172], wmOutS3: [100, 158],
    // Beside the SW's pedestal, where tools are laid on it and picked up from it.
    atSWped: [668, 292],
  };

  // ---------- Recurring sequences ----------

  // The report at the door and the colloquy with the Tyler, down to "admit him in due form".
  // o: { tyKnocks, jwKnocks, pass (the Candidate gives a pass grip and word at the door),
  //      sign (the sign of the degree the Lodge is in, held by the IG and JW as they report) }
  R.report = (o) => [
    R.beat('The Tyler knocks on the door', R.knock(o.tyKnocks, 'doorway', 'TY')),
    R.beat('The IG rises in front of his chair, stands to order and reports to the JW',
      R.seq(R.mv('IG', 'IGfront', 'E'), R.sign('IG', o.sign), R.say('IG', 'Reports', 'JW'))),
    R.beat(o.jwKnocks ? 'The JW knocks, rises, stands to order and reports to the WM' : 'The JW (giving no knocks) rises, stands to order and reports to the WM',
      R.seq(...(o.jwKnocks ? [R.knock(o.jwKnocks, 'JW', 'JW')] : []), R.sign('JW', o.sign), R.say('JW', 'Reports', 'WM'))),
    R.beat('The WM directs the JW, who cuts the sign, sits and directs the IG',
      R.seq(R.say('WM', 'Directs', 'JW', 1.6), R.cut('JW'), R.say('JW', 'Directs', 'IG', 1.6))),
    R.beat('The IG cuts the sign, goes to the door, opens it, and questions the Tyler from the threshold',
      R.seq(R.cut('IG'), R.mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, R.say('IG', 'Questions', 'TY', 1.6), R.say('TY', 'Answers for the Candidate', 'IG'),
        ...(o.pass ? [R.say('C1', 'Gives the pass grip and word', 'IG', 2)] : []))),
    R.beat('The IG closes the door and, standing to order in front of his chair, reports to the WM',
      R.seq({ door: 'closed', by: 'IG' }, R.mv('IG', 'IGfront', 'E'), R.sign('IG', o.sign), R.say('IG', 'Reports', 'WM'), R.say('WM', 'Questions', 'IG', 1.6), R.say('IG', 'Vouches', 'WM', 1.4))),
    R.beat('The WM directs that the Candidate be admitted in due form; the IG cuts the sign',
      R.seq(R.say('WM', 'Admit in due form', 'IG', 1.8), R.cut('IG'))),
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
      R.mv('IG', 'door', 'W'),
      R.mv(o.right, 'inR', 'W', o.right === 'JD' ? { via: [[640, 190], [612, 300]] } : { path: 'direct' }),
      R.mv(o.left, 'inL', 'W'),
      ...(o.lights ? [{ delay: 0.6, lights: 'dim' }] : [])),
    R.beat(`The IG opens the door and applies the ${o.tool} to the Candidate`,
      // The IG checks him from where he stands at the door, then steps aside to let him in.
      R.seq({ door: 'open', by: 'IG' }, R.mv('C1', 'threshold', 'E'), R.pose('IG', 'raise', 'threshold'), { wait: 0.8 }, R.pose('IG', 'stand'), R.mv('IG', 'IGaside', 'S'))),
    R.beat('The Candidate is admitted and stands between the Deacons', R.mv('C1', 'inC', 'E')),
    R.beat(`The ${o.right} takes the Candidate by the right hand and leads him to the kneeling stool, the ${o.left} on his left; all three face E`,
      // The left-hand Deacon sets off with them (once the right-hand Deacon has turned to the Candidate's right).
      R.esc(o.right, 'C1', 'stoolC', 'stoolR', 'E', { pivot: 'candidate' }), R.mv(o.left, 'stoolL', 'E', { delay: 1.5 })),
    o.layTool
      ? R.beat(`The IG closes the door, lays the ${o.tool} on the SW's pedestal and resumes his seat`,
        R.seq({ door: 'closed', by: 'IG' }, R.mv('IG', 'atSWped', 'W'), { hold: null, who: 'IG' }, R.mv('IG', 'home', 'E')))
      : R.beat('The IG closes the door and resumes his seat',
        R.seq({ door: 'closed', by: 'IG' }, ...(o.item ? [{ hold: null, who: 'IG' }] : []), R.mv('IG', 'home', 'E'))),
  ];

  // The prayer at the kneeling stool, for a single Candidate.
  // o: { right, left (draws the stool aside), candSign (the Candidate also gives the sign of
  //      reverence, as he does from the Second Degree on) }
  R.prayer = (o) => [
    R.beat('The Candidate kneels at the stool' + (o.candSign ? ' and gives the sign of reverence' : ''),
      R.pose('C1', 'kneel'), ...(o.candSign ? [R.sign('C1', 'R')] : [])),
    R.beat("The WM and Wardens each knock once; all stand with the sign of reverence; the Deacons cross their wands (in the left hand) over the Candidate's head; the WM says the prayer",
      R.seq(R.threeKnocks(), [R.sign('ALL', 'R'), R.pose([o.right, o.left], 'raise', 'stoolC'), R.say('WM', 'Prayer', null, 3.4)], R.say('IPM', 'Responds', null, 1.2),
        R.cut('ALL'), R.cut('C1'))),
    R.beat('The Candidate rises; the Deacons lower their wands', R.pose([o.right, o.left, 'C1'], 'stand')),
    R.beat(`The ${o.left} draws the kneeling stool aside, out of the way`,
      R.seq(R.mv(o.left, 'stoolTake', 'E'), { furniture: 'stoolW', to: 'stoolAside', turn: 90, by: o.left })),
  ];

  // After the SW has presented a single Candidate, his Deacon comes from the NW to stand in front
  // of him, takes him and leads him back onto the carpet to the NW spot, standing on his right;
  // both face E. (Between the SW and the IG there is only room to turn the pair about its middle.)
  R.fromPresentation = (deacon) => R.seq(R.mv(deacon, [640, 288], 'C1'),
    R.esc(deacon, 'C1', 'NW', 'presBackR', 'E', { width: 40 }));

  // The Deacon takes a Candidate to his seat, then stands directly in front of him, facing him, before
  // going to his own seat (the caller sends him there).
  R.seatHim = (deacon, cand, seat, guideTo, face, o) => R.seq(R.esc(deacon, cand, seat, guideTo, face, o),
    R.mv(deacon, [seat[0], seat[1] + (seat[1] > 240 ? -48 : 48)], cand), { wait: 0.6 });

  // Back to the stool's home, then the officer's seat (run alongside the next movement).
  R.replaceStool = (who, delay, how) => R.seq({ wait: delay || 0 }, R.mv(who, 'stoolTake', 'E'),
    { furniture: 'stoolW', to: 'stoolHome', turn: 0, by: who }, R.mv(who, 'home', null, { path: how || 'direct' }));

  // The Candidate retires: to the N of the SW's pedestal, salutes, and is let out.
  // o: { guide, how (text for the first move), via (a route avoiding something on the floor) }
  R.retire = (o) => [
    R.beat(o.how || `The ${o.guide} leads the Candidate to the N of the SW's pedestal, standing on his right; both face E`,
      R.esc(o.guide, 'C1', 'SWnC', 'SWnR', 'E', o.via ? { via: o.via } : {})),
    R.beat('The Candidate salutes the WM before leaving the Lodge', R.salute('C1', ...(o.salute || []))),
    R.beat(`The ${o.guide} wheels him and takes him to the door; the IG goes ahead and opens it`,
      R.seq(R.mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, R.mv('IG', 'IGaside', 'S')), R.esc(o.guide, 'C1', 'inC', 'inL', 'W', { via: [[600, 380]], delay: 2 })),
    R.beat('The Candidate leaves the Lodge; the IG closes the door',
      // He walks straight out through the doorway to the Tyler, then turns to face the door with him.
      R.seq(R.mv('C1', OUTSIDE[0], null, { via: ['threshold'] }), [{ door: 'closed', by: 'IG' }, R.face('C1', 'E')])),
    R.beat(`The ${o.guide} and the IG resume their seats`, R.dr(o.guide, 'home'), R.mv('IG', 'home', 'E')),
  ];

  // The Candidate returns, properly clothed. o: { tyKnocks, guide, sign (the IG's, as he reports),
  // salute (the signs the Candidate salutes the WM with), at / guideAt / atText (where they stand,
  // by default N of the SW's pedestal) }
  R.returnIn = (o) => [
    R.beat('The Tyler knocks; the IG rises in front of his chair, stands to order and reports to the JW',
      R.seq(R.knock(o.tyKnocks, 'doorway', 'TY'), R.mv('IG', 'IGfront', 'E'), R.sign('IG', o.sign), R.say('IG', 'Reports', 'JW'))),
    R.beat("At the WM's nod the JW, seated, knocks once; the IG cuts the sign, goes to the door and looks out",
      R.seq(R.knock(1, 'JW', 'JW'), R.cut('IG'), R.mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, R.say('TY', 'The Candidate on his return', 'IG'))),
    R.beat('The IG closes the door and reports, standing to order in front of his chair; the WM directs him to admit',
      R.seq({ door: 'closed', by: 'IG' }, R.mv('IG', 'IGfront', 'E'), R.sign('IG', o.sign), R.say('IG', 'Reports', 'WM'), R.say('WM', 'Admit him', 'IG', 1.4), R.cut('IG'))),
    R.beat(`The ${o.guide} follows the IG to the door; the IG admits the Candidate, who comes to stand beside him`,
      R.seq([R.mv('IG', 'door', 'W'), R.dr(o.guide, 'inR', 'W')], { door: 'open', by: 'IG' }, R.mv('IG', 'IGaside', 'S'), R.mv('C1', 'inC', 'E', { via: ['threshold'] }))),
    R.beat(`The ${o.guide} leads him to ${o.atText || "the N of the SW's pedestal"}, both facing E; the IG closes the door and sits`,
      R.esc(o.guide, 'C1', o.at || 'SWnC', o.guideAt || 'SWnR', 'E', { via: [[600, 360]] }),
      R.seq({ wait: 1.2 }, { door: 'closed', by: 'IG' }, R.mv('IG', 'home', 'E'))),
    R.beat('The Candidate salutes the WM', R.salute('C1', ...(o.salute || []))),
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
