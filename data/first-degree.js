/* First Degree: Ceremony of Initiation, single and multiple candidates.
   Floorwork follows the rubric of Emulation working; the multiple-candidate version keeps the
   MetGL "Multiple Candidate Initiation" deck's choreography for its first five stages.
   ILLUSTRATIVE ONLY: needs checking by a DC or Preceptor. Cues describe movement only. */
window.Tessellate = window.Tessellate || {};
(function () {
  const R = Tessellate.ritual;
  const { mv, sq, dr, say, seq, beat, knock, salute, face, pose, esc } = R;
  Tessellate.ceremonies = Tessellate.ceremonies || [];

  // ======================= Single candidate =======================
  Tessellate.ceremonies.push(R.single({
    id: 'first-single', ceremony: 'first', candidates: 'single',
    title: 'Initiation', subtitle: 'Single candidate · First Degree',
    source: 'Emulation working',
    places: R.places,
    officers: R.officers({ candidates: R.candidates(1) }),
    steps: [
      { title: 'Announcing the Candidate', beats: R.report({ tyKnocks: 3, jwKnocks: 3 }) },
      {
        title: 'Admission',
        beats: [
          ...R.admit({ right: 'JD', left: 'SD', tool: 'poniard', item: 'poniard', layTool: true }),
          beat('The WM questions the Candidate', seq(say('WM', 'Questions', 'C1', 1.6), say('C1', 'Answers', 'WM', 1.2))),
        ],
      },
      { title: 'Prayer', beats: R.prayer({ right: 'JD', left: 'SD' }) },
      {
        title: 'Perambulation',
        beats: [
          beat('The WM and Wardens each knock once; the WM tells the Brethren the Candidate will pass in view',
            seq(R.threeKnocks(), say('WM', 'Announces', null, 2))),
          R.noWand(beat("The JD leads the Candidate up the N, squaring the NE and SE corners, to the E side of the JW's pedestal; the SD replaces the stool and takes the poniard from the SW's pedestal to the WM",
            esc('JD', 'C1', 'JWc', 'JWg', 'W', { path: 'square' }),
            seq({ wait: 3 }, mv('SD', [600, 246], 'W'), { furniture: 'stoolW', to: 'stoolHome', by: 'SD' },
              mv('SD', 'atSWped', 'W'), { hold: 'poniard', who: 'SD' }, dr('SD', 'IGatWM', 'W'), { hold: null, who: 'SD' },
              mv('SD', 'home', 'S'))), 'SD'),
          beat("The JD strikes the JW three times on the right shoulder with the Candidate's hand", { tap: 3, by: 'C1', target: 'JW' }),
          beat('The JW questions; the JD answers for the Candidate', seq(say('JW', 'Questions', 'JD', 1.6), say('JD', 'Answers for the Candidate', 'JW'))),
          beat("The JW rises and takes the Candidate's hand, then sits", say('JW', 'Enter free…', 'C1', 1.6)),
          beat("The JD leads him to the SW corner, then to the S of the SW's pedestal; both face N",
            esc('JD', 'C1', 'SWsC', 'SWsG', 'N', { path: 'square' })),
          beat("The JD strikes the SW three times on the right shoulder with the Candidate's hand", { tap: 3, by: 'C1', target: 'SW' }),
          beat('The SW questions; the JD answers', seq(say('SW', 'Questions', 'JD', 1.6), say('JD', 'Answers for the Candidate', 'SW'))),
          beat("The SW rises and takes the Candidate's hand; he stays standing", say('SW', 'Enter free…', 'C1', 1.6)),
          beat("The JD leads him to the N of the SW's pedestal, wheels, and gives his hand to the SW; both face E, the JD on his left",
            esc('JD', 'C1', 'SWnC', 'SWnL', 'E', { via: [[566, 226]], wheel: 'anticlockwise' })),
          beat('The SW presents the Candidate to the WM', say('SW', 'Presents the Candidate', 'WM', 2)),
          beat("The SW sits; the JD moves to the Candidate's right; the WM questions the Candidate",
            seq(mv('JD', 'SWnR', 'E', { via: [[540, 330], [540, 260]] }), say('WM', 'Questions', 'C1', 2), say('C1', 'Answers', 'WM', 1.2))),
        ],
      },
      {
        title: 'Obligation',
        beats: [
          beat('The SW relays the command; the JD leads the Candidate diagonally to face the WM, about four feet from the pedestal',
            seq(say('SW', 'Relays the command', 'JD', 1.6), esc('JD', 'C1', [200, 240], [200, 196], 'E'))),
          beat('He advances by three steps to the pedestal; the SD arrives on his left as he does',
            seq(esc('JD', 'C1', [172, 240], [172, 196], 'E'), { wait: 0.4 }, esc('JD', 'C1', [142, 240], [142, 196], 'E'), { wait: 0.4 },
              esc('JD', 'C1', 'WMc', 'WMr', 'E')),
            dr('SD', 'WMl', 'E', { delay: 1.2 })),
          beat('The WM asks whether he will take the obligation; he kneels at the pedestal',
            seq(say('WM', 'Asks', 'C1', 1.6), say('C1', 'Answers', 'WM', 1), pose('C1', 'kneel'))),
          beat("The WM and Wardens each knock once; all stand; the Deacons cross their wands over the Candidate's head",
            R.threeKnocks(), pose(['JD', 'SD'], 'raise', 'WMc'), { delay: 1.6, say: 'Repeats the obligation', from: 'C1', to: 'WM', dur: 5 }),
          beat('The Deacons lower their wands; at the WM\'s knock the Candidate is restored to light',
            seq(pose(['JD', 'SD'], 'stand'), knock(1, 'WM', 'WM'), { focus: 'C1', dur: 1.4 })),
          beat('The WM raises the Candidate', pose('C1', 'stand')),
          beat("The SD returns to his seat; the JD conducts the Candidate to the N side of the WM's pedestal, both facing S",
            seq(mv('SD', 'home', 'S', { via: [[176, 300], [176, 400]] }), esc('JD', 'C1', 'NWM', 'NWMg', 'S', { via: [[160, 300]] }))),
          beat('The WM shows him the poniard; the JD removes the cable tow and hands it to the WM, who passes it to the IPM',
            seq(say('WM', 'Explains', 'C1', 2.4), { focus: ['JD', 'IPM'], dur: 1.4 })),
          beat('The WM rises and entrusts the Candidate with the secrets of the degree', say('WM', 'Entrusts the secrets', 'C1', 4)),
        ],
      },
      {
        title: 'Presentation to the Wardens',
        beats: [
          beat("The JD leads the Candidate to the E side of the JW's pedestal",
            esc('JD', 'C1', 'JWc', 'JWg', 'W', { path: 'square' })),
          beat('The JD presents him; the JW tests him', seq(say('JD', 'Presents', 'JW', 1.6), salute('C1'), say('JW', 'Tests', 'C1', 2.4))),
          beat("The JD leads him via the SW corner to the S of the SW's pedestal",
            esc('JD', 'C1', 'SWsC', 'SWsG', 'N', { path: 'square' })),
          beat('The JD presents him; the SW tests him', seq(say('JD', 'Presents', 'SW', 1.6), salute('C1'), say('SW', 'Tests', 'C1', 3))),
          beat("The JD takes him to the N of the SW's pedestal and gives his hand to the SW; both face E",
            esc('JD', 'C1', 'SWnC', 'SWnL', 'E', { via: [[566, 226]], wheel: 'anticlockwise' })),
          beat('The SW presents him to the WM', say('SW', 'Presents', 'WM', 1.8)),
          beat('The SW invests him with the badge, the Candidate facing him', seq(face('C1', 'W'), say('SW', 'Invests with the badge', 'C1', 2.6), face('C1', 'E'))),
          beat("The JD moves to the Candidate's right; the WM adds his remarks",
            seq(mv('JD', 'SWnR', 'E', { via: [[540, 330], [540, 260]] }), say('WM', 'Remarks', 'C1', 2.4))),
        ],
      },
      {
        title: 'North-East Corner',
        beats: [
          beat('The JD leads the Candidate up the N to the NE corner; both face S',
            esc('JD', 'C1', 'NEc', 'NEg', 'S', { path: 'square' })),
          beat('The WM addresses the Candidate', say('WM', 'Addresses', 'C1', 3)),
          beat('The JD moves in front of the WM, facing the Candidate, and makes the appeal',
            seq(mv('JD', [140, 290], 'C1'), say('JD', 'Appeals', 'C1', 1.8), say('C1', 'Answers', 'JD', 1.2))),
          beat("The JD turns to the WM and reports, then resumes his place on the Candidate's right",
            seq(face('JD', 'WM'), say('JD', 'Reports', 'WM', 1.8), mv('JD', 'NEg', 'S'), say('WM', 'Explains', 'C1', 2.4))),
        ],
      },
      {
        title: 'Working Tools',
        beats: [
          beat("The IPM puts the working tools on the WM's pedestal; the JD places the Candidate in front of the WM",
            { focus: 'IPM', dur: 1.2 }, esc('JD', 'C1', 'WMc', 'WMl', 'E')),
          beat('The WM explains the working tools', say('WM', 'Explains the working tools', 'C1', 4)),
          beat('The WM shows the Warrant and presents the Book of Constitutions and by-laws', say('WM', 'Shows the Warrant', 'C1', 3)),
        ],
      },
      { title: 'Retiring', beats: R.retire({ guide: 'JD' }) },
      {
        title: 'Return and Charge',
        beats: [
          ...R.returnIn({ tyKnocks: 3, guide: 'JD' }),
          beat("The WM delivers the Charge; the JD and the Candidate remain standing at the N of the SW's pedestal",
            say('WM', 'Delivers the Charge', 'C1', 5)),
          beat('The JD leads the Candidate to a seat beside the SD and resumes his own seat',
            seq(esc('JD', 'C1', R.SEATS_N[0], [200, 404], 'S', { via: [[300, 330]] }), dr('JD', 'home', 'E'))),
        ],
      },
    ],
  }));

  // ======================= Multiple candidates =======================
  const PAIRS = [['JD', 'C1'], ['AD1', 'C2'], ['AD2', 'C3'], ['SD', 'C4']];
  const LINE = PAIRS.flat();
  const CANDS = ['C1', 'C2', 'C3', 'C4'];
  const GUIDES = PAIRS.map((p) => p[0]);
  const each = (fn) => CANDS.map(fn);

  Tessellate.ceremonies.push({
    id: 'first-multiple', ceremony: 'first', candidates: 'multiple',
    title: 'Initiation', subtitle: 'Multiple candidates · First Degree',
    source: 'MetGL Virtual LOI deck (stages 1–5); Emulation working',
    places: Object.assign({}, R.places, {
      // Inside the door: the Deacons wait on the North lane, each Candidate is brought in beside his.
      JDwait: [494, 350], AD1wait: [540, 350], AD2wait: [586, 350], SDwait: [632, 350],
      C1wait: [494, 400],
      // The line in the West, facing East: it forms up the carpet from westLineFoot to westLine.
      westLineFoot: [466, 380], westLine: [466, 171], westLineMid: [444, 240],
      // The Deacons at either end of the line for the Prayer, and back in the line after it.
      prayerS: [444, 125], prayerN: [444, 355], JDinLine: [488, 171], SDinLine: [488, 309],
      // End of the perambulation: on the North side, short of the NE corner.
      perambEnd: [200, 350],
      // The line before the JW, four squares in, its head at JWline.
      JWturn: [152, 190], JWline: [431, 190],
      // The JW out in front of his pedestal; where the JD stands to strike him; the JD back in line.
      JWout: [406, 126], JDstrike: [476, 148], JDbyJW: [431, 212],
      // Where the JW stands to say 'Enter free' to each Candidate.
      enterFree1: [431, 126], enterFree2: [385, 126], enterFree3: [339, 126], enterFree4: [293, 126],
      // Where the head of the line stops: by the SW (W side), presented (N side), at the JW (S side),
      // at the pedestal (E side) and in the NE.
      lineSW: [572, 300], linePresent: [400, 330], lineJW: [431, 150], linePed: [152, 176], lineNE: [200, 330],
    }),
    officers: R.officers({ candidates: R.candidates(4) }),
    steps: [
      {
        title: 'Announcing the Candidates',
        beats: [
          beat('The Tyler prepares the Candidates', { focus: ['TY', ...CANDS], dur: 2.2 }),
          beat('The Tyler gives three knocks', knock(3, 'doorway', 'TY')),
          beat('The IG informs the JW', say('IG', 'Reports the alarm', 'JW')),
          beat('The JW replies', say('JW', 'Directs him to the door', 'IG')),
          beat('The IG goes to the door and enquires', seq(mv('IG', 'IGdoor', 'W'), say('IG', 'Enquires', 'TY', 1.6))),
          beat('The Tyler replies', say('TY', 'Announces the Candidates', 'IG')),
          beat('The IG reports the same to the WM', seq(mv('IG', 'home', 'E'), say('IG', 'Reports the Candidates', 'WM'))),
        ],
      },
      {
        title: 'Admittance',
        beats: [
          beat('The IG has an exchange with the WM', seq(say('WM', 'Directs the admission', 'IG'), say('IG', 'Acknowledges', 'WM', 1.5))),
          beat('The IG takes the poniard; the IG and the Deacons move to the door',
            { hold: 'poniard', who: 'IG' }, mv('IG', 'IGdoor', 'W'),
            // Not yet escorting, so the Deacons go directly rather than squaring.
            dr('JD', 'JDwait', 'W'), dr('AD1', 'AD1wait', 'W', { via: [[540, 290]] }), { delay: 1.2, ...dr('AD2', 'AD2wait', 'W', { via: [[586, 290]] }) },
            mv('SD', 'SDwait', 'W', { via: [[150, 396], [600, 396]] })),
          beat('The IG opens the door', { door: 'open', by: 'IG' }, mv('TY', 'TYaside', 'E')),
          beat('The Deacons collect the Candidates…', { procession: CANDS, route: [[700, 400], 'C1wait'] }),
          beat('…and line them up in the West, facing East', seq({ procession: PAIRS, route: ['westLineFoot', 'westLine'] }, face(LINE, 'E'))),
          beat("The IG closes the door, lays the poniard on the SW's pedestal and resumes his place",
            seq({ door: 'closed', by: 'IG' }, mv('IG', 'atSWped', 'W'), { hold: null, who: 'IG' }, mv('IG', 'home', 'E')),
            { delay: 0.6, ...mv('TY', 'home', 'E') }),
        ],
      },
      {
        title: 'Prayer',
        beats: [
          beat('Kneel for the Prayer; the Deacons ensure the Candidates adopt the Sign of Reverence',
            pose(CANDS, 'kneel'), mv('JD', 'prayerS', 'N', { via: [[488, 125]] }), mv('SD', 'prayerN', 'S', { via: [[488, 355]] })),
          beat("The Deacons at either end raise their wands over the Candidates' heads",
            pose(['JD', 'SD'], 'raise', 'westLineMid'), { delay: 0.6, say: 'Prayer', from: 'WM', dur: 3.2 }),
          beat('The Candidates rise; the Deacons lower their wands and return beside them',
            pose([...CANDS, 'JD', 'SD'], 'stand'), mv('JD', 'JDinLine', 'E', { via: [[488, 125]] }), mv('SD', 'SDinLine', 'E', { via: [[488, 355]] })),
        ],
      },
      {
        title: 'Perambulation',
        beats: [
          // Stops on the North side, short of the NE corner, so the whole line is on one side.
          beat('Perambulate in a continuous line around the lodge', R.line(PAIRS, 'perambEnd')),
        ],
      },
      {
        title: 'Perambulation to the JW',
        beats: [
          beat('Perambulate to the JW',
            // On up the East side, then along four squares in so the line stops a little off the JW's pedestal.
            seq({ procession: PAIRS, route: [[152, 330], 'JWturn', 'JWline'] }, face(LINE, 'S'))),
          beat('The JW comes out of his seat; the JD strikes him thrice on the right shoulder',
            seq([mv('JW', 'JWout', 'N', { via: [[406, 38], [406, 90]] }), mv('JD', 'JDstrike', 'JW', { via: [[480, 200]] })],
              { tap: 3, by: 'JD', target: 'JW' })),
          beat('The JW returns to his seat (sitting by the E side) and questions the JD',
            seq([mv('JW', 'home', 'N', { via: [[318, 100], [318, 38]] }), mv('JD', 'JDbyJW', 'S', { via: [[480, 200]] })],
              say('JW', 'Questions', 'JD', 1.8), say('JD', 'Answers for the Candidates', 'JW', 2))),
          beat("The JW comes out and says 'Enter free' to each Candidate",
            seq(mv('JW', 'enterFree1', 'N', { via: [[406, 38], [406, 90]] }),
              say('JW', 'Enter free…', 'C1', 1.3), mv('JW', 'enterFree2', 'N'),
              say('JW', 'Enter free…', 'C2', 1.3), mv('JW', 'enterFree3', 'N'),
              say('JW', 'Enter free…', 'C3', 1.3), mv('JW', 'enterFree4', 'N'),
              say('JW', 'Enter free…', 'C4', 1.3),
              mv('JW', 'home', 'N', { via: [[318, 90], [318, 38]] }))),
        ],
      },
      {
        title: 'Perambulation to the SW',
        beats: [
          beat('The line squares on round the SW corner and halts by the SW; all face W',
            seq(R.line(PAIRS, 'lineSW'), face(LINE, 'W'))),
          beat("The JD strikes the SW three times on the right shoulder with the first Candidate's hand", { tap: 3, by: 'C1', target: 'SW' }),
          beat('The SW questions; the JD answers for the Candidates', seq(say('SW', 'Questions', 'JD', 1.6), say('JD', 'Answers for the Candidates', 'SW'))),
          beat("The SW takes each Candidate's hand in turn", seq(...each((c) => say('SW', 'Enter free…', c, 1.2)))),
          beat('The line wheels round the NW corner and halts on the N side, facing E', R.line(PAIRS, 'linePresent')),
          beat('The SW presents the Candidates to the WM; the WM questions them',
            seq(say('SW', 'Presents the Candidates', 'WM', 2), say('WM', 'Questions', 'C1', 2.4), say('C1', 'Answer together', 'WM', 1.4))),
        ],
      },
      {
        title: 'Obligation',
        beats: [
          beat('The SW relays the command; the line advances up the E side to the pedestal',
            seq(say('SW', 'Relays the command', 'JD', 1.6), R.line(PAIRS, 'linePed'), face(LINE, 'E'))),
          beat('The Candidates kneel at the pedestal where they stand', pose(CANDS, 'kneel')),
          beat("All stand; the JD and SD cross their wands over the Candidates' heads for the obligation",
            knock(1, 'WM', 'WM'), pose(['JD', 'SD'], 'raise', [132, 245]), { delay: 0.6, say: 'Repeat the obligation', from: 'C1', to: 'WM', dur: 5 }),
          beat("Wands lowered; at the WM's knock the Candidates are restored to light",
            seq(pose(['JD', 'SD'], 'stand'), knock(1, 'WM', 'WM'), { focus: CANDS, dur: 1.4 })),
          beat('The WM raises each Candidate in turn', ...each((c, i) => ({ delay: i * 0.5, ...pose(c, 'stand') }))),
          beat('The WM explains the dangers and entrusts each Candidate with the secrets of the degree',
            seq(say('WM', 'Explains', 'C1', 2.4), ...each((c) => say('WM', 'Entrusts the secrets', c, 1.6)))),
        ],
      },
      {
        title: 'Presentation to the Wardens',
        beats: [
          beat('The line squares round to the JW; all face S', seq(R.line(PAIRS, 'lineJW'), face(LINE, 'S'))),
          beat('The JD presents the Candidates; the JW tests each in turn',
            seq(say('JD', 'Presents', 'JW', 1.6), { focus: CANDS, dur: 1.4 }, ...each((c) => say('JW', 'Tests', c, 1.3)))),
          beat('The line squares on to the SW; all face W', seq(R.line(PAIRS, 'lineSW'), face(LINE, 'W'))),
          beat('The JD presents the Candidates; the SW tests each in turn',
            seq(say('JD', 'Presents', 'SW', 1.6), { focus: CANDS, dur: 1.4 }, ...each((c) => say('SW', 'Tests', c, 1.3)))),
          beat('The line wheels onto the N side, facing E; the SW presents them to the WM',
            seq(R.line(PAIRS, 'linePresent'), say('SW', 'Presents', 'WM', 1.8))),
          beat('The SW invests each Candidate with the badge', seq(...each((c) => say('SW', 'Invests with the badge', c, 1.4)), say('WM', 'Remarks', 'C1', 2.4))),
        ],
      },
      {
        title: 'North-East Corner',
        beats: [
          beat('The line moves on to the NE part of the Lodge; the Candidates face S', seq(R.line(PAIRS, 'lineNE'), face(CANDS, 'S'))),
          beat('The WM addresses the Candidates; the JD steps out in front of the WM, facing them, and makes the appeal',
            seq(say('WM', 'Addresses', 'C1', 3), mv('JD', [176, 252], 'N'), say('JD', 'Appeals', 'C1', 1.8), say('C1', 'Answer', 'JD', 1.2))),
          beat('The JD turns to the WM and reports, then returns to his place in the line',
            seq(face('JD', 'WM'), say('JD', 'Reports', 'WM', 1.8), mv('JD', [200, 310], 'E'), say('WM', 'Explains', 'C1', 2.4))),
        ],
      },
      {
        title: 'Working Tools',
        beats: [
          beat('The Deacons lead the Candidates round the NE corner to stand in front of the WM, facing E',
            seq(R.line(PAIRS, 'linePed'), face(LINE, 'E'))),
          beat('The WM explains the working tools', say('WM', 'Explains the working tools', 'C1', 4)),
          beat('The WM shows the Warrant and presents the Book of Constitutions and by-laws', say('WM', 'Shows the Warrant', 'C1', 3)),
        ],
      },
      {
        title: 'Retiring',
        beats: [
          beat("The Deacons lead the Candidates directly to the N of the SW's pedestal; all face E and the Candidates salute the WM",
            seq({ procession: PAIRS, route: [[152, 150], [300, 150], [560, 296]] }, face(LINE, 'E'), { focus: CANDS, dur: 1.6 })),
          beat('The Deacons return to their seats',
            mv('JD', 'home', 'E', { via: [[600, 300], [600, 180]] }), mv('AD1', 'home', 'N', { via: [[360, 330], [330, 200]], delay: 0.3 }),
            mv('AD2', 'home', 'N', { via: [[360, 330], [330, 200]], delay: 1.2 }), mv('SD', 'home', 'S', { via: [[400, 330], [150, 330]], delay: 2 })),
          beat('The IG goes to the door and opens it; the Candidates leave the Lodge',
            seq(mv('IG', 'IGdoor', 'W'), { door: 'open', by: 'IG' }, { procession: CANDS, route: [[620, 360], [690, 408], [886, 410]] })),
          beat('The IG closes the door and resumes his seat', seq({ door: 'closed', by: 'IG' }, mv('IG', 'home', 'E'))),
        ],
      },
      {
        title: 'Return and Charge',
        beats: [
          beat('The Tyler knocks; the IG rises in front of his chair and reports to the JW',
            seq(knock(3, 'doorway', 'TY'), mv('IG', 'IGfront', 'E'), say('IG', 'Reports', 'JW'))),
          beat("At the WM's nod the JW, seated, knocks once; the IG goes to the door and looks out",
            seq(knock(1, 'JW', 'JW'), mv('IG', 'IGdoor', 'W'), { door: 'open', by: 'IG' }, say('TY', 'The Candidates on their return', 'IG'))),
          beat('The IG closes the door and reports; the WM directs him to admit',
            seq({ door: 'closed', by: 'IG' }, mv('IG', 'IGfront', 'E'), say('IG', 'Reports', 'WM'), say('WM', 'Admit them', 'IG', 1.4))),
          beat('The Deacons follow the IG to the door (the SD furthest in, as his Candidate is the first back in)',
            mv('IG', 'IGdoor', 'W'), mv('SD', [494, 350], 'E', { via: [[150, 396], [470, 396]] }), dr('AD2', [540, 350], 'E', { via: [[540, 290]] }),
            { delay: 1.2, ...dr('AD1', [586, 350], 'E', { via: [[586, 290]] }) }, dr('JD', [632, 350], 'E', { via: [[632, 300]], delay: 2 })),
          beat('The IG admits the Candidates, each coming to stand beside his Deacon; all face E',
            seq({ door: 'open', by: 'IG' }, { procession: ['C4', 'C3', 'C2', 'C1'], route: [[700, 400], [494, 400]] }, face(CANDS, 'E'))),
          beat('The IG closes the door and sits; the Candidates salute the WM',
            seq({ door: 'closed', by: 'IG' }, mv('IG', 'home', 'E')), { focus: CANDS, dur: 1.6 }),
          beat('The WM delivers the Charge; the Candidates remain standing where they are', say('WM', 'Delivers the Charge', 'C1', 5)),
          beat('The Deacons take the Candidates to their seats and resume their own',
            seq(esc('SD', 'C4', R.SEATS_N[0], [150, 400], 'S', { via: [[300, 380]] }),
              esc('AD2', 'C3', R.SEATS_N[1], [238, 400], 'S', { via: [[360, 380]] }),
              esc('AD1', 'C2', R.SEATS_N[2], [486, 400], 'S'),
              esc('JD', 'C1', R.SEATS_N[3], [574, 400], 'S'))),
          beat('The Deacons return to their seats',
            mv('SD', 'home', 'S'), dr('AD2', 'home', 'N', { delay: 0.3 }), dr('AD1', 'home', 'N', { delay: 1.6 }),
            dr('JD', 'home', 'E', { delay: 0.6 })),
        ],
      },
    ],
  });
})();
