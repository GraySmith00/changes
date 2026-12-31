# Changes checkpoint

## M0 passed

- Reproduce at local tag M0 with `source scripts/env.sh && scripts/b build && npx playwright test tests/probe.spec.js`. First install instructions and toolchain in evidence/M0/setup.md. Live server on 127.0.0.1:4173 serves dist. Reuse it.
- Changed app/host.blood, probe, public/index.html, scripts, manifests, tests and dist. Evidence in evidence/M0, evidence/builds.jsonl, evidence/usage.jsonl, evidence/source.jsonl. Blood-web successfully rendered the studio probe, no fallback.
- Open environment issue with bundled Chromium headless shell wait for stability. Installed Google Chrome passed. Device output and physical iPad untested. No actual microphone.
- Next implement M1 pitch, chord, guitar and timeline modules with native Blood tests. Read PRD, git status and last checkpoint after a restart. Record each phase via evidence/phase, scripts/b and scripts/snapshot.py. Keep the static build running.

## M1 passed

- `scripts/b test --engine native app/` passed six suites and `scripts/b check --all-errors` passed. See evidence/M1/native.txt and app/theory_tests.blood.
- Added app/theory, guitar, harmony and chart modules. The static page is still the M0 probe, intentionally independent of these modules for this checkpoint. No open M1 failures.
- Next replace probe with studio and capture M2 using default, transposition, 5–9, seek, edited bars, screenshots and audio. Freeze before making guide-only recommendations configurable.

## M2 passed · comparison frozen

- Nine native suites, three real audio loops, three edit/transpose/seek/range flows and the Chrome viewport matrix passed. Last commands `sh scripts/clean.sh` and `PROFILE=12 npx playwright test tests/profile.spec.js --project=chromium`. Reproduction, methods, raw data and screenshots in evidence/M2.
- Replaced M0 probe with Blood state, controls, view, guitar neck, transport and accompaniment. Browser.js, audio.js, tick.js, CSS and SVG are the browser boundary. Source and output at local tag M2.
- Limitations at this slice include a greedy nearest mode, limited controls and relatively high main-thread utilization. No physical-device tests.
- Next isolate follow-up toggle for 3rds and 7ths, test persistence, snapshot it separately. Then M3 optimized paths, constraints, lessons and assistance.

## M2 follow-up passed

- `scripts/b test --engine native app/ && scripts/b build && npx playwright test tests/change.spec.js` passed. See evidence/change. Added guide-only filtering in guide.blood, toggle state, persistence, explanatory cue, tests and UI. No new failures. Next M3.

## M3 passed

- `scripts/b check --all-errors && scripts/b test --engine native app/ && scripts/b build && EVIDENCE=evidence/M3 npx playwright test tests/lessons.spec.js tests/change.spec.js`. 16 native tests and nine browser flows passed. See evidence/M3. DP matches exhaustive enumeration over 12 keys × 3 jump caps × 2 loop states. All 12 drills produce a valid route and demo across 12 keys.
- Changed guide.blood, curriculum, practice, actions, view, drawer, fretboard, accompaniment, tests, styles and browser bridge. Route alternative optimizes a distinct endpoint pair. CAGED uses 5-fret key regions. A visual collision and root cue issue fixed. Manual ratings use browser storage pending M5 progress view. No physical device or student evaluation.
- Next M4 library and editor, share and JSON, mixer, groove variants. Retain M2 browser regressions and M3 tests.

## M4 passed

- `scripts/b test --engine native app/ && scripts/b build && EVIDENCE=evidence/M4 npx playwright test && sh scripts/clean.sh` passed. 21 native and 25 browser passes, three opt-in profiles and two duplicate layout projects skipped by design. Byte-identical static directory. See evidence/M4.
- Added catalog, library, repertoire, ensemble, mixer, browser file I/O, share validation and their tests. Extended transport for tempo ramps. Library delete recovery lasts through this browser session.
- Next M5, fix 320 px deck clipping, flesh out Explorer, Progress and Settings, touch and keys, add local data and PWA upgrade tests. No open M4 test failures.

## M5 passed

