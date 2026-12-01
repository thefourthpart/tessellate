/* Initiation with multiple candidates. Floorwork adapted from the MetGL
   "Multiple Candidate Initiation" deck (stages 1–5). ILLUSTRATIVE ONLY: this needs
   checking by a DC or Preceptor before anyone learns from it.
   Cues describe the movement only; no ritual text is included. */
window.Tessellate = window.Tessellate || {};
(function () {
  const PAIRS = [['JD', 'C1'], ['AD1', 'C2'], ['AD2', 'C3'], ['SD', 'C4']];
  const LINE = PAIRS.flat();
  const CANDS = ['C1', 'C2', 'C3', 'C4'];

  Tessellate.ceremonies = Tessellate.ceremonies || [];
  Tessellate.ceremonies.push({
    id: 'initiation-multiple',
    // Where it appears in the ceremony picker.
    ceremony: 'first',
    candidates: 'multiple',
    title: 'Initiation',
    subtitle: 'Multiple candidates · First Degree',
    source: 'Adapted from the MetGL Virtual LOI deck',
    // Places particular to this ceremony (the lodge's own named places are in data/lodge.js).
    places: {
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
    },
    officers: [
      { id: 'WM', name: 'Worshipful Master', group: 'principal', home: [40, 240], face: 'W', hold: 'gavel' },
      { id: 'SW', name: 'Senior Warden', group: 'principal', home: [684, 240], face: 'E', hold: 'gavel' },
      { id: 'JW', name: 'Junior Warden', group: 'principal', home: [362, 38], face: 'N', hold: 'gavel' },
      { id: 'SD', name: 'Senior Deacon', group: 'deacon', home: [122, 442], face: 'S', hold: 'wand' },
      { id: 'JD', name: 'Junior Deacon', group: 'deacon', home: [684, 144], face: 'E', hold: 'wand' },
      { id: 'DC', name: 'Director of Ceremonies', group: 'assistant', home: [122, 38], face: 'N', hold: 'wand' },
      { id: 'AD1', name: 'Assistant Deacon (1)', group: 'assistant', home: [170, 38], face: 'N' },
      { id: 'AD2', name: 'Assistant Deacon (2)', group: 'assistant', home: [218, 38], face: 'N' },
      { id: 'IG', name: 'Inner Guard', group: 'officer', home: [684, 336], face: 'E', hold: 'poniard' },
      { id: 'IPM', name: 'Immediate Past Master', group: 'officer', home: [40, 192], face: 'W' },
      { id: 'CH', name: 'Chaplain', group: 'officer', home: [40, 144], face: 'W' },
      { id: 'SEC', name: 'Secretary', group: 'officer', home: [386, 442], face: 'S' },
      { id: 'TR', name: 'Treasurer', group: 'officer', home: [338, 442], face: 'S' },
      { id: 'PM', name: 'Past Master', group: 'officer', home: [266, 38], face: 'N' },
      { id: 'Bro', name: 'Brother (Working Tools)', group: 'officer', home: [458, 38], face: 'N' },
      { id: 'TY', name: 'Tyler', group: 'tyler', home: [750, 364], face: 'E', hold: 'sword' },
      { id: 'C1', name: 'Candidate 1', group: 'candidate', home: [748, 410], face: 'E' },
      { id: 'C2', name: 'Candidate 2', group: 'candidate', home: [794, 410], face: 'E' },
      { id: 'C3', name: 'Candidate 3', group: 'candidate', home: [840, 410], face: 'E' },
      { id: 'C4', name: 'Candidate 4', group: 'candidate', home: [886, 410], face: 'E' },
    ],
    steps: [
      {
        title: 'Announcing the Candidates',
        beats: [
          { text: 'The Tyler prepares the Candidates', do: [{ focus: ['TY', ...CANDS], dur: 2.2 }] },
          { text: 'The Tyler gives three knocks', do: [{ knock: 3, at: 'doorway', by: 'TY' }] },
          { text: 'The IG informs the JW', do: [{ say: 'Reports the alarm', from: 'IG', to: 'JW' }] },
          { text: 'The JW replies', do: [{ say: 'Directs him to the door', from: 'JW', to: 'IG' }] },
          {
            text: 'The IG goes to the door and enquires',
            do: [{ seq: [
              { move: 'IG', to: 'IGdoor', face: 'W' },
              { say: 'Enquires', from: 'IG', to: 'TY', dur: 1.6 },
            ] }],
          },
          { text: 'The Tyler replies', do: [{ say: 'Announces the Candidates', from: 'TY', to: 'IG' }] },
          {
            text: 'The IG reports the same to the WM',
            do: [{ seq: [
              { move: 'IG', to: 'home', face: 'E' },
              { say: 'Reports the Candidates', from: 'IG', to: 'WM' },
            ] }],
          },
        ],
      },
      {
        title: 'Admittance',
        beats: [
          {
            text: 'The IG has an exchange with the WM',
            do: [{ seq: [
              { say: 'Directs the admission', from: 'WM', to: 'IG' },
              { say: 'Acknowledges', from: 'IG', to: 'WM', dur: 1.5 },
            ] }],
          },
          {
            text: 'The IG and the Deacons move to the door',
            do: [
              { move: 'IG', to: 'IGdoor', face: 'W' },
              // The JD and ADs square the lodge to the North side; the SD goes directly along the inner lane.
              { move: 'JD', path: 'square', to: 'JDwait', face: 'W' },
              { move: 'AD1', path: 'square', to: 'AD1wait', face: 'W' },
              { delay: 1.2, move: 'AD2', path: 'square', to: 'AD2wait', face: 'W' },
              { move: 'SD', path: 'direct', lane: 'inner', to: 'SDwait', face: 'W' },
            ],
          },
          {
            text: 'The IG opens the door',
            do: [{ door: 'open', by: 'IG' },{ move: 'TY', to: 'TYaside', face: 'E' }],
          },
          {
            text: 'The Deacons collect the Candidates…',
            do: [{ procession: CANDS, route: [[700, 400], 'C1wait'] }],
          },
          {
            text: '…and line them up in the West, facing East',
            do: [{ seq: [
              { procession: PAIRS, route: ['westLineFoot', 'westLine'] },
              { face: 'E', who: LINE },
            ] }],
          },
          {
            text: 'The IG closes the door and resumes his place',
            do: [
              { door: 'closed', by: 'IG' },
              { delay: 0.6, move: 'IG', to: 'home', face: 'E' },
              { delay: 0.6, move: 'TY', to: 'home', face: 'E' },
            ],
          },
        ],
      },
      {
        title: 'Prayer',
        beats: [
          {
            text: 'Kneel for the Prayer; the Deacons ensure the Candidates adopt the Sign of Reverence',
            do: [
              { pose: 'kneel', who: CANDS },
              { move: 'JD', via: [[488, 125]], to: 'prayerS', face: 'N' },
              { move: 'SD', via: [[488, 355]], to: 'prayerN', face: 'S' },
            ],
          },
          {
            text: "The Deacons at either end raise their wands over the Candidates' heads",
            do: [
              { pose: 'raise', who: ['JD', 'SD'], target: 'westLineMid' },
              { delay: 0.6, say: 'Prayer', from: 'CH', dur: 3.2 },
            ],
          },
          {
            text: 'The Candidates rise; the Deacons lower their wands and return beside them',
            do: [
              { pose: 'stand', who: [...CANDS, 'JD', 'SD'] },
              { move: 'JD', via: [[488, 125]], to: 'JDinLine', face: 'E' },
              { move: 'SD', via: [[488, 355]], to: 'SDinLine', face: 'E' },
            ],
          },
        ],
      },
      {
        title: 'Perambulation',
        beats: [
          {
            text: 'Perambulate in a continuous line around the lodge',
            // Stops on the North side, short of the NE corner, so the whole line is on one side.
            do: [{ procession: PAIRS, path: 'square', to: 'perambEnd' }],
          },
        ],
      },
      {
        title: 'Perambulation to the JW',
        beats: [
          {
            text: 'Perambulate to the JW',
            do: [{ seq: [
              // On up the East side, then along four squares in so the line stops a little off the JW's pedestal.
              { procession: PAIRS, route: [[152, 330], 'JWturn', 'JWline'] },
              { face: 'S', who: LINE },
            ] }],
          },
          {
            text: 'The JW comes out of his seat; the JD strikes him thrice on the right shoulder',
            do: [{ seq: [
              [
                { move: 'JW', via: [[406, 38], [406, 90]], to: 'JWout', face: 'N' },
                { move: 'JD', via: [[480, 200]], to: 'JDstrike', face: 'JW' },
              ],
              { tap: 3, by: 'JD', target: 'JW' },
            ] }],
          },
          {
            text: 'The JW questions the JD from his seat',
            do: [{ seq: [
              [
                { move: 'JW', via: [[406, 90], [406, 38]], to: 'home', face: 'N' },
                { move: 'JD', via: [[480, 200]], to: 'JDbyJW', face: 'S' },
              ],
              { say: 'Questions', from: 'JW', to: 'JD', dur: 1.8 },
              { say: 'Answers for the Candidates', from: 'JD', to: 'JW', dur: 2 },
            ] }],
          },
          {
            text: "The JW comes out and says 'Enter free' to each Candidate",
            do: [{ seq: [
              { move: 'JW', via: [[406, 38], [406, 90]], to: 'enterFree1', face: 'N' },
              { say: 'Enter free…', from: 'JW', to: 'C1', dur: 1.3 },
              { move: 'JW', to: 'enterFree2', face: 'N' },
              { say: 'Enter free…', from: 'JW', to: 'C2', dur: 1.3 },
              { move: 'JW', to: 'enterFree3', face: 'N' },
              { say: 'Enter free…', from: 'JW', to: 'C3', dur: 1.3 },
              { move: 'JW', to: 'enterFree4', face: 'N' },
              { say: 'Enter free…', from: 'JW', to: 'C4', dur: 1.3 },
              { move: 'JW', via: [[318, 90], [318, 38]], to: 'home', face: 'N' },
            ] }],
          },
        ],
      },
    ],
  });
})();
