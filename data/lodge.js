/* Standard lodge room, laid out like the MetGL "Multiple Candidate Initiation" deck:
   East on the left, West on the right, South at the top, North at the bottom.
   Scale: one carpet square is 20 units and an officer is about two squares across
   (token radius 20), so the room is drawn roughly to life. */
window.Tessellate = window.Tessellate || {};
Tessellate.lodge = {
  name: 'Standard lodge room',
  viewBox: [-40, -18, 960, 518],
  tokenRadius: 20,
  // Side-by-side spacing of a Deacon and Candidate walking as a pair: two squares, so when
  // squaring the pair fills the outer lane and the inner lane exactly.
  pairWidth: 40,
  // On all four sides the officers sit 60 units from the carpet's border (seat, desk, then a
  // stool-width gap), and the walls leave the same 8-unit gap behind every row of seats.
  room: { x: 12, y: 10, w: 700, h: 460 },
  anteroom: { x: 712, y: 336, w: 200, h: 134 },
  // Deep enough N and S for the Chaplain's seat (S of the IPM) to sit wholly on it.
  dais: { x: 12, y: 68, w: 68, h: 344 },
  door: { hinge: [712, 376], length: 62, closed: 90, open: 172 },
  // The mosaic pavement fills the floor between the three Principal Officers' pedestals,
  // leaving just enough room for the kneeling stools: 25 x 13 squares,
  // inside a tessellated border (red lozenges on blue) 12 units wide.
  pavement: { x: 112, y: 110, w: 500, h: 260, tile: 20, border: 12 },
  // Each Principal Officer sits directly at his pedestal (a desk).
  furniture: [
    // All desks are the same depth (14); the pedestals are all 44 x 14, turned to face their officer.
    { label: "WM's pedestal", x: 62, y: 218, w: 14, h: 44, kind: 'pedestal' },
    { label: "SW's pedestal", x: 648, y: 218, w: 14, h: 44, kind: 'pedestal' },
    { label: "JW's pedestal", x: 340, y: 60, w: 44, h: 14, kind: 'pedestal' },
    // Kneeling stools: two before the WM (multiple candidates), one before the SW. Those with an id
    // can be moved by a ceremony (e.g. the SW's stool is brought onto the floor for the prayer). The JW's pedestal
    // and the Secretary & Treasurer's table sit as far from the carpet as the WM's and SW's, leaving
    // the same gap where a kneeling stool could go.
    // `only` limits a piece to single- or multiple-candidate ceremonies: one stool before the WM
    // for a single Candidate, two for several.
    { id: 'stoolE', label: 'Kneeling stool', x: 80, y: 211, w: 14, h: 58, kind: 'stool', only: 'single' },
    { id: 'stoolE1', label: 'Kneeling stool', x: 80, y: 180, w: 14, h: 58, kind: 'stool', only: 'multiple' },
    { id: 'stoolE2', label: 'Kneeling stool', x: 80, y: 242, w: 14, h: 58, kind: 'stool', only: 'multiple' },
    { id: 'stoolW', label: 'Kneeling stool', x: 630, y: 211, w: 14, h: 58, kind: 'stool' },
    { label: 'Secretary & Treasurer', x: 308, y: 406, w: 108, h: 14, kind: 'table' },
  ],
  compass: [
    { text: 'EAST', x: -12, y: 244, rotate: -90 },
    { text: 'WEST', x: 736, y: 230, rotate: 90 },
    { text: 'SOUTH', x: 358, y: 0, rotate: 0 },
    { text: 'NORTH', x: 358, y: 492, rotate: 0 },
  ],
  // Spare chairs for the brethren, beyond the officers' own seats (which come from the ceremony).
  // Seats in a row are 48 apart (a chair is 44 across, so a 4-unit gap), except that a whole chair's
  // space is left either side of the JW and either side of the SW.
  chairs: [
    [506, 38], [554, 38], [602, 38],                         // South, West of the Brother
    [170, 442], [218, 442],                                  // North, beside the SD (in line with AD1, AD2)
    [506, 442], [554, 442], [602, 442],                      // North, in line with the South row's spare chairs
  ],
  // Named places, usable anywhere a point is expected (to: 'SW', via: ['NE'], target: 'C').
  // Those on the carpet sit on the outer lane: the middle of the outer two squares.
  places: {
    SE: [132, 130], S: [362, 130], SW: [592, 130],
    E: [132, 240], C: [362, 240], W: [592, 240],
    NE: [132, 350], N: [362, 350], NW: [592, 350],
    JD: [592, 144],      // on the lane, level with the JD's seat
    IG: [592, 336],      // on the lane, level with the IG's seat
    SD: [132, 350],      // the SD's corner (same as NE)
    KWM: [100, 240],     // kneeling at the WM's pedestal
    NWM: [48, 318],      // North of the WM, on the dais
    door: [684, 406],    // just inside the lodge door
    IGaside: [690, 448], // the IG holding the door open, stepped aside so others can pass
    TYaside: [800, 362], // the Tyler standing aside as the door opens
    doorway: [712, 407], // the door itself (where knocks are shown)
  },
};
