# Architecture

Changes ships as a static directory. Blood owns the musical decisions, state transitions and view tree. JavaScript connects that tree to browser services. A second instance of the **same** Wasm module runs only when pitch input is enabled.

```text
pointer / keyboard / browser notifications
            ↓
blood-dom.js ↔ bw_event / bw_notify → changes.on → State
            ↑                              ↓
    View patch ← changes.draw         Cmds.port
                                         ├─ timestamped notes → Web Audio
                                         ├─ files / dates / storage / URLs
                                         └─ input → worklet → worker → bw_detect
                                                             ↓
                                                 pitch estimates → bw_notify
```

## Boundaries

| Source in [app](app/) | Responsibility |
| --- | --- |
| [theory](app/theory.blood), [harmony](app/harmony.blood), [guitar](app/guitar.blood), [chart](app/chart.blood) | Spelling and pitch classes, 29 qualities, 18 scales, guitar positions, parsed measures and exact durations |
| [guide](app/guide.blood), [phrases](app/phrases.blood) | Legal positions, optimum lines, alternatives, repairs, CAGED triads, double stops and arpeggios |
| [transport](app/transport.blood), [accompaniment](app/accompaniment.blood), [groove](app/groove.blood) | Timing, arrangement, note and channel events, click, swing and drums |
| [curriculum](app/curriculum.blood), [practice](app/practice.blood), [repertoire](app/repertoire.blood), [library](app/library.blood) | Lesson goals and variations, seeded practice, preset charts, editor, sharing and validation |
| [solos](app/solos.blood), [tablature](app/tablature.blood), [tab view](app/tab_view.blood) | Original exercises, transposed guitar parts, phrase loops, technique selection and practice passes |
| [pitch](app/pitch.blood), [listening](app/listening.blood), [input](app/input.blood) | YIN, attack clustering, calibration and target assessment |
| [journal](app/journal.blood), [progress](app/progress.blood) | Active play intervals, reflections, independent measured counts, local migration and backups |
| [host](app/host.blood), [actions](app/actions.blood), [studio](app/studio.blood), [view](app/view.blood), [fretboard](app/fretboard.blood) | Wasm exports, reducer, state, typed Blood views and SVG paths |

The package declares `web` at runtime and `verify` in tests. The official `web.IslandHost` lives in a `std.hot` box. The native reducer consumes typed messages with payloads. Hosts return effects through `web.Cmds<Msg>`. If an output buffer is too short, the host flushes the remaining bytes without replaying the action. The neck is memoized by revision, chord, preview and memory state. Uncommitted field text survives a redraw in a transient edit buffer. Normal ticks move the playhead without rebuilding the neck.

The [M0 decision](evidence/M0/setup.md) explains the clock adapter. No additional UI framework or server is involved. [browser.js](public/browser.js) routes commands and supplies focus, input shortcuts and pointer details. [audio.js](public/audio.js) realizes timbres, envelopes and cancellation. Tests substitute timestamps, seeded choices, command sinks, memory stores and generated streams. A future native frontend can reuse the domain, chart, path and detector functions. The host, views, audio device, persistence and worker bridge would need native implementations.

## Notes, charts and paths

A pitch stores a diatonic letter and pitch class. A tone adds interval number and semitones. A position stores string, capo-relative fret and absolute MIDI. String 1 is the high E in standard tuning. Mirroring changes display order. The key determines preferred spelling, while the chord takes priority in its own formula. An altered dominant chooses ♭9 and ♭13 and omits the natural fifth. Scale and secondary-function labels are suggestions.

One metronome beat is 840 ticks. A beat is a quarter in 4/4 and 3/4 and a dotted quarter in 6/8 and 12/8. Measures support 1–8 equal parts or explicit rational lengths of at least ⅛ beat that fit the grid exactly. Meter edits preserve fractions of a bar or reject the edit. First and last segment indices describe a circular selection, including a transition across the end of a chart.

Each layer of the path search contains playable positions for one change. String, range, interval, shape and guide-only filters are hard constraints. Movement edges enforce direction, maximum jump and repeat rules. The cost separates pitch distance from fret travel, crossing and hand shift, then accounts for function and common tones. The two teaching lines prefer particular roles and strings. An anchor biases the nearest legal choice. The optimizer tries starts, keeps the cheapest prefix per endpoint and charges the closing edge only for loops. Optimistic open suffix costs prune expensive searches. An alternative uses another endpoint pair where available. Repairs test complete routes without changing the setup. If no single adjustment works, the player can reset constraints.

