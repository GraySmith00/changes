# Changes | Guitar improvisation studio

**Codex persistent-mode brief and product requirements · v1.0 · AI Ship Lab**

Place this file in the project root. Start a persistent Codex session there and paste the prompt below. The entire document is the specification.

## 1. Launch prompt

```text
Read Changes-Codex-PRD.md in full. Build Changes, a web-first guitar improvisation trainer in Blood, through all milestones M0–M6. Act as the implementing engineer, product designer, guitar instructor and test lead. Start now with the environment check and a working browser audio and rendering experiment. Keep going after the plan, the prototype and the first playable release.

The first experience must let a guitarist press Play, hear the changes and follow F–F–E or C–B–B across Dm7, G7 and Cmaj7. Make that experience excellent before broadening scope. Keep a working static web build. Blood is central to the AI Ship Lab experiment. Follow the adapter policy in this document and never silently switch stacks.

Start the experiment log before installing tools. Follow repository instructions, preserve existing work and make routine decisions independently. Implement, run, inspect, listen where possible, test, fix and retest. At each milestone save evidence and update CHECKPOINT.md. After interruptions read the checkpoint and current working tree, reproduce the last passing check, and continue from the next unmet criterion. Treat milestones as checkpoints, not stopping points.

Continue until the completion checklist passes or all feasible work is exhausted. When blocked, record evidence, try a supported alternative and continue independent work. Never report an untested platform or feature as passing. Prepare a shareable static build locally. Do not publish, push, buy services, activate a physical microphone or send data externally without my explicit authorization. Finish with a running local preview, reproducible commands, evidence, case-study results and specific remaining limitations.
```

## 2. Product outcome

An intermediate guitarist can already improvise in one key but loses the sound of the harmony when the chords move. Teach that player to hear the next change, find a nearby chord tone, land on it intentionally, then repeat without visual cues. Design for a real guitar in hand, a laptop on a desk or an iPad on a music stand, and 10–30 minutes of practice.

The first visitor should reach a playable exercise in one deliberate tap. No signup, onboarding wall, installation, audio setup or microphone request. A teacher should be able to send the same exercise to a student by URL. Core practice works without input detection and offline after a successful cached load.

### The first minute

1. Open straight into the studio. Show **Dm7 → G7 → Cmaj7 → Cmaj7**, C major, 80 BPM, 4/4, one bar per chord. Use standard tuning, 22 frets and guide-tone emphasis. Show the instruction “Play F on the B string, fret 6. Hold it through G7. Move down one fret when Cmaj7 arrives.”
2. Tap Play or press Space. Unlock audio in that gesture. Give a four-beat count-in, then loop warm piano, rounded bass and a quiet click. Show the current beat and next chord.
3. On Dm7, mark F as the minor third. On G7, keep the same marker in place and relabel it as the minor seventh. On Cmaj7, move to E, the major third. Hold through the second Cmaj7 bar. Explain why the same pitch changes function.
4. Offer the second line on string 3, frets 5 → 4 → 4, C → B → B. Let the player hear either line, mute its demonstration, isolate a transition and slow down.
5. Reduce hints on demand. After a few loops offer “Try it from memory” without interrupting playback. Let the player report how it felt. Never infer successful playing from time elapsed.

**North-star test.** A new visitor can explain why F stays through G7 and moves to E, then play the line with markers hidden. Separate software acceptance tests from outcomes that need human observation.

## 3. Blood and browser strategy

