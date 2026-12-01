/* Third Degree: Ceremony of Raising, single and multiple candidates.
   Floorwork follows the rubric of Emulation working. The Opening in the Third Degree is not shown.
   ILLUSTRATIVE ONLY: needs checking by a DC or Preceptor. Cues describe movement only. */
window.Tessellate = window.Tessellate || {};
(function () {
  const R = Tessellate.ritual;
  const { mv, sq, dr, say, seq, beat, knock, salute, face, pose, esc } = R;
  Tessellate.ceremonies = Tessellate.ceremonies || [];

  // The sheet is laid East–West in the East half of the carpet: its head (W end) at x 364, its foot
  // (E end) at x 244, so the four steps due East from its foot finish at the front of the pedestal.
  const SHEET = { id: 'sheet', label: 'Sheet', kind: 'sheet', x: 244, y: 210, w: 120, h: 60, hidden: true };
  // The proper steps: across the sheet NE, then SE, then to its foot, then four steps due East.
  const STEPS = [[324, 284], [284, 196], [240, 240], [211, 240], [182, 240], [153, 240]];
  const PLACES = Object.assign({}, R.places, {
    // On the N side opposite the sheet, facing S: the Candidate, his right (W) and left (E).
    oppC: [304, 350], oppR: [348, 350], oppL: [260, 350],
    // The far (S) side of the sheet, facing N; its head (W end), facing E.
    sheetFar: [304, 176], sheetHead: [388, 240],
    // Standing at the foot of the sheet facing E, a Deacon (later a Warden) on either side; the Wardens
    // coming up behind the Deacons; the Deacons stepping a pace outwards; the Wardens at the head of the sheet.
    foot: [226, 240], footR: [226, 196], footL: [226, 284], behindR: [270, 196], behindL: [270, 284],
    outR: [226, 152], outL: [226, 328], headS: [388, 206], headN: [388, 274],
    // Where the Candidate is laid, and where the WM stands at the foot.
    laid: [304, 240], wmFoot: [186, 240],
  });

  // ---- The part of the Raising after the obligation, for the Candidate C1 (shared by both versions) ----
  const legend = [
    beat('The WM gives the exhortation', say('WM', 'Exhortation', 'C1', 4)),
    beat('The WM calls the Wardens: the SW leaves by the N side with the level, the JW by the W side with the plumb rule; the SW comes E up the Lodge and, when level, they advance abreast to behind the Deacons',
      seq(
        [seq({ hold: 'level', who: 'SW' }, mv('SW', [406, 300], 'E', { via: [[684, 296], [640, 300]] })),
          seq({ hold: 'plumb', who: 'JW' }, mv('JW', [406, 180], 'E', { via: [[406, 38], [406, 100]] }))],
        [mv('SW', 'behindL', 'E', { via: [[270, 300]] }), mv('JW', 'behindR', 'E', { via: [[270, 186]] })])),
    beat("The SW touches the JD's right shoulder and the JW the SD's left; the Deacons step a pace outwards",
      seq([{ tap: 1, by: 'SW', target: 'JD' }, { tap: 1, by: 'JW', target: 'SD' }],
        [mv('SD', 'outR', 'E'), mv('JD', 'outL', 'E')])),
    beat('The Wardens step up between the Deacons and the Candidate, the SW on his left and the JW on his right: a line of five, N to S, facing E',
      mv('SW', 'footL', 'E'), mv('JW', 'footR', 'E')),
    beat('The Deacons turn outwards and return to their seats',
      mv('SD', 'home', 'S', { via: [[160, 152], [160, 400]] }), mv('JD', 'home', 'E', { via: [[300, 340], [592, 340], [592, 144]] })),
    beat('The WM relates the history', say('WM', 'Relates the history', 'C1', 3)),
    beat("The JW touches the Candidate's right temple; he sinks briefly on his left knee and is helped upright",
      seq({ tap: 1, by: 'JW', target: 'C1' }, pose('C1', 'kneel'), { wait: 0.6 }, pose('C1', 'stand'))),
    beat("The SW touches his left temple; he sinks briefly on his right knee and is helped upright",
      seq({ tap: 1, by: 'SW', target: 'C1' }, pose('C1', 'kneel'), { wait: 0.6 }, pose('C1', 'stand'))),
    beat('The WM, seated, goes through the motion with the maul; the Wardens lower the Candidate backwards onto the sheet and stand at its head facing E, the JW on the S side',
      seq({ focus: 'WM', dur: 1.2 },
        [mv('C1', 'laid', 'E', { backwards: true, speed: 40 }), mv('JW', [300, 196], 'E', { backwards: true, speed: 40 }),
          mv('SW', [300, 284], 'E', { backwards: true, speed: 40 })],
        pose('C1', 'lie'), [mv('JW', 'headS', 'E'), mv('SW', 'headN', 'E')],
        say('WM', 'Addresses the Brethren', null, 3))),
    beat("The JW goes down the Candidate's right side to the level of his knees, tries the first grip, and returns to the head of the sheet",
      seq(mv('JW', [262, 196], 'N'), say('JW', 'Tries', 'C1', 1.4), mv('JW', 'headS', 'E'), say('JW', 'Reports', 'WM', 1.4))),
    beat("The SW goes down his left side to the level of his knees, tries the second grip, and returns to the head of the sheet",
      seq(mv('SW', [262, 284], 'S'), say('SW', 'Tries', 'C1', 1.4), mv('SW', 'headN', 'E'), say('SW', 'Reports', 'WM', 1.4))),
    beat("The WM leaves his chair by the S side and goes to the Candidate's feet",
      mv('WM', 'wmFoot', 'W', { via: ['wmOutS1', 'wmOutS2', 'wmOutS3', [176, 190]] })),
    beat("The WM, with the Wardens' help, raises him on the five points",
      seq([mv('JW', [300, 196], 'N'), mv('SW', [300, 284], 'S')], pose('C1', 'stand'),
        [mv('C1', [230, 240], 'W', { speed: 40 }), mv('JW', [230, 196], 'N', { speed: 40 }), mv('SW', [230, 284], 'S', { speed: 40 })],
        { focus: ['WM', 'C1'], dur: 1.6 }, say('WM', 'Speaks', 'C1', 2))),
    beat('The Wardens return direct to their seats (the JW sitting by the E side of his pedestal, the SW by the S side of his) and replace the level and plumb rule',
      seq(mv('JW', 'home', 'N', { via: [[300, 150], [318, 100], [318, 38]] }), { hold: 'gavel', who: 'JW' }),
      seq(mv('SW', 'home', 'E', { via: [[330, 300], [560, 300], [600, 180], [690, 196]] }), { hold: 'gavel', who: 'SW' })),
    beat('The WM turns him round so that he stands in the N facing S, then steps backwards beyond the line of the sheet; they face each other',
      seq(R.esc('WM', 'C1', [206, 292], [206, 248], 'S', { wheel: 'clockwise' }), face('WM', 'N'),
        mv('WM', [206, 188], 'N', { backwards: true }))),
    beat('The WM addresses him', say('WM', 'Addresses', 'C1', 4)),
    beat('The WM steps forward, takes his hands and moves round with him until they have changed places: the Candidate now stands in the S facing N, about three short paces from the centre line',
      seq(mv('WM', [206, 248], 'N'), R.esc('WM', 'C1', [206, 196], [206, 292], 'N', { wheel: 'anticlockwise' }), face('WM', 'S'))),
    beat('The WM entrusts him with the secrets of the degree', say('WM', 'Entrusts the secrets', 'C1', 5)),
    beat('The WM resumes his seat by the N side', mv('WM', 'home', 'W', { via: [[150, 300], [110, 320], [56, 300]] })),
  ];

  // ======================= Single candidate =======================
  const PER = [['SD', 'C1'], 'JD']; // the SD conducts; the JD follows close behind
  Tessellate.ceremonies.push(R.single({
    id: 'third-single', ceremony: 'third', candidates: 'single',
    title: 'Raising', subtitle: 'Single candidate · Third Degree',
    source: 'Emulation working',
    places: PLACES,
    furniture: [SHEET],
    officers: R.officers({ candidates: R.candidates(1, [R.SEATS_S[0]]) }),
    steps: [
      {
        title: 'Questions before Raising',
        beats: [
          beat('Brethren below the Third Degree retire (not shown); the WM and Wardens each knock once',
            seq(R.threeKnocks(), say('WM', 'Announces the questions', null, 2))),
          beat('The SD goes to the Candidate, who rises and stands beside him', seq(dr('SD', [462, 92], 'E'), mv('C1', [506, 92], 'W'))),
          beat("The SD leads him to the N of the SW's pedestal; both face E",
            esc('SD', 'C1', 'SWnC', 'SWnR', 'E', { via: [[520, 290]] })),
          beat('The Candidate salutes the WM; the WM puts the questions', seq(salute('C1'), say('WM', 'Questions', 'C1', 2), say('C1', 'Answers', 'WM', 4))),
          beat('The WM asks if any Brother has other questions', say('WM', 'Invites questions', null, 1.8)),
          beat("The SD conducts him direct to the N side of the WM's pedestal; both face S",
            esc('SD', 'C1', 'NWM', 'NWMg', 'S', { via: [[200, 330]] })),
          beat('The WM rises and entrusts him with the pass grip and pass word', say('WM', 'Entrusts the pass grip and word', 'C1', 3.5)),
          ...R.retire({ guide: 'SD', how: "The SD wheels him and conducts him direct to the N of the SW's pedestal; both face E" }),
        ],
      },
      {
        title: 'Opening in the Third Degree',
        beats: [
          beat('The WM opens the Lodge in the Third Degree (not shown)', { wait: 0.6 }),
          R.noWand(beat('The Deacons lay down and open the sheet',
            seq([dr('SD', [304, 190], 'N'), dr('JD', [304, 290], 'S')], { furniture: 'sheet', show: true, by: ['SD', 'JD'], dur: 1.4 },
              [dr('SD', 'home', 'S'), dr('JD', 'home', 'E')])), 'SD', 'JD'),
        ],
      },
      { title: 'Announcing the Candidate', beats: R.report({ tyKnocks: 3, jwKnocks: 0, pass: true }) },
      {
        title: 'Admission',
        beats: [
          ...R.admit({ right: 'SD', left: 'JD', tool: 'compasses', item: 'compasses', lights: true }),
          beat('The Candidate salutes the WM', salute('C1')),
        ],
      },
      { title: 'Prayer', beats: R.prayer({ right: 'SD', left: 'JD' }) },
      {
        title: 'First Perambulation',
        beats: [
          beat("The SD leads him up the N to the front of the WM's pedestal, the JD close behind; the IG replaces the stool",
            R.line(PER, [152, 240]), R.replaceStool('IG', 3)),
          beat('He salutes the WM in passing', salute('C1')),
          beat("The SD leads him via the SE corner to the E side of the JW's pedestal; the JD stands behind",
            seq(R.line(PER, [270, 150]), esc('SD', 'C1', 'JWc', 'JWg', 'W'), mv('JD', [266, 110], 'W'))),
          beat('He advances to the JW; the JW tests him', seq(salute('C1'), say('JW', 'Tests', 'C1', 3))),
          beat('The SD leads him on past the SW; he salutes the SW in passing', seq(R.line(PER, [572, 240]), salute('C1'))),
        ],
      },
      {
        title: 'Second Perambulation',
        beats: [
          beat("Round the NW and NE corners to the front of the WM's pedestal; he salutes in passing", seq(R.line(PER, [152, 240]), salute('C1'))),
          beat("Via the SE corner to the front of the JW's pedestal; he salutes in passing", seq(R.line(PER, [362, 150]), salute('C1'))),
          beat("Via the SW corner to the S of the SW's pedestal; the JD stands behind",
            seq(R.line(PER, 'SWapproach'), mv('JD', [676, 138], 'N'), esc('SD', 'C1', 'SWsC', 'SWsG', 'N'))),
          beat('He advances to the SW; the SW tests him', seq(salute('C1'), say('SW', 'Tests', 'C1', 3))),
          beat("The SD leads him to the N of the SW's pedestal and wheels to face the WM; the JD passes behind to his left",
            seq(esc('SD', 'C1', 'SWnC', 'SWnR', 'E', { via: [[566, 226]], wheel: 'clockwise' }),
              mv('JD', 'SWnL', 'E', { via: [[620, 150], [506, 170], [506, 338]] }))),
        ],
      },
      {
        title: 'Third Perambulation',
        beats: [
          beat('The WM and Wardens each knock once; the WM announces the Candidate will pass in view',
            seq(R.threeKnocks(), say('WM', 'Announces', null, 2)), mv('JD', [640, 300], 'W')),
          beat("Up the N side and round to the front of the WM's pedestal; he salutes in passing", seq(R.line(PER, [152, 240]), salute('C1'))),
          beat("On to the front of the JW's pedestal; he salutes in passing", seq(R.line(PER, [362, 150]), salute('C1'))),
          beat("Via the SW corner to the S of the SW's pedestal",
            seq(R.line(PER, 'SWapproach'), mv('JD', [676, 138], 'N'), esc('SD', 'C1', 'SWsC', 'SWsG', 'N'))),
          beat('He advances to the SW; the SW tests him with the pass grip and word', seq(salute('C1'), say('SW', 'Tests', 'C1', 3.4))),
          beat("To the N side of the SW's pedestal; the SD on his left and the JD on the SD's left; all face E",
            seq(esc('SD', 'C1', 'SWnC', 'SWnL', 'E', { via: [[566, 226]], wheel: 'anticlockwise' }),
              mv('JD', [592, 382], 'E', { via: [[620, 150], [496, 170], [496, 382]] }))),
          beat('The SW presents him to the WM', say('SW', 'Presents', 'WM', 2)),
        ],
      },
      {
        title: 'Advancing to the East',
        beats: [
          beat("The SW relays the command; the SD moves to the Candidate's right, the JD to his left",
            seq(say('WM', 'Directs', 'SW', 1.6), say('SW', 'Relays the command', 'SD', 1.6)),
            seq(mv('SD', 'SWnR', 'E', { via: [[540, 330], [540, 260]] }), mv('JD', [640, 300], 'W'))),
          beat('The SD leads him up the N side to a point opposite the sheet; the JD passes behind; all three face S',
            seq(R.line(PER, [304, 330]), mv('JD', 'oppL', 'S', { via: [[330, 392], [260, 392]] }), esc('SD', 'C1', 'oppC', 'oppR', 'S'))),
          beat('The SD goes round the W end of the sheet to its far side and faces the Candidate',
            mv('SD', 'sheetFar', 'N', { via: [[400, 300], [400, 176]] })),
          beat('The SD demonstrates the steps from the head of the sheet to the front of the pedestal',
            seq(mv('SD', 'sheetHead', 'E', { via: [[388, 176]] }), mv('SD', 'WMc', 'E', { via: STEPS, speed: 40 }))),
          beat('He returns by the S and W of the sheet and places the Candidate at its head',
            seq(mv('SD', 'oppR', 'S', { via: [[200, 180], [420, 180], [420, 330]] }),
              esc('SD', 'C1', 'sheetHead', [388, 196], 'E', { via: [[420, 300]] }), mv('SD', [370, 196], 'E'))),
          beat('The Candidate takes the steps, the SD keeping ahead of him on the S side; the JD comes to his left at the pedestal',
            mv('C1', 'WMc', 'E', { via: STEPS, speed: 40 }),
            mv('SD', 'WMr', 'E', { via: [[230, 190]], speed: 40 }),
            mv('JD', 'WMl', 'E', { delay: 6.5 })),
        ],
      },
      {
        title: 'Obligation',
        beats: [
          beat('The WM asks if he is willing; he kneels on both knees',
            seq(say('WM', 'Asks', 'C1', 1.6), say('C1', 'Answers', 'WM', 1), pose('C1', 'kneel'))),
          beat("The WM and Wardens knock; all stand; the Deacons cross their wands over the Candidate's head",
            R.threeKnocks(), pose(['JD', 'SD'], 'raise', 'WMc'), { delay: 1.6, say: 'Repeats the obligation', from: 'C1', to: 'WM', dur: 6 }),
          beat('Wands lowered; the WM explains the square and compasses', seq(pose(['JD', 'SD'], 'stand'), say('WM', 'Explains', 'C1', 2.4))),
          beat('The WM raises him', pose('C1', 'stand')),
          beat('The Deacons step backwards with him to the foot of the sheet; all face E',
            mv('C1', 'foot', 'E', { backwards: true, speed: 50 }), mv('SD', 'footR', 'E', { backwards: true, speed: 50 }),
            mv('JD', 'footL', 'E', { backwards: true, speed: 50 })),
        ],
      },
      { title: 'The Traditional History', beats: legend },
      {
        title: 'Retiring',
        beats: [
          beat('The SD goes to the Candidate', dr('SD', [160, 182], 'W')),
          ...R.retire({
            guide: 'SD', how: "The SD leads him direct (by the N side of the Lodge, avoiding the sheet) to the N of the SW's pedestal; both face E",
            via: [[150, 240], [150, 330], [520, 330]],
          }),
          R.noWand(beat('The lights are restored; the Deacons take up the sheet',
            { lights: 'on' },
            seq([dr('SD', [304, 190], 'N'), dr('JD', [304, 290], 'S')], { furniture: 'sheet', show: false, by: ['SD', 'JD'], dur: 1.4 },
              [dr('SD', 'home', 'S'), dr('JD', 'home', 'E')])), 'SD', 'JD'),
        ],
      },
      {
        title: 'Return',
        beats: [
          ...R.returnIn({ tyKnocks: 3, guide: 'SD' }),
          beat("The SD gives his hand to the SW and lines up on his left; the SW presents him",
            seq(mv('SD', 'SWnL', 'E', { via: [[540, 260], [540, 330]] }), say('SW', 'Presents', 'WM', 2))),
          beat('The SW invests him with the badge', seq(face('C1', 'W'), say('SW', 'Invests with the badge', 'C1', 2.6), face('C1', 'E'))),
          beat("The SD moves to his right; the WM adds his remarks", seq(mv('SD', 'SWnR', 'E', { via: [[540, 330], [540, 260]] }), say('WM', 'Remarks', 'C1', 2.4))),
          beat("The SD leads him direct (no squaring) to face the WM's pedestal, about a pace from it",
            esc('SD', 'C1', [150, 240], [150, 196], 'E')),
          beat('The WM delivers the traditional history', say('WM', 'Traditional history', 'C1', 6)),
          beat('The IPM hands the tracing board and pencil to the WM, who points out the emblems on it and then returns them',
            seq({ focus: 'IPM', dur: 1.2 }, say('WM', 'Explains', 'C1', 4), { focus: 'IPM', dur: 1 })),
          beat('The WM rises and shows him the signs; the SD prompts him', say('WM', 'Shows the signs', 'C1', 4)),
          beat("The IPM puts the working tools on the WM's pedestal; the WM explains them",
            seq({ focus: 'IPM', dur: 1.2 }, say('WM', 'Explains the working tools', 'C1', 4))),
          beat('The SD takes him to his seat and resumes his own',
            seq(esc('SD', 'C1', R.SEATS_S[0], [506, 92], 'N', { via: [[300, 200]] }), dr('SD', 'home', 'S'))),
        ],
      },
    ],
  }));

  // ======================= Multiple candidates =======================
  // Two Candidates: the SD and an AD each conduct one; the JD follows the line. Only the first
  // Candidate takes part in the traditional history; the second watches with his AD and then rejoins.
  const PAIRS = [['SD', 'C1'], ['AD1', 'C2']];
  const LINE = PAIRS.flat();
  const MPER = [...PAIRS, 'JD'];
  const CANDS = ['C1', 'C2'];
  const each = (fn) => CANDS.map(fn);

  Tessellate.ceremonies.push({
    id: 'third-multiple', ceremony: 'third', candidates: 'multiple',
    title: 'Raising', subtitle: 'Multiple candidates · Third Degree',
    source: 'Emulation working (adapted for two candidates)',
    places: Object.assign({}, PLACES, {
      SDwait: [494, 350], AD1wait: [540, 350], C1wait: [494, 400],
      westLineFoot: [466, 380], westLine: [466, 194], westLineMid: [444, 217],
      prayerS: [444, 148], prayerN: [444, 286],
      lineWM: [152, 194], lineJW: [408, 150], lineSWfront: [572, 260], lineSW: [572, 260], linePresent: [400, 330],
      lineOpp: [304, 330],
      // Where the second Candidate and his AD watch the traditional history.
      watchC: [500, 140], watchG: [546, 140],
    }),
    furniture: [SHEET],
    officers: R.officers({ candidates: R.candidates(2, [R.SEATS_S[1], R.SEATS_S[0]]) }),
    steps: [
      {
        title: 'Questions before Raising',
        beats: [
          beat('Brethren below the Third Degree retire (not shown); the WM and Wardens each knock once',
            seq(R.threeKnocks(), say('WM', 'Announces the questions', null, 2))),
          beat('The SD and an AD go to the Candidates, who rise and stand beside them',
            seq([dr('SD', [600, 92], 'W'), mv('AD1', [460, 92], 'E', { via: [[218, 92]] })], [mv('C1', [554, 92], 'E'), mv('C2', [506, 92], 'W')])),
          beat("They lead them to a point N and E of the SW's pedestal; all face E",
            seq(esc('SD', 'C1', 'qC', 'qR', 'E', { via: [[577, 180]] }), esc('AD1', 'C2', [514, 296], [514, 254], 'E', { via: [[483, 180]] }))),
          beat('The Candidates salute the WM; the WM puts the questions', seq({ focus: CANDS, dur: 1.6 }, say('WM', 'Questions', 'C1', 2), say('C1', 'Answer together', 'WM', 4))),
          beat("They are conducted along the N side to the N side of the WM's pedestal; all face S",
            seq(esc('AD1', 'C2', 'NWM', [98, 322], 'S', { via: [[200, 300]] }), esc('SD', 'C1', [48, 380], [98, 388], 'S', { via: [[200, 372]] }))),
          beat('The WM entrusts each with the pass grip and pass word', seq(...each((c) => say('WM', 'Entrusts', c, 1.8)))),
          beat("They are conducted along the N side towards the SW's pedestal; all face E and salute the WM",
            seq(esc('AD1', 'C2', [548, 320], [548, 276], 'E', { via: [[200, 300]] }), esc('SD', 'C1', [502, 320], [502, 276], 'E', { via: [[200, 300]] }),
              { focus: CANDS, dur: 1.6 })),
          beat('The SD and AD return to their seats', mv('SD', 'home', 'S', { via: [[460, 276], [460, 380], [150, 380]] }), dr('AD1', 'home', 'N', { delay: 0.4 })),
          beat('The IG opens the door; the Candidates leave the Lodge',
            seq(mv('IG', 'IGdoor', 'W'), { door: 'open', by: 'IG' },
              { procession: ['C2', 'C1'], route: [[620, 360], [690, 408], [794, 410]] }, { door: 'closed', by: 'IG' }, mv('IG', 'home', 'E'))),
        ],
      },
      {
        title: 'Opening in the Third Degree',
        beats: [
          beat('The WM opens the Lodge in the Third Degree (not shown)', { wait: 0.6 }),
          R.noWand(beat('The Deacons lay down and open the sheet',
            seq([dr('SD', [304, 190], 'N'), dr('JD', [304, 290], 'S')], { furniture: 'sheet', show: true, by: ['SD', 'JD'], dur: 1.4 },
              [dr('SD', 'home', 'S'), dr('JD', 'home', 'E')])), 'SD', 'JD'),
        ],
      },
      { title: 'Announcing the Candidates', beats: R.report({ tyKnocks: 3, jwKnocks: 0, pass: true }) },
      {
        title: 'Admission',
        beats: [
          beat("The IG takes the compasses and goes to the door; the SD and an AD wait inside it; all lights but the WM's are put out",
            { hold: 'compasses', who: 'IG' }, mv('IG', 'IGdoor', 'W'), mv('SD', 'SDwait', 'W', { via: [[150, 396], [470, 396]] }), dr('AD1', 'AD1wait', 'W', { via: [[540, 290]] }), { delay: 0.6, lights: 'dim' }),
          beat('The IG opens the door and applies the compasses to each Candidate',
            seq({ door: 'open', by: 'IG' }, mv('TY', 'TYaside', 'E'), mv('C1', 'threshold', 'E'), pose('IG', 'raise', 'threshold'), { wait: 0.8 }, pose('IG', 'stand'))),
          beat('The Deacons collect the Candidates…', { procession: CANDS, route: [[700, 400], 'C1wait'] }),
          beat('…and line them up in the West, facing E', seq({ procession: PAIRS, route: ['westLineFoot', 'westLine'] }, face(LINE, 'E'))),
          beat('The IG closes the door, lays down the compasses and resumes his seat',
            seq({ door: 'closed', by: 'IG' }, { hold: null, who: 'IG' }, mv('IG', 'home', 'E')), { delay: 0.6, ...mv('TY', 'home', 'E') }),
          beat('The Candidates salute the WM', { focus: CANDS, dur: 1.6 }),
        ],
      },
      {
        title: 'Prayer',
        beats: [
          beat('The Candidates kneel; the SD and JD go to either end of the line',
            pose(CANDS, 'kneel'), mv('SD', 'prayerS', 'N', { via: [[488, 148]] }), mv('JD', 'prayerN', 'S', { via: [[592, 144], [592, 330], [444, 330]] })),
          beat("All stand; the Deacons cross their wands over the Candidates' heads for the prayer",
            R.threeKnocks(), pose(['SD', 'JD'], 'raise', 'westLineMid'), { delay: 1.6, say: 'Prayer', from: 'WM', dur: 3.4 }),
          beat('The Candidates rise; the SD returns to the line and the JD falls in behind it',
            pose([...CANDS, 'SD', 'JD'], 'stand'), mv('SD', [488, 194], 'E', { via: [[488, 148]] }), mv('JD', [466, 290], 'E')),
        ],
      },
      {
        title: 'First Perambulation',
        beats: [
          beat("Up the N and round to the front of the WM's pedestal, the JD following; the Candidates salute in passing",
            seq(R.line(MPER, 'lineWM'), { focus: CANDS, dur: 1.6 })),
          beat('Via the SE corner to the JW; all face S; he tests each Candidate',
            seq(R.line(MPER, 'lineJW'), face(LINE, 'S'), ...each((c) => say('JW', 'Tests', c, 1.6)))),
          beat('On past the SW; the Candidates salute him in passing', seq(R.line(MPER, 'lineSWfront'), { focus: CANDS, dur: 1.6 })),
        ],
      },
      {
        title: 'Second Perambulation',
        beats: [
          beat("Round to the front of the WM's pedestal; they salute in passing", seq(R.line(MPER, 'lineWM'), { focus: CANDS, dur: 1.6 })),
          beat("To the front of the JW's pedestal; they salute in passing", seq(R.line(MPER, 'lineJW'), face(LINE, 'S'), { focus: CANDS, dur: 1.6 })),
          beat('To the SW; all face W; he tests each Candidate',
            seq(R.line(MPER, 'lineSW'), face(LINE, 'W'), ...each((c) => say('SW', 'Tests', c, 1.8)))),
          beat('The line wheels onto the N side, facing the WM', R.line(MPER, 'linePresent')),
        ],
      },
      {
        title: 'Third Perambulation',
        beats: [
          beat('The WM and Wardens each knock once; the WM announces the Candidates will pass in view',
            seq(R.threeKnocks(), say('WM', 'Announces', null, 2))),
          beat("Round to the front of the WM's pedestal; they salute in passing", seq(R.line(MPER, 'lineWM'), { focus: CANDS, dur: 1.6 })),
          beat("To the front of the JW's pedestal; they salute in passing", seq(R.line(MPER, 'lineJW'), face(LINE, 'S'), { focus: CANDS, dur: 1.6 })),
          beat('To the SW; all face W; he tests each with the pass grip and word',
            seq(R.line(MPER, 'lineSW'), face(LINE, 'W'), ...each((c) => say('SW', 'Tests', c, 1.8)))),
          beat('The line wheels onto the N side, facing E; the SW presents the Candidates',
            seq(R.line(MPER, 'linePresent'), say('SW', 'Presents', 'WM', 2))),
        ],
      },
      {
        title: 'Advancing to the East',
        beats: [
          beat('The SW relays the command; the line moves up the N side to opposite the sheet; the Candidates face S',
            seq(say('SW', 'Relays the command', 'SD', 1.6), R.line(MPER, 'lineOpp'), face(CANDS, 'S'))),
          beat('The SD goes round the W end of the sheet to its far side and demonstrates the steps',
            seq(mv('SD', 'sheetFar', 'N', { via: [[250, 320], [240, 396], [444, 396], [444, 176]] }),
              mv('SD', 'sheetHead', 'E', { via: [[388, 176]] }), mv('SD', 'WMc', 'E', { via: STEPS, speed: 40 }))),
          beat('The SD takes the first Candidate round to the head of the sheet; he takes the steps, the SD keeping ahead of him on the S side',
            seq(mv('SD', [260, 350], 'S', { via: [[200, 300]] }),
              esc('SD', 'C1', 'sheetHead', [388, 196], 'E', { via: [[220, 320], [200, 160], [440, 160], [440, 240]] }),
              [mv('C1', [108, 218], 'E', { via: STEPS.slice(0, 5), speed: 40 }), mv('SD', [112, 174], 'E', { via: [[230, 190]], speed: 32 })])),
          beat('The AD takes the second Candidate round to the head of the sheet; he takes the steps, the AD keeping beside him on the N side',
            seq(esc('AD1', 'C2', 'sheetHead', [388, 284], 'E', { via: [[220, 320], [200, 160], [440, 160], [440, 240]] }),
              [mv('C2', [108, 264], 'E', { via: STEPS.slice(0, 5), speed: 40 }),
                mv('AD1', [112, 308], 'E', { via: [[324, 330], [284, 330], [240, 308], [182, 308]], speed: 32 })],
              mv('JD', [160, 352], 'E', { via: [[420, 410], [200, 410]] }))),
        ],
      },
      {
        title: 'Obligation',
        beats: [
          beat('The WM asks if they are willing; they kneel on both knees',
            seq(say('WM', 'Asks', 'C1', 1.6), say('C1', 'Answer', 'WM', 1)),
            ...each((c, i) => seq({ wait: 3 }, pose(c, 'kneel')))),
          beat("The WM and Wardens knock; all stand; the SD and JD cross their wands over the Candidates' heads",
            R.threeKnocks(), pose(['SD', 'JD'], 'raise', [108, 241]), { delay: 1.6, say: 'Repeat the obligation', from: 'C1', to: 'WM', dur: 6 }),
          beat('Wands lowered; the WM explains, and raises each Candidate', pose(['SD', 'JD'], 'stand'),
            say('WM', 'Explains', 'C1', 2.4), ...each((c, i) => ({ delay: 2.6 + i * 0.5, ...pose(c, 'stand') }))),
          beat('The AD takes the second Candidate aside to the S side to watch',
            esc('AD1', 'C2', 'watchC', 'watchG', 'N', { via: [[200, 300], [480, 300], [480, 200]] })),
          beat("The JD comes to the first Candidate's left; the Deacons step backwards with him to the foot of the sheet; all face E",
            seq(mv('JD', [112, 262], 'E', { via: [[160, 300]] }),
              [mv('C1', 'foot', 'E', { backwards: true, speed: 50, via: [[108, 240]] }), mv('SD', 'footR', 'E', { backwards: true, speed: 50 }),
                mv('JD', 'footL', 'E', { backwards: true, speed: 50 })])),
        ],
      },
      { title: 'The Traditional History', beats: legend },
      {
        title: 'The Second Candidate',
        beats: [
          beat('The second Candidate is brought to stand beside the first; the WM entrusts him with the secrets',
            seq(esc('AD1', 'C2', [150, 196], [150, 150], 'N', { via: [[300, 120], [150, 120]] }), say('WM', 'Entrusts the secrets', 'C2', 3))),
        ],
      },
      {
        title: 'Retiring',
        beats: [
          beat("The AD leads the second Candidate by the N side, avoiding the sheet, to the N of the SW's pedestal",
            esc('AD1', 'C2', [548, 320], [548, 276], 'E', { via: [[120, 250], [140, 340], [500, 340]] })),
          beat("The SD goes to the first Candidate and leads him the same way; both Candidates salute the WM",
            seq(mv('SD', [250, 196], 'W', { via: [[150, 380], [150, 300], [240, 290]] }),
              esc('SD', 'C1', [502, 320], [502, 276], 'E', { via: [[200, 300], [460, 300]] }), { focus: CANDS, dur: 1.6 })),
          beat('The SD and AD return to their seats', mv('SD', 'home', 'S', { via: [[460, 276], [460, 380], [150, 380]] }), dr('AD1', 'home', 'N', { delay: 0.4 })),
          beat('The IG opens the door; the Candidates leave the Lodge',
            seq(mv('IG', 'IGdoor', 'W'), { door: 'open', by: 'IG' },
              { procession: ['C2', 'C1'], route: [[620, 360], [690, 408], [794, 410]] }, { door: 'closed', by: 'IG' }, mv('IG', 'home', 'E'))),
          R.noWand(beat('The lights are restored; the Deacons take up the sheet',
            { lights: 'on' },
            seq([dr('SD', [304, 190], 'N'), dr('JD', [304, 290], 'S')], { furniture: 'sheet', show: false, by: ['SD', 'JD'], dur: 1.4 },
              [dr('SD', 'home', 'S'), dr('JD', 'home', 'E')])), 'SD', 'JD'),
        ],
      },
      {
        title: 'Return',
        beats: [
          beat("The Tyler knocks; the IG rises in front of his chair and reports; at the WM's nod the JW, seated, knocks once",
            seq(knock(3, 'doorway', 'TY'), mv('IG', 'IGfront', 'E'), say('IG', 'Reports', 'JW'), knock(1, 'JW', 'JW'))),
          beat('The IG goes to the door, looks out, closes it and reports; the WM directs him to admit',
            seq(mv('IG', 'IGdoor', 'W'), { door: 'open', by: 'IG' }, say('TY', 'The Candidates on their return', 'IG'),
              { door: 'closed', by: 'IG' }, mv('IG', 'IGfront', 'E'), say('IG', 'Reports', 'WM'), say('WM', 'Admit them', 'IG', 1.4))),
          beat('The SD and an AD follow the IG to the door; the Candidates are admitted, each coming to stand beside his Deacon; all face E',
            seq([mv('IG', 'IGdoor', 'W'), mv('SD', 'SDwait', 'E', { via: [[150, 396], [470, 396]] }), dr('AD1', 'AD1wait', 'E', { via: [[540, 290]] })],
              { door: 'open', by: 'IG' }, { procession: CANDS, route: [[700, 400], 'C1wait'] }, face(CANDS, 'E'))),
          beat('The IG closes the door and sits; the Candidates salute the WM',
            seq({ door: 'closed', by: 'IG' }, mv('IG', 'home', 'E')), { focus: CANDS, dur: 1.6 }),
          beat('The SW presents them and invests each with the badge',
            seq(say('SW', 'Presents', 'WM', 2), ...each((c) => say('SW', 'Invests with the badge', c, 1.6)), say('WM', 'Remarks', 'C1', 2.4))),
          beat("The SD leads them direct (no squaring) to face the WM's pedestal, about a pace from it",
            seq(esc('SD', 'C1', [150, 218], [154, 174], 'E'), esc('AD1', 'C2', [150, 264], [154, 308], 'E'))),
          beat('The WM delivers the traditional history', say('WM', 'Traditional history', 'C1', 6)),
          beat('The IPM hands the tracing board and pencil to the WM, who points out the emblems on it and then returns them',
            seq({ focus: 'IPM', dur: 1.2 }, say('WM', 'Explains', 'C1', 4), { focus: 'IPM', dur: 1 })),
          beat('The WM rises and shows them the signs; the SD prompts them', say('WM', 'Shows the signs', 'C1', 4)),
          beat("The IPM puts the working tools on the WM's pedestal; the WM explains them",
            seq({ focus: 'IPM', dur: 1.2 }, say('WM', 'Explains the working tools', 'C1', 4))),
          beat('They take their seats; the SD resumes his',
            seq(esc('SD', 'C1', R.SEATS_S[0], [506, 92], 'N', { via: [[470, 200]] }), dr('SD', [470, 160], 'E'),
              esc('AD1', 'C2', R.SEATS_S[1], [554, 92], 'N', { via: [[560, 200]] }),
              [dr('SD', 'home', 'S'), dr('AD1', 'home', 'N')])),
        ],
      },
    ],
  });
})();