- `scripts/b check --all-errors && sh scripts/clean.sh` passed, 23 native checks and matching clean output. `EVIDENCE=evidence/M5 npx playwright test` passed 46 browser checks. Five intentional project/profile skips. See evidence/M5 for calendar and explorer, touch renderings, offline upgrade logs and DevTools trace.
- Added journal, progress, explorer, local storage adapter, shortcuts, scoped manifest, worker and build-time digest generator. Touch tests on Chrome, Firefox and WebKit. No physical tablet or OS installation. Device-level Safari audio is open. Earlier unversioned setup migrates on save. Deliberately broken Wasm rejected during upgrade, then complete upgrade verified.
- Next M6. Integrate opt-in pitch input via synthetic fixtures, verify finite transport, sound, CPU, memory and ten-minute drift. Complete docs, static bundle and preview. Use real input only with user authorization.

## M6 verification underway

- Restored after a context boundary at 02:30 UTC. Rechecked status and ran `scripts/b test --engine native app/` with 41 passing. Build, 96 width checks, the finite transport model, synthetic input, release capture and the first 600 s live profile all ran. See evidence/M6 and .tools/previews.
- Added Blood pitch and practice feedback, transport model, exercise refinements, demos, dynamic guide search, expanded touch test grid and offline audio checks. Upgraded packaging, bootstrapping and case-study tooling. Never opened a real input device.
- Next stabilize small-screen harmony height during transitions, verify the final source in all engines and the clean install, rerun the live profile and capture, complete docs, close the evidence ledger, tag M6. Preview still on loopback port 4173.

## M6 build and release checks passed · timing run in progress

- Current local server still serves the final 21-file dist and matches the static ZIP member for member. The built-in preview installed its waiting update and now opens on Dm7. Keep session 45624 running. Rechecked the project PRD against the supplied original.
- Last passing checks were `scripts/b check --all-errors`, `scripts/b lint app/`, `scripts/b test --engine native app/`, `scripts/b build`, `EVIDENCE=evidence/M6 node tests/pitch.mjs`, `EVIDENCE=evidence/M6 npx playwright test`, `sh scripts/clean.sh`, `LOCAL_LLD=1 sh scripts/fresh.sh`, `python3 scripts/package.py` and `(cd release && shasum -a 256 -c SHA256SUMS)`. 45 native and 100 browser passes with five intentional skips. The intermittent WebKit fade loss was reproduced in all engines, fixed and covered. All code and scale totals through the release build are in evidence/tables.md. The ledger phase is closed.
- Updated Blood modules cover the detector, model, scoring, exact meter and loop handling, CAGED, repair suggestions, controlled field drafts and accessibility. Added recording, clean reinstall and packaging tools. README, Architecture, Benchmarks, Roadmap and AI Ship Lab now link release evidence. See [release index](evidence/M6/README.md) and [Blood notes](BLOOD_NOTES.md).
- The elapsed-time profile ran from 02:42:45 to 02:52:46 UTC. Its finished results follow.

## M6 complete · release handoff

- [Open the four-bar studio](http://127.0.0.1:4173/). Leave the loopback preview serving this release. Use `npm start` from the root if stopped. [Quick start and hosting](README.md), [system boundaries](ARCHITECTURE.md), [experiment](BENCHMARKS.md), [case study](AI-SHIP-LAB.md).
- `PROFILE=600 EVIDENCE=.tools/recheck npx playwright test tests/profile.spec.js --project=chromium` reproduces the [600-second check](evidence/M6/live/README.md). Chrome averaged 59.99 fps. No accumulated scheduling error. Worst of 200 observed highlights was 29.7 ms from the latency-adjusted audio clock. The separate PCM render had no clipped samples.
- [Teaching exercise](release/hold-and-resolve.json) and [six recipient checks](evidence/M6/student.json) reproduced exactly via `EXAMPLE_DIR=.tools/recheck node scripts/exercise.mjs`. Updated scripts/capture.mjs and [recording](evidence/M6/demo.mp4). Verified playback of both passes, six transitions, audio continuity, and an error-free FFmpeg decode.
- The [release index](evidence/M6/README.md) separates software results from hardware checks. Recheck with `npm test`, `shasum -a 256 -c evidence/M6/live/artifacts.sha256` and `(cd release && shasum -a 256 -c SHA256SUMS)`. The separate handoff row in the [ledger](evidence/tables.md) covers writing and final verification after the M6 build cutoff. The local M6 tag contains the release. No open software blocker.
- Next run the [first-minute field trial](ROADMAP.md) with a guitarist and input disabled. Physical iPad, assistive technology, microphone and acoustic measurements remain untested. No publication, push or physical microphone activation.
