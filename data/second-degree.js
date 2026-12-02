/* Second Degree: Ceremony of Passing, single and multiple candidates.
   Floorwork follows the rubric of Emulation working. The Opening in the Second Degree is not shown.
   ILLUSTRATIVE ONLY: needs checking by a DC or Preceptor. Cues describe movement only. */
window.Tessellate = window.Tessellate || {};
(function () {
  const R = Tessellate.ritual;
  const { mv, sq, dr, say, seq, beat, knock, salute, face, pose, esc } = R;
  Tessellate.ceremonies = Tessellate.ceremonies || [];

  // The tracing board, laid in the centre of the Lodge while the Candidate is outside.
  const BOARD = { id: 'board', label: 'Tracing board', kind: 'board', x: 327, y: 217, w: 70, h: 46, hidden: true };

  // The explanation of the tracing board on the Candidate's return. cands: [[id, x, y]], guides beside.
  const boardBeats = (o) => [
    beat("While the Candidates are outside, the tracing board is laid in the centre of the Lodge", { furniture: 'board', show: true }),
  ];
  const explanation = (o) => [
    beat("The WM leaves his pedestal by the left (S) side and goes to the E side of the tracing board; the JD hands him his wand",
      seq(mv('WM', [290, 240], 'W', { via: ['wmOutS1', 'wmOutS2', 'wmOutS3', [220, 180]] }), { hold: false, who: 'JD' }, { hold: 'wand', who: 'WM' })),
    beat('The Brethren (except the Wardens and IG) stand and gather round; the WM gives the explanation of the tracing board; at its close all give the sign of reverence',
      seq(say('WM', 'Explains the tracing board', null, 6), R.sign('ALL', 'R', 1.8)),
      seq({ wait: 6 }, R.sign(['C1', 'C2'], 'R', 1.8))),
    beat('The WM returns the wand to the JD and goes back to his seat by the N side; the JD returns to his seat',
      seq({ hold: null, who: 'WM' }, { hold: null, who: 'JD' }, mv('WM', 'home', 'W', { via: [[220, 300], [110, 320], [56, 300]] })),
      mv('JD', 'home', 'E', { via: [[500, 330], [592, 330]], delay: 0.6 })),
  ];

  // The winding stairs: a semicircle bulging North from the centre line to the front of the pedestal.
  const STAIRS = [[196, 240], [187, 262], [160, 274], [133, 262], [124, 240]];

  // ======================= Single candidate =======================
  Tessellate.ceremonies.push(R.single({
    id: 'second-single', ceremony: 'second', candidates: 'single',
    title: 'Passing', subtitle: 'Single candidate · Second Degree',
    source: 'Emulation working',
    furniture: [BOARD],
    places: R.places,
    officers: R.officers({ candidates: R.candidates(1, [R.SEATS_N[0]]) }),
    steps: [
      {
        title: 'Questions before Passing',
        beats: [
          beat('Brethren below the Second Degree retire (not shown); the WM and Wardens each knock once',
            seq(R.threeKnocks(), say('WM', 'Announces the questions', null, 2))),
          beat('The JD goes to the Candidate, who rises and stands beside him', seq(dr('JD', [214, 396], 'W'), mv('C1', [170, 396], 'W'))),
          beat("The JD leads him to the N of the SW's pedestal; both face E",
            esc('JD', 'C1', 'SWnC', 'SWnR', 'E', { via: [[300, 330], [520, 330]] })),
          beat('The Candidate salutes the WM; the WM puts the questions', seq(salute('C1'), say('WM', 'Questions', 'C1', 2), say('C1', 'Answers', 'WM', 4))),
          beat('The WM asks if any Brother has other questions', say('WM', 'Invites questions', null, 1.8)),
          beat("The JD conducts the Candidate direct to the N side of the WM's pedestal; both face S",
            esc('JD', 'C1', 'NWM', 'NWMg', 'S', { via: [[200, 330]] })),
          beat('The WM rises and entrusts him with the pass grip and pass word', say('WM', 'Entrusts the pass grip and word', 'C1', 3.5)),
          ...R.retire({ guide: 'JD', salute: ['EA'], how: "The JD wheels him and conducts him to the N of the SW's pedestal; both face E" }),
        ],
      },
      { title: 'Opening in the Second Degree', beats: [beat('The WM opens the Lodge in the Second Degree (not shown)', { wait: 0.6 })] },
      { title: 'Announcing the Candidate', beats: R.report({ tyKnocks: 3, jwKnocks: 0, pass: true, sign: 'FC' }) },
      {
        title: 'Admission',
        beats: [
          ...R.admit({ right: 'SD', left: 'JD', tool: 'square', item: 'square', layTool: true }),
          beat('The Candidate advances as a Mason, with a step and the EA sign', salute('C1', 'EA')),
        ],
      },
      { title: 'Prayer', beats: R.prayer({ right: 'SD', left: 'JD', candSign: true }) },
      {
        title: 'First Perambulation',
        beats: [
          R.noWand(beat("The SD leads the Candidate to the front of the WM's pedestal; the JD replaces the stool and sits",
            R.line([['SD', 'C1']], [152, 240]), R.replaceStool('JD', 1.5)), 'JD'),
          beat('The Candidate salutes the WM as a Mason in passing', salute('C1', 'EA')),
          beat("The SD leads him before the JW",
            esc('SD', 'C1', 'JWc', 'JWg', 'S', { path: 'square' })),
          beat('He advances to the JW as an EA; the JW tests him', seq(salute('C1', 'EA'), say('JW', 'Tests', 'C1', 3))),
          beat("The SD leads him to the front of the SW's pedestal; he salutes as a Mason in passing",
            seq(R.line([['SD', 'C1']], [572, 240]), salute('C1', 'EA'))),
          beat("The SD leads him to the N of the SW's pedestal and wheels; both face the WM",
            esc('SD', 'C1', 'SWnC', 'SWnR', 'E', { wheel: 'clockwise' })),
        ],
      },
      {
        title: 'Second Perambulation',
        beats: [
          beat('The WM and Wardens each knock once; the WM announces the Candidate will pass in view',
            seq(R.threeKnocks(), say('WM', 'Announces', null, 2))),
          beat("The SD leads him to the front of the WM's pedestal; he salutes in passing",
            seq(R.line([['SD', 'C1']], [152, 240]), salute('C1', 'EA'))),
          beat("The SD leads him to the front of the JW's pedestal; he salutes in passing",
            seq(R.line([['SD', 'C1']], [362, 150]), salute('C1', 'EA'))),
          beat("The SD leads him before the SW; both face him",
            esc('SD', 'C1', 'SWsC', 'SWsG', 'W', { path: 'square' })),
          beat('He advances to the SW as an EA; the SW tests him with the pass grip and word', seq(salute('C1', 'EA'), say('SW', 'Tests', 'C1', 3))),
          beat("The SD leads him to stand between the SW and the IG and gives his hand to the SW, then waits in the NW",
            seq(esc('SD', 'C1', 'presC', 'presL', 'E', { via: [[600, 303]], width: 40 }), mv('SD', 'NW', 'E'))),
          beat("The SW, holding up the Candidate's right hand, takes a step and the sign of fidelity and presents him to the WM",
            seq(R.sign('SW', 'F'), say('SW', 'Presents', 'WM', 2), say('WM', 'Replies', 'SW', 1.4), R.cut('SW'))),
        ],
      },
      {
        title: 'Advancing to the East',
        beats: [
          beat("The SW sits and relays the command; the SD leads the Candidate back onto the carpet to the NW, standing on his right",
            seq(R.fromPresentation('SD'), say('WM', 'Directs', 'SW', 1.6), say('SW', 'Relays the command', 'SD', 1.6))),
          beat('The SD leads him up the N side to near the NE corner and turns him to face S',
            seq(esc('SD', 'C1', [220, 350], [264, 350], 'S', { path: 'square' }), mv('SD', [196, 240], 'N', { via: [[250, 300]] }))),
          beat('The SD demonstrates the winding stairs: a semicircle to the front of the pedestal',
            seq(face('SD', 'S'), mv('SD', STAIRS[4], 'E', { via: STAIRS.slice(1, 4), speed: 40 }),
              mv('SD', STAIRS[0], 'N', { via: STAIRS.slice(1, 4).reverse(), speed: 60 }))),
          beat('He places the Candidate on the centre line and guides him up the stairs; the JD comes to his left',
            seq(mv('SD', [240, 330], 'C1'), esc('SD', 'C1', STAIRS[0], [196, 196], 'S'),
              esc('SD', 'C1', 'WMc', 'WMr', 'E', { via: STAIRS.slice(1, 4), speed: 40 })),
            dr('JD', 'WMl', 'E', { delay: 3 })),
        ],
      },
      {
        title: 'Obligation',
        beats: [
          beat('The WM asks if he will take the obligation; he kneels on his right knee',
            seq(say('WM', 'Asks', 'C1', 1.6), say('C1', 'Answers', 'WM', 1), pose('C1', 'kneel'))),
          beat('The SD takes the square from the IPM and passes it behind the Candidate to the JD',
            seq(mv('SD', [96, 168], 'IPM'), { hold: 'square', who: 'SD' }, mv('SD', 'WMr', 'E'), { hold: null, who: 'SD' }, { hold: 'square', who: 'JD' })),
          beat("The WM and Wardens knock; all stand with a step and (except the JD, who holds the square) the sign of fidelity; the Deacons cross their wands (in the left hand) over the Candidate's head",
            R.threeKnocks(), pose(['JD', 'SD'], 'raise', 'WMc'), { delay: 1.4, sign: 'F', who: 'ALL', except: 'JD' }, { delay: 1.6, say: 'Repeats the obligation', from: 'C1', to: 'WM', dur: 5 }),
          beat('All cut the sign; wands lowered; the square is passed back to the SD, who replaces it',
            seq(R.cut('ALL'), pose(['JD', 'SD'], 'stand'), { hold: null, who: 'JD' }, mv('SD', [96, 168], 'IPM'), mv('SD', 'WMr', 'E'))),
          beat('The WM raises the Candidate', pose('C1', 'stand')),
          beat("The JD returns to his seat; the SD conducts the Candidate to the N side of the WM's pedestal, both facing S",
            seq(mv('JD', 'home', 'E', { via: [[180, 330], [592, 330], [592, 144]] }), esc('SD', 'C1', 'NWM', 'NWMg', 'S', { via: [[160, 300]] }))),
          beat('He gives the EA sign; the WM rises and entrusts him with the secrets of the degree, showing him the sign of fidelity and the FC sign, which he copies',
            seq(salute('C1', 'EA'), [say('WM', 'Entrusts the secrets', 'C1', 4), seq({ wait: 0.6 }, R.sign(['WM', 'C1'], 'F', 1.6), R.sign(['WM', 'C1'], 'FC', 1.6))])),
        ],
      },
      {
        title: 'Presentation to the Wardens',
        beats: [
          beat("The SD leads him before the JW",
            esc('SD', 'C1', 'JWc', 'JWg', 'S', { path: 'square' })),
          beat('The SD, with a step and the FC sign, presents him; he gives the FC sign; the JW tests him',
            seq(R.sign('SD', 'FC'), say('SD', 'Presents', 'JW', 1.6), R.cut('SD'), salute('C1', 'FC'), say('JW', 'Tests', 'C1', 3))),
          beat("The SD leads him before the SW",
            esc('SD', 'C1', 'SWsC', 'SWsG', 'W', { path: 'square' })),
          beat('The SD, with a step and the FC sign, presents him; he gives the EA sign, then the sign of fidelity and the FC sign; the SW tests him',
            seq(R.sign('SD', 'FC'), say('SD', 'Presents', 'SW', 1.6), R.cut('SD'), salute('C1', 'EA', 'F', 'FC'), say('SW', 'Tests', 'C1', 3.4))),
          beat("The SD takes him to stand between the SW and the IG and gives his hand to the SW, then waits in the NW; both face E",
            seq(esc('SD', 'C1', 'presC', 'presL', 'E', { via: [[600, 303]], width: 40 }), mv('SD', 'NW', 'E'))),
          beat("The SW raises the Candidate's right hand, takes a step and the sign of fidelity and presents him to the WM",
            seq(R.sign('SW', 'F'), say('SW', 'Presents', 'WM', 1.8), say('WM', 'Delegates the investiture', 'SW', 1.4), R.cut('SW'))),
          beat('The SW invests him with the badge, the SW and the Candidate facing each other, the SD assisting',
            seq([face('C1', 'SW'), face('SW', 'C1')], say('SW', 'Invests with the badge', 'C1', 2.6), [face('C1', 'E'), face('SW', 'E')])),
          beat("The SD leads him back onto the carpet to the NW, standing on his right, both facing E; the WM adds his remarks",
            seq(R.fromPresentation('SD'), say('WM', 'Remarks', 'C1', 2.4))),
        ],
      },
      {
        title: 'South-East Corner',
        beats: [
          beat('The SD leads him to the SE part of the Lodge, squaring the NE and SE corners; both face N',
            esc('SD', 'C1', 'SEc', 'SEg', 'N', { path: 'square', via: [[154, 230]], pivot: 'candidate' })),
          beat('The SD instructs him to stand with his feet in the form of a square; the WM addresses him',
            seq({ focus: 'C1', dur: 1.2 }, say('WM', 'Addresses', 'C1', 3))),
        ],
      },
      {
        title: 'Working Tools',
        beats: [
          beat("The IPM puts the working tools on the WM's pedestal; the SD places the Candidate in front of the WM",
            { focus: 'IPM', dur: 1.2 }, esc('SD', 'C1', 'WMc', 'WMr', 'E')),
          beat('The WM explains the working tools', say('WM', 'Explains the working tools', 'C1', 4)),
        ],
      },
      { title: 'Retiring', beats: [...R.retire({ guide: 'SD', salute: ['EA', 'FC'] }), ...boardBeats()] },
      {
        title: 'Return and Tracing Board',
        beats: [
          ...R.returnIn({ tyKnocks: 3, guide: 'SD', sign: 'FC', salute: ['EA', 'FC'] }),
          beat('The SD leads him direct to the W side of the tracing board, facing it; the JD comes to his left; all three face E',
            esc('SD', 'C1', [420, 240], [420, 196], 'E'), mv('JD', [420, 284], 'E', { via: [[592, 144], [592, 330], [500, 330]], delay: 1 })),
          ...explanation(),
          beat('The SD leads the Candidate direct to a seat and returns to his own',
            seq(R.seatHim('SD', 'C1', R.SEATS_S[0], [506, 92], 'N', { via: [[470, 200]] }), dr('SD', 'home', 'S'))),
        ],
      },
    ],
  }));

  // ======================= Multiple candidates =======================
  // Two Candidates: the SD and an AD each conduct one; the JD assists.
  const PAIRS = [['SD', 'C1'], ['AD1', 'C2']];
  const LINE = PAIRS.flat();
  const CANDS = ['C1', 'C2'];
  const each = (fn) => CANDS.map(fn);

  Tessellate.ceremonies.push({
    id: 'second-multiple', ceremony: 'second', candidates: 'multiple',
    title: 'Passing', subtitle: 'Multiple candidates · Second Degree',
    source: 'Emulation working (adapted for two candidates)',
    furniture: [BOARD],
    places: Object.assign({}, R.places, {
      // Where the Deacons wait inside the door, and where the Candidates are brought beside them.
      SDwait: [494, 350], AD1wait: [540, 350], C1wait: [494, 400],
      // The line in the West, facing E, and the Deacons at its ends for the prayer.
      westLineFoot: [466, 380], westLine: [466, 194], westLineMid: [444, 217],
      prayerS: [444, 148], prayerN: [444, 286],
      // Where the head of the line stops: before the WM, JW and SW; presented (N side); SE.
      lineWM: [152, 194], lineJW: [408, 150], lineSWfront: [572, 220], lineSW: [572, 240],
      linePresent: [400, 330], lineNE: [260, 330], lineSE: [152, 176],
    }),
    officers: R.officers({ candidates: R.candidates(2, [R.SEATS_N[0], R.SEATS_N[1]]) }),
    steps: [
      {
        title: 'Questions before Passing',
        beats: [
          beat('Brethren below the Second Degree retire (not shown); the WM and Wardens each knock once',
            seq(R.threeKnocks(), say('WM', 'Announces the questions', null, 2))),
          beat('The JD and an AD go to the Candidates, who rise and stand beside them',
            seq([dr('JD', [126, 398], 'E'), dr('AD1', [262, 398], 'W')], [mv('C1', [170, 398], 'W'), mv('C2', [218, 398], 'E')])),
          beat("They lead them to a point N and E of the SW's pedestal; all face E",
            seq(esc('JD', 'C1', 'qC', 'qR', 'E', { via: [[148, 340], [300, 330]] }), esc('AD1', 'C2', [514, 296], [514, 254], 'E', { via: [[240, 340], [300, 330]] }))),
          beat('The Candidates salute the WM; the WM puts the questions', seq({ focus: CANDS, dur: 1.6 }, say('WM', 'Questions', 'C1', 2), say('C1', 'Answer together', 'WM', 4))),
          beat("They are conducted along the N side to the N side of the WM's pedestal; all face S",
            seq(esc('AD1', 'C2', 'NWM', [98, 322], 'S', { via: [[200, 300]] }), esc('JD', 'C1', [48, 380], [98, 388], 'S', { via: [[200, 372]] }))),
          beat('The WM entrusts each with the pass grip and pass word', seq(...each((c) => say('WM', 'Entrusts', c, 1.8)))),
          beat("They are conducted along the N side towards the SW's pedestal; all face E and salute the WM as Masons",
            // C2 goes furthest West so that C1 is the first back through the door later.
            seq(esc('AD1', 'C2', [548, 320], [548, 276], 'E', { via: [[200, 300]] }), esc('JD', 'C1', [502, 320], [502, 276], 'E', { via: [[200, 300]] }),
              salute(CANDS, 'EA'))),
          beat('The JD and AD return to their seats', dr('JD', 'home', 'E'), dr('AD1', 'home', 'N', { delay: 0.6 })),
          beat('The IG opens the door; the Candidates leave the Lodge',
            seq(mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, mv('IG', 'IGaside', 'S'),
              { procession: ['C2', 'C1'], route: [[620, 360], [690, 408], [794, 410]] }, { door: 'closed', by: 'IG' }, mv('IG', 'home', 'E'))),
        ],
      },
      { title: 'Opening in the Second Degree', beats: [beat('The WM opens the Lodge in the Second Degree (not shown)', { wait: 0.6 })] },
      { title: 'Announcing the Candidates', beats: R.report({ tyKnocks: 3, jwKnocks: 0, pass: true, sign: 'FC' }) },
      {
        title: 'Admission',
        beats: [
          beat('The IG takes the square and goes to the door; the SD and an AD wait inside it',
            { hold: 'square', who: 'IG' }, mv('IG', 'door', 'W'), mv('SD', 'SDwait', 'W', { via: [[150, 396], [470, 396]] }), dr('AD1', 'AD1wait', 'W', { via: [[540, 290]] })),
          beat('The IG opens the door and applies the square to each Candidate',
            seq({ door: 'open', by: 'IG' }, mv('TY', 'TYaside', 'E'), mv('C1', 'threshold', 'E'), pose('IG', 'raise', 'threshold'), { wait: 0.8 }, pose('IG', 'stand'), mv('IG', 'IGaside', 'S'))),
          beat('The Deacons collect the Candidates…', { procession: CANDS, route: [[700, 400], 'C1wait'] }),
          beat('…and line them up in the West, facing E', seq({ procession: PAIRS, route: ['westLineFoot', 'westLine'] }, face(LINE, 'E'))),
          beat("The IG closes the door and puts the square on the SW's pedestal",
            seq({ door: 'closed', by: 'IG' }, mv('IG', [668, 292], 'W'), { hold: null, who: 'IG' }, mv('IG', 'home', 'E')),
            { delay: 0.6, ...mv('TY', 'home', 'E') }),
          beat('The Candidates advance as Masons, with a step and the EA sign', salute(CANDS, 'EA')),
        ],
      },
      {
        title: 'Prayer',
        beats: [
          beat('The Candidates kneel and give the sign of reverence; the SD and JD go to either end of the line',
            pose(CANDS, 'kneel'), R.sign(CANDS, 'R'), mv('SD', 'prayerS', 'N', { via: [[488, 148]] }), mv('JD', 'prayerN', 'S', { via: [[592, 144], [592, 330], [444, 330]] })),
          beat("All stand with the sign of reverence; the Deacons cross their wands (in the left hand) over the Candidates' heads for the prayer",
            R.threeKnocks(), pose(['SD', 'JD'], 'raise', 'westLineMid'), { delay: 1.4, sign: 'R', who: 'ALL' }, { delay: 1.6, say: 'Prayer', from: 'WM', dur: 3.2 }),
          beat('All drop the sign; the Candidates rise; the SD returns to the line and the JD to his seat',
            R.cut('ALL'), R.cut(CANDS), pose([...CANDS, 'SD', 'JD'], 'stand'), mv('SD', [488, 194], 'E', { via: [[488, 148]] }),
            mv('JD', 'home', 'E', { via: [[444, 330], [592, 330], [592, 144]], delay: 0.4 })),
        ],
      },
      {
        title: 'First Perambulation',
        beats: [
          beat("The line goes round to the front of the WM's pedestal; the Candidates salute in passing",
            seq(R.line(PAIRS, 'lineWM'), salute(CANDS, 'EA'))),
          beat("The line squares on to the JW; all face S; they advance as EAs and he tests each Candidate",
            seq(R.line(PAIRS, 'lineJW'), face(LINE, 'S'), salute(CANDS, 'EA'), ...each((c) => say('JW', 'Tests', c, 1.6)))),
          beat("The line goes to the front of the SW's pedestal; the Candidates salute in passing",
            seq(R.line(PAIRS, 'lineSWfront'), salute(CANDS, 'EA'))),
          beat('The line wheels onto the N side, facing the WM', R.line(PAIRS, 'linePresent')),
        ],
      },
      {
        title: 'Second Perambulation',
        beats: [
          beat('The WM and Wardens each knock once; the WM announces the Candidates will pass in view',
            seq(R.threeKnocks(), say('WM', 'Announces', null, 2))),
          beat("To the front of the WM's pedestal; they salute in passing", seq(R.line(PAIRS, 'lineWM'), salute(CANDS, 'EA'))),
          beat("To the front of the JW's pedestal; they salute in passing", seq(R.line(PAIRS, 'lineJW'), face(LINE, 'S'), salute(CANDS, 'EA'))),
          beat('To the SW; all face W; they advance as EAs and the SW tests each with the pass grip and word',
            seq(R.line(PAIRS, 'lineSW'), face(LINE, 'W'), salute(CANDS, 'EA'), ...each((c) => say('SW', 'Tests', c, 1.8)))),
          beat('The line wheels onto the N side, facing E; the SW, with a step and the sign of fidelity, presents the Candidates',
            seq(R.line(PAIRS, 'linePresent'), R.sign('SW', 'F'), say('SW', 'Presents', 'WM', 2), R.cut('SW'))),
        ],
      },
      {
        title: 'Advancing to the East',
        beats: [
          beat('The SW relays the command; the line moves up the N side towards the NE corner; the Candidates face S',
            seq(say('SW', 'Relays the command', 'SD', 1.6), R.line(PAIRS, 'lineNE'), face(CANDS, 'S'))),
          beat('The SD steps forward to the centre line and demonstrates the winding stairs',
            seq(mv('SD', STAIRS[0], 'S', { via: [[230, 290]] }), mv('SD', STAIRS[4], 'E', { via: STAIRS.slice(1, 4), speed: 40 }),
              mv('SD', STAIRS[0], 'N', { via: STAIRS.slice(1, 4).reverse(), speed: 60 }))),
          beat('Each Deacon in turn takes his Candidate to the foot of the stairs and up them to the front of the pedestal; the JD comes to stand by',
            seq(mv('SD', [216, 350], 'S', { via: [[236, 290]] }),
              esc('SD', 'C1', STAIRS[0], [196, 196], 'S'), esc('SD', 'C1', [108, 218], [112, 174], 'E', { via: STAIRS.slice(1, 4), speed: 40 }),
              esc('AD1', 'C2', STAIRS[0], [196, 284], 'S', { via: [[250, 300]] }),
              esc('AD1', 'C2', [108, 264], [112, 308], 'E', { via: STAIRS.slice(1, 4), speed: 40 })),
            mv('JD', [160, 352], 'E', { via: [[592, 144], [592, 380], [200, 380]], delay: 2 })),
        ],
      },
      {
        title: 'Obligation',
        beats: [
          beat('The WM asks if they will take the obligation; they kneel on the right knee',
            seq(say('WM', 'Asks', 'C1', 1.6), say('C1', 'Answer', 'WM', 1)),
            ...each((c, i) => seq({ wait: 3 }, pose(c, 'kneel')))),
          beat("The WM and Wardens knock; all stand with a step and (except the JD, who holds the square) the sign of fidelity; the SD and JD cross their wands (in the left hand) over the Candidates' heads",
            R.threeKnocks(), { hold: 'square', who: 'JD' }, pose(['SD', 'JD'], 'raise', [108, 241]), { delay: 1.4, sign: 'F', who: 'ALL', except: 'JD' },
            { delay: 1.6, say: 'Repeat the obligation', from: 'C1', to: 'WM', dur: 5 }),
          beat('All cut the sign; wands lowered; the WM raises each Candidate', R.cut('ALL'), pose(['SD', 'JD'], 'stand'), { hold: null, who: 'JD' },
            ...each((c, i) => ({ delay: 0.6 + i * 0.5, ...pose(c, 'stand') }))),
          beat('The JD returns to his seat; the WM entrusts each Candidate with the secrets of the degree',
            mv('JD', 'home', 'E', { via: [[200, 380], [592, 380], [592, 144]] }),
            seq(salute(CANDS, 'EA'), R.sign(['WM', ...CANDS], 'F', 1.6), R.sign(['WM', ...CANDS], 'FC', 1.6), ...each((c) => say('WM', 'Entrusts the secrets', c, 2)))),
        ],
      },
      {
        title: 'Presentation to the Wardens',
        beats: [
          beat('The line goes round to the JW; all face S; he tests each Candidate',
            seq(mv('SD', [152, 218], 'S', { via: [[160, 196]] }), mv('AD1', [152, 264], 'S', { via: [[160, 286]] }), R.line(PAIRS, 'lineJW'), face(LINE, 'S'),
              R.sign('SD', 'FC'), say('SD', 'Presents', 'JW', 1.6), R.cut('SD'), salute(CANDS, 'FC'), ...each((c) => say('JW', 'Tests', c, 1.6)))),
          beat('The line squares on to the SW; all face W; he tests each Candidate',
            seq(R.line(PAIRS, 'lineSW'), face(LINE, 'W'), R.sign('SD', 'FC'), say('SD', 'Presents', 'SW', 1.6), R.cut('SD'),
              salute(CANDS, 'EA', 'F', 'FC'), ...each((c) => say('SW', 'Tests', c, 1.8)))),
          beat('The line wheels onto the N side, facing E; the SW, with a step and the sign of fidelity, presents them',
            seq(R.line(PAIRS, 'linePresent'), R.sign('SW', 'F'), say('SW', 'Presents', 'WM', 1.8), R.cut('SW'))),
          beat('The SW invests each Candidate with the badge',
            seq(...each((c) => seq([face(c, 'SW'), face('SW', c)], say('SW', 'Invests with the badge', c, 1.6), face(c, 'E'))), face('SW', 'E'), say('WM', 'Remarks', 'C1', 2.4))),
        ],
      },
      {
        title: 'South-East Corner',
        beats: [
          beat('The line goes round to the SE part of the Lodge; the Candidates face N',
            seq(R.line(PAIRS, 'lineSE'), face(CANDS, 'N'))),
          beat('The WM addresses the Candidates', say('WM', 'Addresses', 'C1', 3)),
          beat('The Candidates are placed in front of the WM for the working tools; the WM explains them',
            seq(face(CANDS, 'E'), say('WM', 'Explains the working tools', 'C1', 4))),
        ],
      },
      {
        title: 'Retiring',
        beats: [
          beat("The line goes across to the N of the SW's pedestal; all face E; the Candidates salute the WM",
            seq(esc('AD1', 'C2', [560, 296], [560, 254], 'E'), esc('SD', 'C1', [514, 296], [514, 254], 'E'), salute(CANDS, 'EA', 'FC'))),
          beat('The SD and AD return to their seats',
            dr('AD1', 'home', 'N', { delay: 1.6 }), mv('SD', 'home', 'S', { via: [[460, 254], [460, 350], [150, 380]] })),
          beat('The IG opens the door; the Candidates leave the Lodge',
            seq(mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, mv('IG', 'IGaside', 'S'),
              { procession: ['C2', 'C1'], route: [[620, 360], [690, 408], [794, 410]] }, { door: 'closed', by: 'IG' }, mv('IG', 'home', 'E'))),
          ...boardBeats(),
        ],
      },
      {
        title: 'Return and Tracing Board',
        beats: [
          beat("The Tyler knocks; the IG rises in front of his chair and reports; at the WM's nod the JW, seated, knocks once",
            seq(knock(3, 'doorway', 'TY'), mv('IG', 'IGfront', 'E'), R.sign('IG', 'FC'), say('IG', 'Reports', 'JW'), knock(1, 'JW', 'JW'))),
          beat('The IG goes to the door, looks out, closes it and reports; the WM directs him to admit',
            seq(R.cut('IG'), mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, say('TY', 'The Candidates on their return', 'IG'),
              { door: 'closed', by: 'IG' }, mv('IG', 'IGfront', 'E'), R.sign('IG', 'FC'), say('IG', 'Reports', 'WM'), say('WM', 'Admit them', 'IG', 1.4), R.cut('IG'))),
          beat('The SD and an AD follow the IG to the door; the Candidates are admitted, each coming to stand beside his Deacon; all face E',
            seq([mv('IG', 'door', 'W'), mv('SD', 'SDwait', 'E', { via: [[150, 396], [470, 396]] }), dr('AD1', 'AD1wait', 'E', { via: [[540, 290]] })],
              { door: 'open', by: 'IG' }, mv('IG', 'IGaside', 'S'), { procession: CANDS, route: [[700, 400], 'C1wait'] }, face(CANDS, 'E'))),
          beat('The IG closes the door and sits; the Candidates salute the WM',
            seq({ door: 'closed', by: 'IG' }, mv('IG', 'home', 'E')), salute(CANDS, 'EA', 'FC')),
          beat('The SD leads them direct to the W side of the tracing board, facing it; the JD comes alongside; all face E',
            seq(esc('SD', 'C1', [420, 218], [420, 174], 'E'), esc('AD1', 'C2', [420, 264], [420, 308], 'E'),
              mv('JD', [466, 352], 'E', { via: [[592, 144], [592, 300]] }))),
          ...explanation(),
          beat('The SD leads the Candidates direct to seats and returns to his own',
            seq(R.seatHim('SD', 'C1', R.SEATS_S[0], [506, 92], 'N', { via: [[470, 200]] }), dr('SD', [470, 160], 'E'),
              R.seatHim('AD1', 'C2', R.SEATS_S[1], [554, 92], 'N', { via: [[560, 200]] }),
              [dr('SD', 'home', 'S'), dr('AD1', 'home', 'N')])),
        ],
      },
    ],
  });
})();
