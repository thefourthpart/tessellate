# Tessellate

A browser-based trainer for Masonic **floorwork**: where each officer walks, faces and what they carry during a ceremony.

Each officer is an avatar on a plan of the lodge room. A ceremony is a script of short *beats* (move, face, kneel, speak to, knock, hold an item…) that plays as a smooth animation you can scrub, step through, slow down, or follow from one officer's point of view.

- **Proposal:** [docs/PROPOSAL.md](docs/PROPOSAL.md)
- **Prototype:** `index.html`, the first five stages of *Initiation: multiple candidates*, laid out from the MetGL Virtual LOI deck. The floorwork is illustrative and needs checking by a DC or Preceptor.

## Run it

No build step. Serve the folder and open it in any modern browser:

```
python tools/serve.py
```

then visit <http://localhost:8765>. (Double-clicking `index.html` also works in most browsers.)

Keys: **Space** play/pause · **← / →** previous/next beat · **Home** restart.

## Layout

```
index.html                 app shell
css/app.css                styling (navy / gold, in the UGLE manner)
js/engine.js               compiles a ceremony script into timed tracks; state at time t
js/app.js                  SVG renderer, timeline, follow mode, running order
data/lodge.js              room plan: walls, door, pedestals, pavement, named places
data/ritual.js             shared building blocks: officers, stations, report, admission, prayer, retire/return
data/first-degree.js       Initiation, single and multiple candidates
data/second-degree.js      Passing, single and multiple candidates
data/third-degree.js       Raising, single and multiple candidates
tools/serve.py             no-cache local dev server
```

## Writing floorwork

### Where a script appears

The picker in the top bar lists Opening, First Degree, Second Degree, Third Degree, Installation
and Closing; the three degrees also get a **Single / Multiple** candidate toggle. A script says
where it belongs with two fields, and anything not yet scripted shows the empty lodge with a notice:

```js
ceremony: 'first',        // 'opening' | 'first' | 'second' | 'third' | 'installation' | 'closing'
candidates: 'multiple',   // degrees only: 'single' | 'multiple'
```

The address remembers the choice (e.g. `index.html#second-single`), so a link opens straight to it.

### Named locations

Anywhere a point is expected you can give `[x, y]` or a name from `places` in `data/lodge.js`.
Tick **Locations** under the plan to see them all.

| Name | Where |
|---|---|
| `SE`, `S`, `SW`, `E`, `C`, `W`, `NE`, `N`, `NW` | corners, side midpoints and centre of the carpet (on the outer lane) |
| `JD`, `IG` | on the outer lane, level with that officer's seat |
| `SD` | the SD's corner (same as `NE`) |
| `KWM` | kneeling at the WM's pedestal |
| `NWM` | North of the WM, on the dais |
| `door` / `doorway` | just inside the door (where the IG stands at it) / the door itself |
| `IGaside`, `TYaside` | the IG holding the door open, stepped aside to let others pass; the Tyler standing aside |
| `home` | (in `to`) the moving officer's own seat |

A ceremony can add its own places in a `places: { … }` block at the top of its file (the
Initiation names its waiting spots, the line in the West, the Prayer positions, the line before
the JW and so on). On the **Locations** overlay the lodge's places are pink and the ceremony's green.

In `face:` an officer's id wins over a place, so `face: 'JD'` means "face the Junior Deacon".

### Movement rules

Give a `move` (or a `procession`) a `path`:

- **`path: 'square'`**: squaring the lodge. Step onto the lane, walk round it turning square at
  each corner, then step off to the target if it is off the carpet. A target on the carpet is
  squared to its point on the lane. Goes sunwise (E → S → W → N) unless `dir: 'against'` or
  `dir: 'shortest'`.
- **`path: 'direct'`**: step onto the lane if starting off the carpet, then straight to the target
  (stepping off the lane at the end if the target is off the carpet).
- **no `path`**: freeform, straight through `via` points to `to` exactly as written. Use sparingly.

Lanes run round the carpet, counted in squares from its edge to the walking line:

| `lane` | Line | Used for |
|---|---|---|
| `'outer'` (1, default) | middle of the outer two squares | one person squaring |
| `'inner'` (3) | one set of two squares further in | the second person when two square together |
| `'pair'` (2, processions of pairs) | between the two | a Deacon and Candidate side by side: the Candidate on the outer lane, the Deacon on the inner |
| any number | that many squares in | e.g. `lane: 4` |

```js
{ move: 'JD', path: 'square', to: 'NW', face: 'E' }        // square the lodge to the NW
{ move: 'SD', path: 'direct', to: 'S' }                     // step out, then straight to the S
{ move: 'JD', path: 'square', lane: 'inner', to: 'home' }   // square back to his seat on the inner lane
{ procession: PAIRS, path: 'square', to: 'NE' }             // perambulate in pairs to the NE
```

