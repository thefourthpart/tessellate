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
data/initiation-multiple.js  ceremony script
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
| `door` / `doorway` | just inside the door / the door itself |
| `IGdoor`, `TYaside` | the IG at the door, clear of it as it opens; the Tyler standing aside |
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
