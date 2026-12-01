# Tessellate: a floorwork trainer for the browser

**Status:** proposal and first prototype · December 2026

## 1. The problem

Learning floorwork means learning where to walk, when to move, which way to face and what to carry. Today lodges teach it with:

- **LOI rehearsals.** Good, but only weekly, and they need a room and enough Brethren.
- **Ritual books.** They give the words but very little of the movement.
- **Animated PowerPoints**, such as the Metropolitan Grand Lodge *Multiple Candidate Initiation* deck. They show movement clearly, but they are hard to make, hard to change, only play forwards one click at a time, can't focus on one officer, and need PowerPoint.

The PowerPoint already proves the idea: a top-down plan of the lodge, a token for each officer, one slide per stage and a short line of text for each movement. Tessellate keeps that idea and turns it into a proper tool.

## 2. The concept

> **Each officer is an avatar on a plan of the lodge. A ceremony is a script of *beats*. In each beat, avatars walk to places, turn to face things, kneel, speak to each other, and pick up or put down items.**

The app plays that script as smooth animation that you can scrub, step through, slow down or loop. You can also follow one officer, which dims everyone else so you only learn your own part.

### Who it is for

| User | What they want |
|---|---|
| New officer (e.g. a new JD) | "Show me *only my* moves, slowly, and let me practise them." |
| Preceptor / DC | "Walk the class through the ceremony on a shared screen, and pause to explain." |
| Lodge secretary / LOI | "Adapt the standard floorwork to *our* room layout and number of candidates." |

## 3. Core features

### MVP (the prototype shows most of these)

1. **Lodge floor plan.** Pedestals, seats, the mosaic pavement, the door and the compass points, drawn as crisp SVG that scales from a phone to a projector.
2. **Officer avatars.** Each one is a token labelled with initials, colour-coded by group (Principal Officers, Deacons, assistants, other officers, candidates). A small pointer shows which way they face.
3. **Items held.** Each avatar shows a badge for what it carries: wand, gavel, poniard, sword, and later aprons and working tools. Items can be swapped during a beat and can be *used*, e.g. wands raised over the candidates or a wand striking a Warden's shoulder.
4. **Poses.** Standing, kneeling, reaching with a wand. Later: signs, squaring, saluting.
5. **Interactions.** A dotted line between avatars shows who is addressing whom, with a short cue ("IG reports to WM"), plus knocks at the door and door opening and closing.
6. **Timeline.** Play/pause, step forward and back by beat, a scrubber with chapter marks, speed control, and an option to pause after each beat (works like clicking through the PowerPoint).
7. **Route preview.** The current beat's paths are drawn as dotted lines ahead of time, so you can see where everyone is about to go.
8. **Follow an officer.** Choose a role. Everyone else is dimmed, your beats are marked in the running order, and a "next for you" hint shows what's coming.

### Phase 2: learning

- **Practise mode.** The playback stops before your move and you drag or tap your avatar to where it should go. The app scores your position, route and facing, then shows the correct move.
- **"From my seat" view.** Rotate the plan so it matches what you actually see from your own chair (East at the top, or your own position at the bottom).
- **Squaring the lodge.** Check that corners are taken properly and warn on diagonal shortcuts.
- **Cue cards.** Optional abbreviated prompts or first words, kept behind a lodge-controlled toggle (see §7).

### Phase 3: authoring

- **Visual editor.** Drag avatars to record each beat, draw routes with waypoints, set facing, items and cues. Saves to the same JSON the player reads.
- **Room layouts.** Define your own lodge room (the door on a different side, a long narrow temple, columns and so on). Ceremonies refer to *named places* (`WM.chair`, `pedestal.front`, `NE.corner`), so one script works in many rooms.
- **Variants.** Single or multiple candidates, the presence or absence of Assistant Deacons, Emulation versus other workings.
- **Library.** Initiation, Passing and Raising, Installation, Opening and Closing, plus specific pieces such as the Working Tools and the Charge.

## 4. How it works

**A static web app: HTML, CSS and plain JavaScript, with no server.**

- It runs from a website (e.g. GitHub Pages), from a USB stick or straight from a file (`index.html`), with no install.
- It can later be made an installable **PWA**, so it works offline in the lodge, where there's often no signal.
- It has no tracking and no accounts. Ceremonies are just data files.

```
index.html          app shell
css/app.css         look and feel
js/engine.js        compiles a ceremony script into timed tracks; works out the state at any time t
js/app.js           SVG renderer, timeline, follow mode, the running order panel
data/lodge.js       room layout: walls, door, pedestals, named places
data/*.js           ceremonies (one file each)
```