## Solo tabs

Each written measure contains eight slots. A note encodes its technique, spelling and octave. A dash extends the preceding slot and `r` starts a rest. The reader accepts only the authored lines. Saved tabs refer to a known study and its transposed chart. Validation rejects mismatched charts, meters, passes and unavailable technique selections.

The tab chooses one octave offset for the whole line and scores hand positions against every pitch. It uses the instrument’s tuning, capo and physical fret count. Studio string, range and shape filters still apply to the separate numbered arpeggio drill. The rendered frets, audition pitches, two-bar examples and lead channel all use the same fitted notes. An impossible register prompts a tuning change.

Study levels 1–12 keep the original lessons. The next eight identify the tabs. On tabs, assistance 0, 5 and 6 select Learn, Trade bars and Improvise. Trade bars omits even-numbered measures from the lead. Improvise omits the entire lead and displays only the chart. Highlighting is visual until isolation is enabled. The `solo_parts` mask then selects lead attacks at their original times, with zero preserving the full phrase. [Native tests](app/tablature_tests.blood) verify the voicings, pitches, durations and filters. [Browser tests](tests/tabs.spec.js) cover interaction, layout, shared links and playback.

## One clock

After gesture unlock, the first click is scheduled 45 ms ahead. At 80 BPM the four count beats take 3 seconds, then each bar takes 3 seconds. An independent worker wakes the scheduler every 32 ms. Blood maps ticks to absolute AudioContext time and emits events through a 480 ms horizon. Browser audio nodes run on the audio graph. A late worker can miss events under an exceptional stall. The UI reads the same clock minus reported output latency, falling back to base latency or zero.

Seek, pause, restart and interruption invalidate the playback generation. A launch also needs a pending unlock. Short gain releases clear old voices. A tempo edit targets the next chart beat or seam beyond a 30 ms guard and retimes crossing tails. Automatic increases start at loop boundaries. Demo and click edits replace only affected channels. Backgrounding suspends playback. Resume is deliberate. Practice time excludes the count and pauses.

## Input and local data

- The worklet transfers 85 ms mono windows every 20 ms through a pool of three buffers. A late analysis drops a frame. The worker returns estimates, never audio, to the page. Six calibration attacks estimate capture plus human delay. At least three matches are needed. Device changes, cancellation and exit release old tracks.
- Pitch confidence must reach 0.85 with sufficient level. Clustering requires consecutive stable estimates. A sustained note can count across a change unless a fresh attack is required. The default window is ±180 ms, adjustable from 80–300 ms and capped at 45% of the shorter adjacent span. Two resolved observations of the target within 45 cents and in the exact octave can hit. At least three consistent observations with no qualifying target can miss. Insufficient evidence is excluded. Free playing, approach work, double stops, arpeggios and audible demos do not get a general score.
- `changes.setup` holds the active workspace. `changes.other` holds the last setup in the other workspace. Both are included in backups. A shared link carries just the active exercise. `changes.charts` and `changes.history` also use browser local storage. Unwrapped legacy setup data upgrades on save. The log retains at most 4,096 entries and the library holds 64 charts. A full backup up to 4 MiB is validated before confirmation. Replacement attempts rollback on quota failure. Blocked storage leaves a session in memory.
- A version 1 exercise stores the setup, loop bounds, optional anchor and alternative. A compact preset URL is used only when it recreates the same document. Otherwise `d` carries custom data. The sender caps URLs at 5,500 characters. The receiver checks the query up to 6,000 and rejects unrecognized or duplicate parameters. JSON imports allow 32 KiB with up to 4,096 chart bytes, 64 bars and 128 changes. Local defaults are protected during shared sessions. URL contents can appear in browser history and hosting logs.
- [sw.js](public/sw.js) verifies runtime file digests before admitting a new revision. Each scope gets separate caches. Query navigations use the cached entry page. Update between sessions with other Changes tabs closed. Files, device choice and scheduling state stay local. [Offline tests](tests/offline.spec.js) exercise a corrupted upgrade as well as a complete one.