Consult [Blood](https://blood-lang.org/), the [official repository](https://github.com/anomalyco/blood), its current agent instructions, examples and relevant compiler, UI, Wasm, audio and verification sources. Inspect the drum machine example. Verify APIs against the pinned revision. Record compiler, commit, host, dependencies, browser and exact build commands. Prefer a project-local toolchain and verified official installation instructions. Avoid changing unrelated machine settings.

| Priority | Target | Required evidence |
|---|---|---|
| 1 | Static desktop web app | Real optimized Blood/Wasm build served over HTTP, tested in available Chromium, Firefox and WebKit engines |
| 2 | Tablet web | Touch and landscape layouts, Safari audio unlock and resume checks where hardware is available |
| 3 | Installable offline PWA | Manifest, icons, service worker, cached restart and upgrade test |
| Future | Native macOS, then Linux | Preserve portable domain modules and document adapter boundaries. Native packaging is outside this run. |

### M0 feasibility gate and fallback order

- Prove Blood executes in the browser. Change a chord via a pointer event and render the actual Blood-calculated notes. Confirm a compiled Wasm export or equivalent runtime trace. Draw six strings and selectable frets, play an audible note, then loop two chords with synchronized highlighting. Resize and test touch. Serve the production artifact from a plain static server.
- Prefer Blood UI, graphics, audio, tests and build tooling. Use small browser bindings for Web Audio, storage, URL state, microphone, installability and accessibility as needed. Audio playback should not depend on UI timers.
- If the Blood browser renderer fails, preserve a minimal reproduction and compiler output. Permit a narrow TypeScript or JavaScript DOM/SVG renderer driven by Blood view state and actions. Document the exact missing capability and cost. No React, Next.js, Electron, Tauri or alternate application framework. No duplicate music engine in JavaScript.
- Keep theory, fretboard mapping, voice leading, curriculum, evaluation, transport state, musical event generation and practice logic in Blood. Browser bindings realize scheduled audio events. If Wasm itself is blocked, try a supported pinned revision, continue portable Blood tests and a native diagnostic harness, and report the web blocker explicitly. A native demo cannot pass the web gate.
- Produce a self-contained static output directory suitable for Vercel or another static host. Bundle runtime assets locally. Verify Wasm MIME handling, base paths, deep links and refresh. No runtime backend, accounts, paid API, tracking pixels or external fonts.

## 4. Studio and visual design

Aim for an original, understated studio instrument. Use a graphite workspace, precise fret geometry, quiet dividers, compact transport and large chord typography. The fretboard owns the middle of the screen. Keep current chord, next chord, neck and transport visible together. Avoid dashboard cards, decorative meters, oversized marketing copy and layout shifts.

| Region | Behavior |
|---|---|
| Compact navigation | Studio, Exercises, Progressions, Explorer, Progress, Settings. Restore last setup on return unless a shared URL overrides it. |
| Header | Key, progression, mode, tempo, meter and focus view. Advanced settings open on demand. |
| Harmony strip | Large current chord, full name, Roman numeral, formula, note names, optional tensions and scale, previous and next chord, one short coaching cue. |
| Timeline | Proportional chord spans, measures, beats, subdivisions, moving playhead and selection loop. Tap to seek. Support repeated chords, split bars and keyboard editing. |
| Fretboard | Main interactive practice surface. Preserve note positions through changes. Fade secondary information first. |
| Transport | Play/pause, stop, restart, previous/next chord, tap tempo, BPM, count-in, click, loop, mixer, measure, beat and active practice time. |

Use #101113 background, #181A1D surfaces, #212429 elevated controls, #30343A dividers, #F1F2F4 primary and #9299A3 secondary text. Note markers use root #FF786E, third #F2C66D, fifth #69ABFF, seventh #BD94FF, extensions #50D5C5 and subdued scale tones #626A75. Use a #C6F36B outline for targets so interval color survives. Adjust for contrast after rendering. Use labels, outlines and shapes alongside color. Clean sans-serif text, tabular numbers, restrained motion and clear focus rings.

Validate 1920×1080, 1440×900, 1280×720 and tablet 1024×768 plus portrait and narrow phone fallback. Collapse secondary information into drawers. Offer a zoomed fret range in tight layouts. Support touch targets around 44 CSS pixels for primary controls, no hover-only features, keyboard navigation, accessible names, reduced motion and a textual alternative to graphical chord and target information. Avoid announcing every beat to screen readers.

**Shortcuts** — Space play/pause, Enter restart, Left/Right chord, Up/Down tempo, M click, L loop, T tap tempo, F focus, H hide notes, N next preview, V voice leading. Respect text entry, focused controls, browser shortcuts and Escape.

### Fretboard behavior

- Six strings with high E at top, low E at bottom, realistic relative thickness, nut, open strings, fret wires, fret numbers and conventional single and double inlays. Place markers between wires. Support left-handed mirroring without changing pitches.
- Offer 12, 15, 17, 19, 21, 22 and 24 frets, equal or proportional spacing, visible fret range, four/five-fret windows, strings, interval filters and CAGED positions. Preserve string numbering, high E = 1.
- Switch labels between note, interval, key degree, note plus interval, marker only and hidden. Layer current tones, next outlines, common tones, scale, pentatonic, chromatic context, triads, arpeggios, CAGED shapes and optional voice-leading lines. Default to a legible subset.
- Tap to audition. Focus, hover or long-press opens details with spelling, octave, string, fret, frequency, chord interval, scale degree and next role. Let a selected note anchor the next recommendation. Explorer works without playback.

## 5. Musical domain and algorithms

Keep pure functions independently testable. Separate pitch class, absolute pitch, spelling, interval, scale degree, quality, inversion, alteration, key, Roman numeral, tuning, fret position, rational beat duration, progression, exercise and path. Store canonical musical data. Derive labels for each context.

### Theory coverage

- Twelve pitch classes, MIDI 0–127, scientific pitch, configurable A4, frequency = A4 × 2^((midi − 69)/12). Spell notes diatonically, including double accidentals. Preserve bass inversions and consistent spelling through transposition.
- Major, minor, diminished, augmented, sus2, sus4, maj7, m7, dominant 7, half-diminished, diminished seventh, minor-major seventh, 6, m6, add9, 9, maj9, m9, 13, altered dominants and slash chords. Distinguish chord membership, optional voicing omissions and potential tensions. Treat “alt” as a choice of alterations and show the chosen set.
- Parse aliases including C, Cm, Cmaj7, CM7, CΔ7, Cmin7, C-7, C7, Cm7b5, Cø7, Cdim7, C°7, C7b9, C7#9, C7#11, C7b13 and C/E. Report exact invalid token and expected correction. Never substitute a different chord silently.
- Major, natural minor, harmonic minor, jazz melodic minor, major and minor pentatonic, blues, all seven major modes, altered, whole tone and both diminished scales. Identify diatonic harmony, secondary dominants, borrowed chords, inversions, chord-scale options and common tones. Mark context-dependent interpretations as suggestions.
- Standard open pitches low to high [40,45,50,55,59,64]. Support Drop D, half-step down, whole-step down, DADGAD, open G, open D, custom tuning and capo. Distinguish physical and capo-relative frets. Map each exact pitch and pitch class to every valid position.

### Voice leading

Generate legal candidates for each chord under selected string, fret, direction, interval, movement and repetition constraints. Reject impossible combinations with an explanation and smallest suggested relaxation. Never silently relax user constraints.

Offer nearest chord tone, nearest guide tone and preferred resolution modes. Rank absolute semitone distance separately from fret travel, string crossing and hand shift. Reward common tones, thirds, sevenths and contextually appropriate resolutions. Use deterministic tie breaks and explain the winning move in plain language. Make weights configurable and test their consequences.

Optimize complete lines with dynamic programming over candidate positions. Include the wraparound transition for loops. Allow held notes and avoid forced rearticulation on repeated chords. Compare short paths with brute-force results. Show one recommended route by default and alternatives on request. Label inferred fingering as a suggestion.

## 6. Audio, timing and interaction

Use an authoritative audio clock with lookahead scheduling. Convert musical positions to audio timestamps and derive visual position from the same clock, accounting for output latency where supported. Keep synthesis work off the rendering path. Separate stopped, counting in, playing, paused and suspended states. Invalidate stale events and release old voices on seek, stop, tempo edit, loop change or restart. Re-anchor tempo changes at a documented beat boundary. Handle sleep, background tabs, interrupted audio contexts and device changes gracefully.

- BPM 30–300. Support tap tempo, half speed, progressive tempo increments, swing, one/two-bar count-in, metronome only, single chord repeat, full loop and selected loops. Define BPM units visibly for 4/4, 3/4, 6/8 and 12/8. Show compound meter subdivisions accurately.
- Generate original accompaniment from harmony. Start with warm electric piano, bass and click. Add plucked guitar, kick, snare, closed hat and ride. Use envelopes, filtering, velocity variation, headroom and smooth releases. Avoid clicks and sustained harsh tones.
- Offer sustained keys, rhythmic comping, smooth chord voicings, root or root/fifth bass, simple walking bass, straight eighths, swing and blues shuffle. Respect chord quality and bass inversions. Keep accompaniment clear of the student's register when practical.
- Mixer with mute and level for harmony, bass, drums, metronome, demonstration, audition and master. Save settings locally. Provide instant silence and conservative default output. No recognizable commercial songs, recordings, melodies or riffs.
- Never require a microphone to hear playback. Show a retry action if browser audio activation fails.

## 7. Progression library and editing

Provide original exercises organized by concept, style and difficulty. Every preset transposes into all 12 keys, preserving qualities, rhythm and harmonic relationships. Include a playable example for every listed concept. Show key, level, suggested tempo, learning objective and preview before replacing an active exercise.

| Collection | Content |
|---|---|
| Foundations | I–IV–V, I–V–vi–IV, I–vi–IV–V, ii–V–I, I–vi–ii–V, i–♭VII–♭VI–♭VII, two-chord major and minor vamps |
| Blues | Basic 12-bar, quick change, minor blues, jazz blues, turnaround and static dominant |
| Jazz | Major ii–V–I, minor iiø–V–i, iii–vi–ii–V, circle of fifths, secondary dominants, tritone substitution, backdoor resolution and modulation |
| Country and Western swing | Changing triads, dominant sevenths, secondary dominants, moving major pentatonics and double stops |
| Neo-soul and R&B | Seventh chords, extensions, chromatic approaches and smooth modal interchange |
| Modal and fusion | Dorian, Mixolydian, Lydian, static and non-diatonic changes |

Support create, rename, duplicate, edit, reorder via drag or buttons, split measures, select durations, transpose, undo, save locally, delete with recovery, import and export versioned JSON. Accept quick entry such as `| Dm7 | G7 | Cmaj7 | Cmaj7 |` and `| Dm7 G7 | Cmaj7 |`. Split unmarked chords equally within each bar. Preview the result. Validate bar totals and preserve input on error.

### Sharing and offline use

- Copy a stable versioned link. For example, `/?v=1&p=major251&key=C&bpm=80&mode=guides&line=1`. Define major251 as the four-bar default. Include meter, tuning, capo, constraints, assistance and custom harmonic content when applicable. Never include recorded audio, history, device IDs or private notes.
- Validate all incoming data, cap lengths and ranges, reject unsupported versions with recovery, and render imported names as text. For oversized custom setups offer JSON export. A link opens a temporary session without overwriting personal defaults. No autoplay. Test in a clean browser context.
- Cache shell, Wasm, local fonts, presets and synthesis assets. Use versioned caches and coherent upgrades. Offer an update between sessions. Confirm a fresh load online, offline restart, offline exercise change and upgrade with saved data intact. Explain when storage or installation is unavailable.

## 8. Curriculum and coaching

Each lesson includes a goal, one reason it matters, an audible original demonstration, starting tempo, loop, suggested duration, neck constraints, a way to reveal the answer, an easier variation, a harder variation and self-assessment. Start with 2–4 minute drills. Demonstrations must follow transposition and current tempo.

| Level | Task | Advancement check |
|---|---|---|
| 1 | Locate roots on one string | Find each downbeat root for two loops |
| 2 | Target thirds | Explain which third makes a chord major or minor |
| 3 | Target sevenths | Distinguish major and minor sevenths by ear |
| 4 | Connect guide tones | Play both default lines without arrows |
| 5 | Nearest tone | Find a valid close target from a chosen pitch |
| 6 | Triad improvisation | Phrase on three strings using chord tones |
| 7 | Seventh chords | Vary rhythm and contour while outlining each chord |
| 8 | Passing tones | Resolve a diatonic passing note onto a strong beat |
| 9 | Chromatic approaches | Resolve an approach or enclosure to its intended target |
| 10 | Extensions | Hear and label a ninth, eleventh or thirteenth in context |
| 11 | Anticipation | Introduce a coming target before the bar line |
| 12 | Independent playing | Follow the changes with only chart and accompaniment |

Combine string sets, fret windows, CAGED positions, interval subsets, rising/falling motion, no repeated pitch, maximum semitone jump, rotating positions, key randomization and tempo ramps. Keep random exercises reproducible by seed.

Provide seven assistance settings from full path and labels through chord tones, guide tones, roots, brief preview, reveal on demand and chart only. Treat roots as a separate cue when a task targets thirds. Let hints fade after selected repetitions. Keep self-assessed completion available at every level.

## 9. Optional live guitar feedback

Build this after manual practice is stable. Users opt in per session. Use local monophonic capture, device selection, level meter, confidence, reference pitch, cents, latency calibration and clear permission-denied recovery. Recommend headphones. Stop tracks on disable or exit. No raw recording persistence or transmission. Use synthetic input during unattended development.

Evaluate YIN or McLeod pitch detection. Test silence, noise, harmonics, attacks, repeated notes, bends, vibrato and accompaniment leakage. Reject uncertain frames. Cluster frames into events, distinguish held notes from attacks and align timestamps with the calibrated transport. Show possible fret positions for a detected pitch. Never claim an exact string from pitch alone.

For target exercises, define a visible timing window and count each eligible change once. A held F through G7 can satisfy a sustain task. Require an attack only when requested. Separate hit, miss and insufficient evidence. Report numerator, denominator and excluded events. Show onset offset, interval role, guide-tone and resolution patterns where supported. Do not penalize passing notes, suspensions, anticipation or expressive playing under a universal chord-tone score. No polyphonic grading in this release. Label experimental results honestly.

## 10. Local progress

Save active time excluding pause and count-in, sessions, exercises, key coverage, progressions, tempo, assistance and self-assessed confidence. Keep measured accuracy separate. Show practice calendar, concept and key coverage, tempo by exercise and transitions needing attention. Show helpful empty states. Never fabricate history. Support validated local export/import, schema migration, recovery from malformed settings and explicit reset confirmation. No cloud account or product analytics.

## 11. Architecture and persistent execution

Use idiomatic Blood packages based on the checked-out toolchain. Keep theory, guitar mapping, path scoring, transport, accompaniment, detection, exercises, session state, views and browser services independently testable. Avoid speculative abstractions. Use typed effects and substituted clocks, storage, random input and audio sinks where supported. Keep asset loading, file operations and blocking work out of real-time processing.

| Milestone | Evidence required to close |
|---|---|
| M0 · Feasibility | Toolchain pinned, experiment baseline recorded, real browser proof and adapter decision documented |
| M1 · Theory | Parser, spelling, guitar mapping, transposition, meter and progression tests green |
| M2 · Playable studio | First-minute flow works with live transport, three audio parts, two guide lines, adjustable tempo and key. Capture the benchmark slice here |
| M3 · Coaching | Optimized paths, explanations, overlays, constraints, all guided lessons and hint fading work |
| M4 · Repertoire | Library, editor, mixer, grooves, custom links and import/export pass round trips |
| M5 · Everyday use | Local history, responsive touch UI, keyboard access, installability, offline restart and upgrade evidence |
| M6 · Feedback and release | Synthetic input tests, opt-in feedback, regression suite, clean build, preview, final evidence and AI Ship Lab write-up |

Maintain CHECKPOINT.md with milestone, last passing command, changed files, evidence paths, open failures, decisions and next concrete action. After context loss inspect the diff and checkpoint before editing. Keep concise verified Blood examples and common compiler corrections in AGENTS.md or a linked project note, respecting existing instructions. Avoid repeated broad documentation reads. When a path fails repeatedly, isolate a small reproduction and change approach. Track unfinished criteria as open even when moving to independent tasks.

## 12. Verification contract

### Deterministic fixtures

| Input | Expected |
|---|---|
| C major / A natural minor | C D E F G A B / A B C D E F G |
| Dm7 / G7 / Cmaj7 | D F A C / G B D F / C E G B |
| Bø7 / F7 / Cdim7 | B D F A / F A C E♭ / C E♭ G♭ B𝄫 |
| Standard string 6 fret 5 / string 1 fret 12 | A2 / E5 |
| A4 at reference 440 | MIDI 69, 440 Hz |
| Default guide lines | String 2 frets 6–6–5–5 and string 3 frets 5–4–4–4 |
| Default 80 BPM, 4/4 | 750 ms per beat, 3 s count-in, 12 s loop. Relative to Play after audio unlock, bars begin at 3, 6, 9 and 12 s. Loop returns at 15 s |
| Transpose default up two semitones | Em7, A7, Dmaj7, Dmaj7. First line G–G–F♯–F♯ |

- Property tests cover all keys, octave equivalence, inverse transposition, fret increments, scale formulas, MIDI bounds, path legality and progression serialization. Include impossible combinations, ambiguous spelling, erroneous input and corrupt shared links.
- Model finite transport transitions with Blood verification where supported. Check idempotent Play, pause/resume position, stop silence after release, bounds of loops, generation invalidation after seek, no duplicate transition after tempo edit and shutdown cleanup. Record model bounds, counterexamples and fixes. Also exercise the implementation directly.
- Render deterministic audio or capture a test sink. Verify audible nonzero output, expected note onsets, clean release, no clipping or accumulating drift over ten minutes. Distinguish scheduled timestamps from actual output. Aim for under 10 ms cumulative scheduler error and under 50 ms visual mismatch in an active foreground tab. Report timing method and device limits. Inspect real sound where available.
- Test rapid play/stop/seek, split bars, repeated chords, tempo edits during count-in, background/resume, denied capture, silent input, storage failure and offline refresh. Test synthesized isolated pitches across guitar range, varied levels and noisy cases. Report measured errors and detection coverage before grading users.
- Run actual browser flows and inspect screenshots at target sizes. Check readable text, target visibility, transport access, no overlap and keyboard-only practice. Aim for 60 fps on the measured laptop and stable memory during extended play. Record browser, device and sampling method. Device emulation does not verify physical iPad behavior.

## 13. AI Ship Lab experiment

**Question.** Can Codex deliver a musician-ready browser application in Blood, how much effort goes into the new toolchain, and what is the measured cost of a working change? Token efficiency versus React remains an open hypothesis.

Before work record start time, model and effort if exposed, compiler, host, initial tree, available usage counters and experiment scope. Keep a small append-only milestone log. Record meaningful retries, framework limitations and human interventions without collecting private prompts, credentials or unrelated logs.

### Freeze the comparison at M2

Save a reproducible source snapshot or revision identifier, acceptance script and screenshots. The common comparison slice is a 22-fret responsive neck, selectable key, editable four-bar chord sequence, 50–160 BPM minimum, working count-in and loop, piano/bass/click, synchronized highlights and nearest legal target. Test the same key change, seek and 5–9 fret restriction. Include this slice in M2 even if the richer editor comes later.

Record per milestone and cumulative totals where available.

- Input, cached input and output tokens with source and accounting convention. Do not double count cached input. Mark unavailable quantities unknown. Never estimate token usage from lines of code.
- Active engineering time, wall time, tool waits, build attempts, failed builds, distinct compiler issues, corrections and user interventions.
- Lines by Blood, browser glue, tests and generated code separately. Dependency counts, clean and incremental build times, raw and compressed Wasm and total transfer sizes.
- Time to playable state, frame timing, audio drift, memory and CPU with the browser and device named. Explain absent measurements.
- One follow-up change after freezing M2, measured separately. Add a toggle restricting recommendations to thirds and sevenths, with tests and persisted preference. If already present, use a configurable two-loop hint fade instead.

Do not build a React version in this run. Write a future baseline protocol using a fresh repository, same frozen scope, same Codex model, effort, environment, acceptance checks and stopping rules. Count setup and documentation separately and in total. Isolate follow-up changes from initial builds. No claim that either stack uses fewer tokens without comparable observations.

Create a short AI Ship Lab case study with the question, setup, strongest demo, measured results, one concrete obstacle and workaround, what remained unverified and what to try next. Include a 60–90 second narration and shot list. Capture clean local screenshots of the first playable studio, voice-leading transition, tablet view and shared exercise. Use a short screen recording only if available and safe. Exclude private identifiers, personal activity and employer references. Do not publish.

## 14. Handoff and completion

Deliver working source, tests, lock or pin information, repeatable build scripts, static distribution, PWA assets and a local preview. Provide concise README.md, ARCHITECTURE.md, BLOOD_NOTES.md, CHECKPOINT.md, ROADMAP.md, BENCHMARKS.md and AI-SHIP-LAB.md. Link evidence and regression commands. Explain how to deploy the static directory to Vercel without actually publishing it.

- [ ] Rebuild from a clean copy without damaging the working tree. Serve the optimized build and open the local URL.
- [ ] Play the default exercise, switch guide lines, hide hints, change key and tempo, constrain the neck and loop a transition.
- [ ] Create, edit, save, reopen and share a custom progression. Verify it in a clean browser with no account.
- [ ] Complete a guided exercise, reload progress and practice offline.
- [ ] Verify opt-in input behavior with synthetic data and confirm manual mode remains fully functional.
- [ ] Run theory, transport, audio, browser and layout checks. Remove placeholders, disabled dead ends and mock production data.
- [ ] Preserve evidence for M0–M6 and clearly distinguish passed, failed, blocked and untested criteria.
- [ ] Return the preview URL, quick-start commands, a one-minute guitar walkthrough, measured case-study highlights, remaining limitations and the exact next action for any genuine blocker.

The first thing the user should be able to do at handoff is pick up a guitar and play.