The **engine** is deterministic. A script is compiled once into per-avatar tracks, and the state at any moment is a pure function of time. That makes scrubbing, stepping backwards, speed changes and "jump to beat" trivial. It's also what makes practise mode and the editor practical.

### The script format (as used in the prototype)

```js
{
  title: 'Perambulation to the JW',
  beats: [
    { text: 'Perambulate to the JW',
      do: [ { procession: [['JD','C1'],['AD1','C2'],['AD2','C3'],['SD','C4']],
              route: [[175,384],[175,190],[477,190]] },
            { face: 'S', who: ['JD','C1','AD1','C2','AD2','C3','SD','C4'] } ] },
    { text: 'JW comes out of his seat; JD strikes him thrice on the right shoulder',
      do: [ { seq: [ { move: 'JW', via: [[452,74]], to: [470,128], face: 'N' },
                     { tap: 3, by: 'JD', target: 'JW' } ] } ] }
  ]
}
```

Action types: `move`, `face`, `pose`, `hold`, `say`, `knock`, `tap`, `door`, `focus`, `wait`, and `procession`. A procession is a line of Deacon and Candidate pairs that snakes through the leader's route, so each pair walks over the ground the pair ahead just covered. That keeps a multi-candidate perambulation tidy without plotting every individual's path. `seq` runs actions one after another; everything else in a beat runs at the same time.

## 5. Look and feel

The styling follows the familiar UGLE palette and tone, made a bit more refined:

- **Deep navy** header and frame, with **gold** accents and rules, on a warm parchment floor.
- Serif headings for ceremony and step titles, with a clean sans-serif for interface text.
- **Garter blue** for the Deacons, picking up the Craft collar colour. The Principal Officers get navy tokens with gold rims. Candidates are white tokens with dashed rims.
- A calm interface: a large floor plan, a caption showing the current step and beat, the running order beside it, and transport controls underneath. It works on a projector, a laptop or a phone.

We should **not** use the UGLE logo, the square and compasses as a brand mark, or any wording that suggests official endorsement, unless the relevant Grand Lodge or Metropolitan body agrees. "In the style of" is fine; "official" is not.

## 6. The prototype (`index.html`)

It covers the first five stages of the *Multiple Candidate Initiation* deck, using the same seat positions as the PowerPoint:

1. Announcing the Candidates (Tyler's knocks, IG to the door, reports to the WM)
2. Admittance (the door opens, the Deacons collect four candidates, all line up in the West)
3. Prayer (candidates kneel, wands raised over them from either end)
4. Perambulation (a continuous line of four Deacon and Candidate pairs wheeling around the lodge)
5. Perambulation to the JW (the JW is struck on the shoulder, questions the JD, and says "Enter free" to each candidate)

Try **Follow → Junior Deacon**, turn on **Pause after each beat**, and step through with the arrow keys.

The choreography is an *illustrative* reading of the PowerPoint, not authoritative floorwork. It needs to be checked by a DC or Preceptor before anyone learns from it.

## 7. Ritual content and privacy

- The app is about **movement**, not words. Cues are descriptive ("IG reports to WM") rather than ritual text. That keeps it consistent with the obligations around printed ritual, and it's the same approach the MetGL deck takes.
- If lodges want word prompts, they should be first-letter or first-word only, stored in a separate file the lodge controls, and never bundled with the public app.
- No analytics and no remote calls. Everything runs locally in the browser.

## 8. Roadmap

| Phase | Scope | Rough effort |
|---|---|---|
| 0 ✅ | Concept, engine and a five-stage prototype | done |
| 1 | The full First Degree (multiple and single candidate), polish, mobile layout, PWA offline | 1–2 weeks |
| 2 | Practise mode, "from my seat" rotation, squaring checks | 2–3 weeks |
| 3 | Visual editor, custom room layouts, ceremony library | 3–4 weeks |
| 4 | Second and Third Degrees, Installation; sharing ceremonies between lodges | ongoing |

## 9. Open questions

1. **Which workings first?** Emulation as the baseline, and how should local variations be represented?
2. **Who signs off the choreography?** A DC or Preceptor review step before a ceremony is marked "approved"?
3. **Where should it live?** A public site, a lodge-only link, or offline only?
4. **Branding.** Should we approach MetGL or UGLE for endorsement or co-branding, or keep it independent?
5. **Layout fidelity.** Should the default room match the MetGL deck (East on the left), or use the conventional East-at-the-top plan? The prototype uses the deck's orientation; the "from my seat" view would make this a user choice.