`via` works with paths too: each `via` point is reached by the same rule in turn.

Processions concertina: a unit that would close within an officer's width of the one ahead
(for instance while the inner Deacon ahead wheels round a corner) pauses briefly and then catches up.

### The Craft ceremonies

The three degrees follow the rubric (stage directions) of Emulation working, each for a
single Candidate and for two or more (the First Degree multiple keeps the MetGL deck's choreography
for its first five stages and has four Candidates; the Second and Third have two). The Opening in
the higher degree is shown as a single "not shown" beat. **All of it is illustrative and needs
checking by a DC or Preceptor**; cues describe movement only.

Recurring pieces live in `data/ritual.js` so the degree files read like the stage directions:
`R.report` (the alarm and colloquy at the door), `R.admit`, `R.prayer`, `R.retire`, `R.returnIn`,
`R.line` (pairs squaring the lodge) and shorthand such as `mv`, `sq`, `dr`, `say`, `seq`, `beat`.
Stations named in the ritual are places, e.g. `SWsC` (before the SW, facing him), `SWnC` (N of it),
`JWc` (before the JW, facing him), `WMc` (before the WM's pedestal), `NEc`, `SEc`.

### More actions

| Action | Example | Effect |
|---|---|---|
| furniture | `{ furniture: 'stoolW', to: 'prayerStool', by: 'SD' }` | Moves a piece (its centre) to a point. |
| furniture | `{ furniture: 'sheet', show: true }` | Lays a piece out (or takes it up with `show: false`). A ceremony can bring its own pieces in a `furniture: [...]` list, with `hidden: true` to start them out of sight. |
| lights | `{ lights: 'dim' }` / `{ lights: 'on' }` | Lowers or restores the lights. |
| pose | `{ pose: 'lie', who: 'C1' }` | Lying down (as well as `kneel`, `raise`, `stand`). |
| move | `{ move: 'C1', to: 'foot', backwards: true }` | Steps back along the path, still facing the way he came. |
| hold | `{ hold: 'plumb', who: 'JW' }` | Items: `wand`, `gavel`, `poniard`, `sword`, `square`, `compasses`, `plumb`, `level`. |
| sign | `{ sign: 'EA', who: 'JW' }`, `R.sign('ALL', 'R')`, `R.cut('JW')`, `R.salute('C1', 'EA', 'FC')` | Shows a sign as a tag at the bottom right of the token: `F` (fidelity), `R` (reverence), `EA`, `FC`, `MM`, `G` (grand or royal). Held until cut, or for `dur` seconds. `who: 'ALL'` is every officer in the Lodge (`except` leaves some out). A salute gives each sign in turn. |

**Items carried.** Officers hold an item only while the ritual says so (`hold`). The Deacons have
`carries: 'wand'`, and the wand is a real object: it rests across a Deacon's chair while he sits
there. Each time he gets up he takes it with him if he will need it before he sits down again (to
escort a Candidate, raise it over him, or hand it to someone), and otherwise leaves it at his chair;
he can only pick it up again there. Deacons leaving their seats in the same beat all stand and take up their wands together at its start, even if one then waits a moment before moving off. This is worked out from the script, so nothing needs marking
(`R.noWand` is no longer needed). `{ hold: false }` means empty-handed (the JD giving his wand to the WM). Deacons square the lodge only when escorting a Candidate; otherwise
their moves are direct.

**Escorting.** A Candidate never moves on his own except to come in through the door, to rise and
stand beside his Deacon, or to leave the Lodge. Every other move is an escort:

```js
R.esc('JD', 'C1', 'SWnC', 'SWnL', 'E', { via: [[566, 226]], wheel: 'anticlockwise' })
// { escort: ['JD', 'C1'], to: <Candidate's place>, guideTo: <Deacon's place>, face, via, path, lane, wheel }
```

Before setting off the pair turns to face the way they are going, the Candidate turning on the
spot while his Deacon walks round behind him to his right (if that would take the Deacon into
someone, they turn about the point between them, or the Deacon turns on the spot instead). They
walk side by side (squaring if `path: 'square'`), then turn together into their two places and
face as given. Whenever they turn, both face the same way: they never spin about each other. A lone
pair leading a line (e.g. with the JD following) turns the same way; lines of several pairs are
drawn up by the script already facing their way. `TessellateApp.audit()` lists any Candidate move with nobody walking alongside him.

Processions take units of one, two or three abreast: `[['SD', 'C1'], 'JD']` is the SD conducting
the Candidate with the JD following close behind.

### Checking a script

In the browser console, `TessellateApp.check()` compiles every ceremony and lists, beat by beat, any
two officers whose centres come within 33 units of each other (tokens are 40 across), plus any errors
in the scripts. An empty list means nobody walks through anybody.

