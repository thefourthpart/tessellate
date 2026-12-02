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
      { title: 'Announcing the Candidate', beats: R.report({ tyKnocks: 3, jwKnocks: 3, sign: 'EA' }) },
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
          R.noWand(beat("The JD leads the Candidate up the N, squaring the NE and SE corners, before the JW; the SD replaces the stool, takes the poniard from the SW's pedestal to the WM and resumes his seat",
            esc('JD', 'C1', 'JWc', 'JWg', 'S', { path: 'square' }),
            // As soon as the Candidate has passed him, the SD replaces the stool, then takes the poniard to the WM.
            seq({ wait: 1 }, mv('SD', 'stoolTake', 'E'), { furniture: 'stoolW', to: 'stoolHome', turn: 0, by: 'SD' },
              mv('SD', 'atSWped', 'W'), { hold: 'poniard', who: 'SD' }, dr('SD', 'WMl', 'WM'), { hold: null, who: 'SD' },
              mv('SD', 'home', 'S'))), 'SD'),
          beat("The JD strikes the JW three times on the right shoulder with the Candidate's hand", { tap: 3, by: 'C1', target: 'JW' }),
          beat('The JW questions; the JD answers for the Candidate', seq(say('JW', 'Questions', 'JD', 1.6), say('JD', 'Answers for the Candidate', 'JW'))),
          beat("The JW rises and takes the Candidate's hand, then sits", say('JW', 'Enter free…', 'C1', 1.6)),
          beat("The JD leads him to the SW corner, then before the SW; both face him",
            esc('JD', 'C1', 'SWsC', 'SWsG', 'W', { path: 'square' })),
          beat("The JD strikes the SW three times on the right shoulder with the Candidate's hand", { tap: 3, by: 'C1', target: 'SW' }),
          beat('The SW questions; the JD answers', seq(say('SW', 'Questions', 'JD', 1.6), say('JD', 'Answers for the Candidate', 'SW'))),
          beat("The SW rises and takes the Candidate's hand; he stays standing", say('SW', 'Enter free…', 'C1', 1.6)),
          beat("The JD leads him to stand between the SW and the IG and gives his hand to the SW; both face E; the JD then waits in the NW",
            seq(esc('JD', 'C1', 'presC', 'presL', 'E', { via: [[600, 303]], width: 40 }), mv('JD', 'NW', 'E'))),
          beat("The SW, holding up the Candidate's right hand, takes a step and the EA sign and presents him to the WM; he holds the sign until the WM replies",
            seq(R.sign('SW', 'EA'), say('SW', 'Presents the Candidate', 'WM', 2), say('WM', 'Replies', 'SW', 1.4), R.cut('SW'))),
          beat("The SW sits; the JD leads the Candidate back onto the carpet to the NW, standing on his right; the WM questions the Candidate",
            seq(R.fromPresentation('JD'), say('WM', 'Questions', 'C1', 2), say('C1', 'Answers', 'WM', 1.2))),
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
          beat("The WM and Wardens each knock once; all stand with a step and the EA sign; the Deacons cross their wands (in the left hand) over the Candidate's head",
            R.threeKnocks(), pose(['JD', 'SD'], 'raise', 'WMc'), { delay: 1.4, sign: 'EA', who: 'ALL' }, { delay: 1.6, say: 'Repeats the obligation', from: 'C1', to: 'WM', dur: 5 }),
          beat('All cut the sign; the Deacons lower their wands; at the WM\'s knock the Candidate is restored to light',
            seq(R.cut('ALL'), pose(['JD', 'SD'], 'stand'), knock(1, 'WM', 'WM'), { focus: 'C1', dur: 1.4 })),
          beat('The WM raises the Candidate', pose('C1', 'stand')),
          beat("The SD returns to his seat; the JD conducts the Candidate to the N side of the WM's pedestal, both facing S",
            seq(mv('SD', 'home', 'S', { via: [[176, 300], [176, 400]] }), esc('JD', 'C1', 'NWM', 'NWMg', 'S', { via: [[160, 300]] }))),
          beat('The WM shows him the poniard; the JD removes the cable tow and hands it to the WM, who passes it to the IPM',
            seq(say('WM', 'Explains', 'C1', 2.4), { focus: ['JD', 'IPM'], dur: 1.4 })),
          beat('The WM rises and entrusts the Candidate with the secrets of the degree, showing him the EA sign, which he copies',
            say('WM', 'Entrusts the secrets', 'C1', 4), seq({ wait: 0.8 }, R.sign(['WM', 'C1'], 'EA', 2))),
        ],
      },
      {
        title: 'Presentation to the Wardens',
        beats: [
          beat("The JD leads the Candidate before the JW",
            esc('JD', 'C1', 'JWc', 'JWg', 'S', { path: 'square' })),
          beat('The JD, with a step and the EA sign, presents him; he gives the EA sign; the JW tests him',
            seq(R.sign('JD', 'EA'), say('JD', 'Presents', 'JW', 1.6), R.cut('JD'), salute('C1', 'EA'), say('JW', 'Tests', 'C1', 2.4))),
          beat("The JD leads him via the SW corner before the SW",
            esc('JD', 'C1', 'SWsC', 'SWsG', 'W', { path: 'square' })),
          beat('The JD, with a step and the EA sign, presents him; he gives the EA sign; the SW tests him',
            seq(R.sign('JD', 'EA'), say('JD', 'Presents', 'SW', 1.6), R.cut('JD'), salute('C1', 'EA'), say('SW', 'Tests', 'C1', 3))),
          beat("The JD takes him to stand between the SW and the IG and gives his hand to the SW, then waits in the NW; both face E",
            seq(esc('JD', 'C1', 'presC', 'presL', 'E', { via: [[600, 303]], width: 40 }), mv('JD', 'NW', 'E'))),
          beat("The SW, holding up his right hand, takes a step and the EA sign and presents him to the WM",
            seq(R.sign('SW', 'EA'), say('SW', 'Presents', 'WM', 1.8), say('WM', 'Delegates the investiture', 'SW', 1.4), R.cut('SW'))),
          beat('The SW invests him with the badge, the SW and the Candidate facing each other', seq([face('C1', 'SW'), face('SW', 'C1')], say('SW', 'Invests with the badge', 'C1', 2.6), [face('C1', 'E'), face('SW', 'E')])),
          beat("The JD leads him back onto the carpet to the NW, standing on his right; the WM adds his remarks",
            seq(R.fromPresentation('JD'), say('WM', 'Remarks', 'C1', 2.4))),
        ],
      },
      {
        title: 'North-East Corner',
        beats: [
          beat('The JD leads the Candidate up the N to the NE corner; both face S',
            esc('JD', 'C1', 'NEc', 'NEg', 'S', { path: 'square', via: [[240, 328]], pivot: 'candidate' })),
          beat('The WM addresses the Candidate', say('WM', 'Addresses', 'C1', 3)),
          beat('The JD moves to stand in front of the WM (E), facing the Candidate, and makes the appeal',
            seq(mv('JD', 'E', 'C1'), say('JD', 'Appeals', 'C1', 1.8), say('C1', 'Answers', 'JD', 1.2))),
          beat("The JD turns to the WM and, with a step and the EA sign, reports, then resumes his place on the Candidate's right",
            seq(face('JD', 'WM'), R.sign('JD', 'EA'), say('JD', 'Reports', 'WM', 1.8), R.cut('JD'), mv('JD', 'NEg', 'S'), say('WM', 'Explains', 'C1', 2.4))),
        ],
      },
      {
        title: 'Working Tools',
        beats: [
          beat("The IPM puts the working tools on the WM's pedestal; the JD places the Candidate in front of the WM",
            { focus: 'IPM', dur: 1.2 }, esc('JD', 'C1', 'WMc', 'WMr', 'E')),
          beat('The WM explains the working tools', say('WM', 'Explains the working tools', 'C1', 4)),
          beat('The WM shows the Warrant and presents the Book of Constitutions and by-laws', say('WM', 'Shows the Warrant', 'C1', 3)),
        ],
      },
      { title: 'Retiring', beats: R.retire({ guide: 'JD', salute: ['EA'] }) },
      {
        title: 'Return and Charge',
        beats: [
          ...R.returnIn({ tyKnocks: 3, guide: 'JD', sign: 'EA', salute: ['EA'], at: 'NW', guideAt: 'presBackR', atText: 'the NW spot, standing on his right' }),
          beat("The WM delivers the Charge; the JD and the Candidate remain standing on the NW spot",
            say('WM', 'Delivers the Charge', 'C1', 5)),
          beat('The JD leads the Candidate to a seat beside the SD, stands in front of him facing him, then resumes his own seat',
            seq(R.seatHim('JD', 'C1', R.SEATS_N[0], [200, 404], 'S', { via: [[300, 330]] }), dr('JD', 'home', 'E'))),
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
          beat('The IG, standing to order with the EA sign, informs the JW', seq(R.sign('IG', 'EA'), say('IG', 'Reports the alarm', 'JW'))),
          beat('The JW replies', say('JW', 'Directs him to the door', 'IG')),
          beat('The IG cuts the sign, goes to the door and enquires', seq(R.cut('IG'), mv('IG', 'door', 'W'), say('IG', 'Enquires', 'TY', 1.6))),
          beat('The Tyler replies', say('TY', 'Announces the Candidates', 'IG')),
          beat('The IG, standing to order with the EA sign, reports the same to the WM', seq(mv('IG', 'home', 'E'), R.sign('IG', 'EA'), say('IG', 'Reports the Candidates', 'WM'))),
        ],
      },
      {
        title: 'Admittance',
        beats: [
          beat('The IG has an exchange with the WM, then cuts the sign', seq(say('WM', 'Directs the admission', 'IG'), say('IG', 'Acknowledges', 'WM', 1.5), R.cut('IG'))),
          beat('The IG takes the poniard; the IG and the Deacons move to the door',
            { hold: 'poniard', who: 'IG' }, mv('IG', 'door', 'W'),
            // Not yet escorting, so the Deacons go directly rather than squaring.
            dr('JD', 'JDwait', 'W'), dr('AD1', 'AD1wait', 'W', { via: [[540, 290]] }), { delay: 1.2, ...dr('AD2', 'AD2wait', 'W', { via: [[586, 290]] }) },
            mv('SD', 'SDwait', 'W', { via: [[150, 396], [600, 396]] })),
          beat('The IG opens the door', { door: 'open', by: 'IG' }, mv('IG', 'IGaside', 'S'), mv('TY', 'TYaside', 'E')),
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
          beat("All stand with the sign of reverence, as do the Candidates; the Deacons at either end raise their wands (in the left hand) over the Candidates' heads",
            R.sign('ALL', 'R'), R.sign(CANDS, 'R'), pose(['JD', 'SD'], 'raise', 'westLineMid'), { delay: 0.6, say: 'Prayer', from: 'WM', dur: 3.2 }),
          beat('All drop the sign; the Candidates rise; the Deacons lower their wands and return beside them',
            R.cut('ALL'), R.cut(CANDS), pose([...CANDS, 'JD', 'SD'], 'stand'), mv('JD', 'JDinLine', 'E', { via: [[488, 125]] }), mv('SD', 'SDinLine', 'E', { via: [[488, 355]] })),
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
            seq(R.sign('SW', 'EA'), say('SW', 'Presents the Candidates', 'WM', 2), R.cut('SW'), say('WM', 'Questions', 'C1', 2.4), say('C1', 'Answer together', 'WM', 1.4))),
        ],
      },
      {
        title: 'Obligation',
        beats: [
          beat('The SW relays the command; the line advances up the E side to the pedestal',
            seq(say('SW', 'Relays the command', 'JD', 1.6), R.line(PAIRS, 'linePed'), face(LINE, 'E'))),
          beat('The Candidates kneel at the pedestal where they stand', pose(CANDS, 'kneel')),
          beat("All stand with a step and the EA sign; the JD and SD cross their wands (in the left hand) over the Candidates' heads for the obligation",
            knock(1, 'WM', 'WM'), pose(['JD', 'SD'], 'raise', [132, 245]), { delay: 0.5, sign: 'EA', who: 'ALL' }, { delay: 0.6, say: 'Repeat the obligation', from: 'C1', to: 'WM', dur: 5 }),
          beat("All cut the sign; wands lowered; at the WM's knock the Candidates are restored to light",
            seq(R.cut('ALL'), pose(['JD', 'SD'], 'stand'), knock(1, 'WM', 'WM'), { focus: CANDS, dur: 1.4 })),
          beat('The WM raises each Candidate in turn', ...each((c, i) => ({ delay: i * 0.5, ...pose(c, 'stand') }))),
          beat('The WM explains the dangers and entrusts each Candidate with the secrets of the degree',
            seq(say('WM', 'Explains', 'C1', 2.4), R.sign(['WM', ...CANDS], 'EA', 2), ...each((c) => say('WM', 'Entrusts the secrets', c, 1.6)))),
        ],
      },
      {
        title: 'Presentation to the Wardens',
        beats: [
          beat('The line squares round to the JW; all face S', seq(R.line(PAIRS, 'lineJW'), face(LINE, 'S'))),
          beat('The JD presents the Candidates; the JW tests each in turn',
            seq(R.sign('JD', 'EA'), say('JD', 'Presents', 'JW', 1.6), R.cut('JD'), salute(CANDS, 'EA'), ...each((c) => say('JW', 'Tests', c, 1.3)))),
          beat('The line squares on to the SW; all face W', seq(R.line(PAIRS, 'lineSW'), face(LINE, 'W'))),
          beat('The JD presents the Candidates; the SW tests each in turn',
            seq(R.sign('JD', 'EA'), say('JD', 'Presents', 'SW', 1.6), R.cut('JD'), salute(CANDS, 'EA'), ...each((c) => say('SW', 'Tests', c, 1.3)))),
          beat('The line wheels onto the N side, facing E; the SW presents them to the WM',
            seq(R.line(PAIRS, 'linePresent'), R.sign('SW', 'EA'), say('SW', 'Presents', 'WM', 1.8), R.cut('SW'))),
          beat('The SW invests each Candidate with the badge', seq(...each((c) => seq([face(c, 'SW'), face('SW', c)], say('SW', 'Invests with the badge', c, 1.4), face(c, 'E'))), face('SW', 'E'), say('WM', 'Remarks', 'C1', 2.4))),
        ],
      },
      {
        title: 'North-East Corner',
        beats: [
          beat('The line moves on to the NE part of the Lodge; the Candidates face S', seq(R.line(PAIRS, 'lineNE'), face(CANDS, 'S'))),
          beat('The WM addresses the Candidates; the JD steps out in front of the WM, facing them, and makes the appeal',
            seq(say('WM', 'Addresses', 'C1', 3), mv('JD', 'E', 'C1'), say('JD', 'Appeals', 'C1', 1.8), say('C1', 'Answer', 'JD', 1.2))),
          beat('The JD turns to the WM and reports, then returns to his place in the line',
            seq(face('JD', 'WM'), R.sign('JD', 'EA'), say('JD', 'Reports', 'WM', 1.8), R.cut('JD'), mv('JD', [200, 310], 'E'), say('WM', 'Explains', 'C1', 2.4))),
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
            seq({ procession: PAIRS, route: [[152, 150], [300, 150], [560, 296]] }, face(LINE, 'E'), salute(CANDS, 'EA'))),
          beat('The Deacons return to their seats',
            mv('JD', 'home', 'E', { via: [[600, 300], [600, 180]] }), mv('AD1', 'home', 'N', { via: [[360, 330], [330, 200]], delay: 0.3 }),
            mv('AD2', 'home', 'N', { via: [[360, 330], [330, 200]], delay: 1.2 }), mv('SD', 'home', 'S', { via: [[400, 330], [150, 330]], delay: 2 })),
          beat('The IG goes to the door and opens it; the Candidates leave the Lodge',
            seq(mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, mv('IG', 'IGaside', 'S'), { procession: CANDS, route: [[620, 360], [690, 408], [886, 410]] })),
          beat('The IG closes the door and resumes his seat', seq({ door: 'closed', by: 'IG' }, mv('IG', 'home', 'E'))),
        ],
      },
      {
        title: 'Return and Charge',
        beats: [
          beat('The Tyler knocks; the IG rises in front of his chair and reports to the JW',
            seq(knock(3, 'doorway', 'TY'), mv('IG', 'IGfront', 'E'), R.sign('IG', 'EA'), say('IG', 'Reports', 'JW'))),
          beat("At the WM's nod the JW, seated, knocks once; the IG cuts the sign, goes to the door and looks out",
            seq(knock(1, 'JW', 'JW'), R.cut('IG'), mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, say('TY', 'The Candidates on their return', 'IG'))),
          beat('The IG closes the door and reports; the WM directs him to admit',
            seq({ door: 'closed', by: 'IG' }, mv('IG', 'IGfront', 'E'), R.sign('IG', 'EA'), say('IG', 'Reports', 'WM'), say('WM', 'Admit them', 'IG', 1.4), R.cut('IG'))),
          beat('The Deacons follow the IG to the door (the SD furthest in, as his Candidate is the first back in)',
            mv('IG', 'door', 'W'), mv('SD', [494, 350], 'E', { via: [[150, 396], [470, 396]] }), dr('AD2', [540, 350], 'E', { via: [[540, 290]] }),
            { delay: 1.2, ...dr('AD1', [586, 350], 'E', { via: [[586, 290]] }) }, dr('JD', [632, 350], 'E', { via: [[632, 300]], delay: 2 })),
          beat('The IG admits the Candidates, each coming to stand beside his Deacon; all face E',
            seq({ door: 'open', by: 'IG' }, mv('IG', 'IGaside', 'S'), { procession: ['C4', 'C3', 'C2', 'C1'], route: [[700, 400], [494, 400]] }, face(CANDS, 'E'))),
          beat('The IG closes the door and sits; the Candidates salute the WM',
            seq({ door: 'closed', by: 'IG' }, mv('IG', 'home', 'E')), salute(CANDS, 'EA')),
          beat('The WM delivers the Charge; the Candidates remain standing where they are', say('WM', 'Delivers the Charge', 'C1', 5)),
          beat('The Deacons take the Candidates to their seats and resume their own',
            seq(R.seatHim('SD', 'C4', R.SEATS_N[0], [150, 400], 'S', { via: [[300, 380]] }),
              R.seatHim('AD2', 'C3', R.SEATS_N[1], [238, 400], 'S', { via: [[360, 380]] }),
              R.seatHim('AD1', 'C2', R.SEATS_N[2], [486, 400], 'S'),
              R.seatHim('JD', 'C1', R.SEATS_N[3], [574, 400], 'S'))),
          beat('The Deacons return to their seats',
            mv('SD', 'home', 'S'), dr('AD2', 'home', 'N', { delay: 0.3 }), dr('AD1', 'home', 'N', { delay: 1.6 }),
            dr('JD', 'home', 'E', { delay: 0.6 })),
        ],
      },
    ],
  });

  // ======================= Multiple candidates, second version =======================
  // Built from the single-candidate ceremony: the same report at the door, admission and prayer,
  // changed only where there are several Candidates (each brought in to stand beside his Deacon, the
  // AD1 and AD2 conducting the second and third, and the line taken round together). Where the
  // Candidates go after that follows the first multiple version.
  const M1 = Tessellate.ceremonies.find((c) => c.id === 'first-multiple');
  // The Deacons wait in a column from the NW point going S, facing N, each to collect his Candidate.
  const COLUMN = { JD: [592, 350], AD1: [592, 304], AD2: [592, 258], SD: [592, 212] };
  // Each Candidate's place in the line in the West, facing E, his Deacon close behind him.
  const SLOT = { C1: [446, 171], C2: [446, 217], C3: [446, 263], C4: [446, 309] };
  const GUIDE = { C1: 'JD', C2: 'AD1', C3: 'AD2', C4: 'SD' };
  // Admitted, the Candidate stands just inside the door; his Deacon comes from the column to his
  // right, and leads him along the N and up to his place in the line.
  const OUT = R.OUTSIDE;
  // As each Deacon leaves the front of the column, those behind him each move up one place.
  const QUEUE = ['JD', 'AD1', 'AD2', 'SD'];
  const SPOTS = QUEUE.map((d) => COLUMN[d]);
  const collect = (c) => {
    const k = QUEUE.indexOf(GUIDE[c]);
    return seq(mv(c, 'inC', 'E'), [
      seq(dr(GUIDE[c], 'inR', 'E'),
        // The JD and SD carry on round their Candidates to the ends of the line, ready for the prayer;
        // the ADs end behind theirs.
        esc(GUIDE[c], c, SLOT[c], c === 'C1' ? 'prayerS' : c === 'C4' ? 'prayerN' : [SLOT[c][0] + 40, SLOT[c][1]], 'E',
          { via: [[520, 386], [466, 360]], pivot: 'candidate' })),
      seq({ wait: 1.6 }, QUEUE.slice(k + 1).map((d, j) => mv(d, SPOTS[j], 'N'))),
    ]);
  };
  const admitNext = (c, i) => beat(`The Tyler brings the ${['second', 'third', 'fourth'][i - 1]} Candidate to the door; the IG steps back into the doorway and applies the poniard as he steps to the threshold, then stands aside; the Candidate is admitted and his Deacon collects him and leads him to his place in the line`,
    seq([seq(mv('TY', [OUT[i][0], 366], 'E'), esc('TY', c, OUT[0], [748, 366], 'E')), mv('IG', 'door', 'W')],
      mv(c, 'threshold', 'E'), pose('IG', 'raise', 'threshold'), { wait: 0.6 }, pose('IG', 'stand'),
      mv('IG', 'IGaside', 'S'), collect(c)));
  // Where the line stands before each Warden (the same distance from each pedestal), where the Warden
  // stands in front of each Candidate, and where the JD and SD stand at the ends of the line by the SW.
  const FRONT_JW = { C1: [431, 124], C2: [387, 124], C3: [341, 124], C4: [295, 124] };
  const FRONT_SW = { C1: [598, 309], C2: [598, 263], C3: [598, 217], C4: [598, 171] };
  const SW_ENDS = { JD: [552, 355], SD: [552, 125] };
  // Where the line stands to be presented: facing E, the first Candidate at the S end, each Deacon
  // behind his Candidate and the SD at the N end; the SW on the first Candidate's right.
  const PRESENT = { C1: [432, 162], JD: [474, 162], C2: [432, 208], AD1: [474, 208], C3: [432, 254], AD2: [474, 254],
    C4: [432, 300], SD: [432, 346], SW: [432, 120] };
  // Leaving the JW: each Deacon stands where the Candidate ahead stood (the JD where he is) with his
  // Candidate wheeled round to his S, on the S edge of the carpet, all facing W.
  // Each pair in turn: the Deacon (after the first) steps into the place the Candidate ahead has left,
  // wheels his Candidate round to his S, and they set off W along the S edge for the SW as soon as
  // they face W, while the next pair does the same behind them.
  const toSW = (i) => {
    const [g, c] = PAIRS[i];
    // The SD stops in line with the ADs, his Candidate in front of him in his place, then goes round
    // behind him to his left (the S end of the line).
    const walk = g === 'SD'
      ? seq(esc(g, c, [512, 130], [512, 171], 'W'),
        { pairTurn: [g, c], to: SLOT_SW[c], guideTo: [512, 171], about: 'guide', face: 'W' },
        mv('SD', SW_ENDS.SD, 'W', { via: [[512, 128]] }))
      : esc(g, c, SLOT_SW[c], SLOT_SW[g], 'W', { via: [[540, 150]], pivot: 'candidate', turnRadius: 44 });
    const stepIn = { AD1: dr('AD1', ROW.AD1, 'W', { via: [[431, 210]] }), AD2: dr('AD2', ROW.AD2, 'W', { via: [[387, 210]] }),
      SD: dr('SD', ROW.SD, 'W', { via: [[270, 214], [341, 214]] }) }[g];
    return seq(...(stepIn ? [stepIn] : []), { pairTurn: [g, c], to: ROW[c], guideTo: ROW[g], face: 'W' },
      i + 1 < PAIRS.length ? [walk, toSW(i + 1)] : walk);
  };
  const ROW = { JD: [477, 170], C1: [477, 130], AD1: [431, 170], C2: [431, 130], AD2: [387, 170], C3: [387, 130],
    SD: [341, 170], C4: [341, 130] };
  // Each pair's place before the SW: the Candidates in a line facing W, the ADs behind theirs, and
  // the JD and SD at the two ends.
  const SLOT_SW = { C1: [552, 309], C2: [552, 263], C3: [552, 217], C4: [552, 171],
    JD: SW_ENDS.JD, AD1: [512, 263], AD2: [512, 217], SD: SW_ENDS.SD };
  // A Warden comes out and stands in front of each Candidate in turn to be struck thrice on the right
  // shoulder; goes back to his seat and questions the JD; then comes out again to say 'Enter free' to each.
  // face: the way he faces the Candidates; o.out / o.back: his way out of and back to his seat.
  const wardenBeats = (W, front, face, o) => [
    beat(`The ${W} comes out and stands in front of each Candidate in turn; each strikes him thrice on the right shoulder`,
      seq(...each((c, i) => seq(mv(W, front[c], face, i ? {} : { via: o.out }), { tap: 3, by: c, target: W })))),
    beat(`The ${W} returns to his seat and questions the JD, who answers for the Candidates`,
      seq(mv(W, 'home', null, { via: o.back }), say(W, 'Questions', 'JD', 1.8), say('JD', 'Answers for the Candidates', W, 2))),
    beat(`The ${W} comes out again and says 'Enter free' to each Candidate in turn, then resumes his seat`,
      seq(...each((c, i) => seq(mv(W, front[c], face, i ? {} : { via: o.out }), say(W, 'Enter free…', c, 1.3))),
        mv(W, 'home', null, { via: o.back }))),
  ];
  // The JW's step: the JD strikes him with the first Candidate's hand (as with a single Candidate).
  const jwStep = Object.assign({}, M1.steps[4], {
    beats: M1.steps[4].beats.map((b, i) => (i === 1
      ? beat("The JW comes out of his seat; the JD strikes him thrice on the right shoulder with the first Candidate's hand",
        seq(mv('JW', 'JWout', 'N', { via: [[406, 38], [406, 90]] }), { tap: 3, by: 'C1', target: 'JW' }))
      : i === 2
        ? beat('The JW returns to his seat (sitting by the E side) and questions the JD',
          seq(mv('JW', 'home', 'N', { via: [[318, 100], [318, 38]] }), say('JW', 'Questions', 'JD', 1.8), say('JD', 'Answers for the Candidates', 'JW', 2)))
        : b)),
  });

  Tessellate.ceremonies.push({
    id: 'first-multiple2', ceremony: 'first', candidates: 'multiple2',
    title: 'Initiation', subtitle: 'Multiple candidates (2) · First Degree',
    source: 'Emulation working, adapted for four candidates',
    places: M1.places,
    officers: R.officers({ candidates: R.candidates(4) }),
    steps: [
      { title: 'Announcing the Candidates', beats: R.report({ tyKnocks: 3, jwKnocks: 3, sign: 'EA' }) },
      {
        title: 'Admission',
        beats: [
          beat('The IG takes the poniard and goes to the door; the Deacons and Assistant Deacons line up from the NW point going S, facing N, to await their Candidates',
            { hold: 'poniard', who: 'IG' }, mv('IG', 'door', 'W'),
            dr('JD', COLUMN.JD, 'N'), dr('AD1', COLUMN.AD1, 'N'), { delay: 1.2, ...dr('AD2', COLUMN.AD2, 'N') },
            dr('SD', COLUMN.SD, 'N', { delay: 2.5 })),
          beat('The IG opens the door and applies the poniard to the first Candidate, then stands aside',
            seq({ door: 'open', by: 'IG' }, mv('C1', 'threshold', 'E'), pose('IG', 'raise', 'threshold'), { wait: 0.8 }, pose('IG', 'stand'),
              mv('IG', 'IGaside', 'S'))),
          beat('The first Candidate is admitted; the JD collects him and leads him to the head of the line in the West, then goes to the S end of the line', collect('C1')),
          ...['C2', 'C3', 'C4'].map((c, i) => admitNext(c, i + 1)),
          beat("The IG closes the door, lays the poniard on the SW's pedestal and resumes his seat",
            seq({ door: 'closed', by: 'IG' }, mv('IG', 'atSWped', 'W'), { hold: null, who: 'IG' }, mv('IG', 'home', 'E'))),
          beat('The WM questions the Candidates', seq(say('WM', 'Questions', 'C1', 1.6), say('C1', 'Answer together', 'WM', 1.2))),
        ],
      },
      {
        title: 'Prayer',
        beats: [
          beat('The Candidates kneel where they stand, the JD and SD at either end of the line', pose(CANDS, 'kneel')),
          beat("The WM and Wardens each knock once; all stand with the sign of reverence; the Deacons at either end cross their wands over the Candidates' heads; the WM says the prayer",
            seq(R.threeKnocks(), [R.sign('ALL', 'R'), pose(['JD', 'SD'], 'raise', 'westLineMid'), say('WM', 'Prayer', null, 3.4)], say('IPM', 'Responds', null, 1.2),
              R.cut('ALL'))),
          beat('The Candidates rise; the Deacons lower their wands and return beside them',
            pose([...CANDS, 'JD', 'SD'], 'stand'), mv('JD', 'JDinLine', 'E', { via: [[488, 125]] }), mv('SD', 'SDinLine', 'E', { via: [[488, 355]] })),
        ],
      },
      {
        title: 'Perambulation',
        beats: [
          beat('The WM and Wardens each knock once; the WM tells the Brethren the Candidates will pass in view',
            seq(R.threeKnocks(), say('WM', 'Announces', null, 2))),
          beat("The Deacons lead the Candidates in a line up the N, squaring the NE and SE corners, before the JW; all face S; the JD and SD step to the ends of the line",
            seq({ procession: PAIRS, route: [[510, 150], [572, 150], [572, 330], [152, 330], 'JWturn', 'JWline'] }, face(LINE, 'S'),
              [mv('JD', [477, 170], 'S', { via: [[474, 204]] }), mv('SD', [246, 170], 'S', { via: [[249, 204]] })])),
          ...wardenBeats('JW', FRONT_JW, 'N', { out: [[406, 38], [406, 90]], back: [[318, 100], [318, 38]] }),
        ],
      },
      {
        title: 'Perambulation to the SW',
        beats: [
          beat("The JD stands still and wheels the first Candidate round to his S, and as soon as they face W they set off along the S edge; each Assistant Deacon and then the SD steps into the place the Candidate ahead has left, wheels his own Candidate round to his S and follows; each pair squares round the SW corner and halts before the SW, all facing W, the JD and SD going to the ends of the line",
            toSW(0)),
          ...wardenBeats('SW', FRONT_SW, 'E', { out: [[684, 296], [630, 300]], back: [[630, 186], [684, 186]] }),
          beat("The JD steps behind the first Candidate and the SD behind the fourth; pair by pair the line wheels E a square and back S along the back of the line, so that the Candidates stand in a line facing E with the first at the S end, each Deacon behind his Candidate (the SD at the N end)",
            seq([mv('JD', [516, 309], 'W', { via: [[516, 340]] }), mv('SD', [516, 171], 'W', { via: [[516, 140]] })],
              // (The SD stops behind the fourth Candidate, then walks round behind him to the N end.)
              PAIRS.map(([g, c], i) => ({ delay: i * 2.4, ...seq(
                esc(g, c, PRESENT[c], g === 'SD' ? [474, PRESENT[c][1]] : PRESENT[g], 'E', { via: [[534, 332], [453, 332]], turnRadius: 30, pivot: 'candidate' }),
                ...(g === 'SD' ? [mv('SD', PRESENT.SD, 'E', { via: [[474, 346]] })] : [])) })))),
          beat('The SW leaves his seat by the N side and comes round to stand on the right of the first Candidate; he presents the Candidates to the WM; the WM questions them',
            seq(mv('SW', PRESENT.SW, 'E', { via: [[684, 296], [620, 300], [620, 112], [470, 112]] }),
              R.sign('SW', 'EA'), say('SW', 'Presents the Candidates', 'WM', 2), R.cut('SW'), say('WM', 'Questions', 'C1', 2.4), say('C1', 'Answer together', 'WM', 1.4))),
          beat('The SW returns to his seat by the S side', mv('SW', 'home', 'E', { via: [[470, 112], [620, 112], [684, 186]] })),
        ],
      },
      ...M1.steps.slice(6, 10),
      {
        title: 'Retiring',
        beats: [
          beat("The Deacons lead the Candidates directly to the N of the SW's pedestal; all face E",
            seq({ procession: PAIRS, route: [[152, 150], [300, 150], [560, 296]] }, face(LINE, 'E'))),
          beat('The Candidates salute the WM as Masons before leaving the Lodge', salute(CANDS, 'EA')),
          beat('The Deacons lead them to the door; the IG goes ahead, opens it and stands aside',
            seq(mv('IG', 'door', 'W'), { door: 'open', by: 'IG' }, mv('IG', 'IGaside', 'S')),
            seq({ wait: 1.5 }, { procession: PAIRS, route: [[600, 372], [650, 408]] })),
          beat('The Candidates leave the Lodge one after another; the IG closes the door',
            seq({ procession: CANDS, route: ['threshold', [886, 410]] }, { door: 'closed', by: 'IG' })),
          beat('The Deacons and the IG resume their seats',
            mv('IG', 'home', 'E'), mv('JD', 'home', 'E', { via: [[600, 300], [600, 180]], delay: 0.6 }),
            mv('AD1', 'home', 'N', { via: [[360, 330], [330, 200]], delay: 0.3 }), mv('AD2', 'home', 'N', { via: [[360, 330], [330, 200]], delay: 1.2 }),
            mv('SD', 'home', 'S', { via: [[400, 330], [150, 330]], delay: 2 })),
        ],
      },
      ...M1.steps.slice(11),
    ],
  });
})();
