# Release checks

[Studio](http://127.0.0.1:4173/) · [Screen recording](demo.mp4) · [First loop with count-in](first-loop.wav) · [Pass log](tests.txt) · [Performance](live/README.md) · [Known limits](../../ROADMAP.md)

## Evidence by requirement

| Result | Evidence |
| --- | --- |
| Passed · repeatable release | [New source copy and empty compiler store](clean.txt), [empty project with pinned tools reinstalled](fresh.txt), [static ZIP and digest](archive.txt). Both builds matched `dist` byte for byte. |
| Passed · 45 native tests | [Release invocation](tests.txt), [finite transport](model.txt), [domain and test files](../../app/). The [exhaustive projection](../../app/model_tests.blood) asserts 76 states and 692 generated edges with a limit of 1,024 states. |
| Passed · 100 Playwright cases | [Results](tests.txt) across Chrome, Firefox and WebKit. Five intentional skips cover three opt-in profile entries and two duplicate screenshot matrices. The Chrome profile runs separately. All three engines have touch and adaptive layout tests. |
| Passed · first minute | [Dm7](studio-1440.png) → [G7 with the same F](transition.png) → [E on the tablet](touch-1024.png). [Movement preview](voice-leading.png), [arpeggio order](arpeggio.png), [CAGED](caged.png), [mirrored neck and capo](lefty.png). Both lines, hiding, transpose, 5–9, tempo and transition loops are in [studio.spec.js](../../tests/studio.spec.js). |
| Passed · author and share | [Shared custom chart](shared.png), [editor and recipient tests](../../tests/charts.spec.js), [oversized exercise](../../tests/limits.spec.js), [crossing the end of the chart](../../tests/mixer.spec.js). Shared sessions leave personal setup intact. [Six isolated recipient sessions](student.json) confirmed the [60 BPM exercise](../../release/hold-and-resolve.json) through file and link in each engine. |
| Passed · practice and persistence | [Lesson list](exercises.png), [progress](progress.png), [Explorer](explorer.png), [mixer](mixer.png). The [everyday suite](../../tests/everyday.spec.js) covers keyboard practice, backup rejection, confirmation, storage failure, restoration, reload and drafts. Progress shown is generated in a disposable browser. |
| Passed · browser offline behavior | [Chrome](offline-chromium.json), [Firefox](offline-firefox.json), [WebKit](offline-webkit.json). Installed cache on a nested path, reloaded offline, changed drills, rejected an inconsistent Wasm update and applied a coherent upgrade with saved settings. Physical installation untested. |
| Passed · synthetic input | [Signal matrix](pitch.json), [synthetic readout](feedback.png), [browser input fixtures](../../tests/input.spec.js). Capture is replaced before enabling the test stream. Permission denial, late grant cleanup, silence, switching, calibration, hits and manual practice exercised. No physical input used. |
| Passed · audio | [Chrome PCM](render-chromium.json), [Firefox](render-firefox.json), [WebKit](render-webkit.json), [stress test](../../tests/audio.spec.js), [Chrome DevTools network and trace](devtools.md). |
| Unverified · field use | Safari on iPad hardware, Home Screen installation, guitar strings and real attacks, acoustic latency, actual learning, assistive-technology listening and public hosting. [Next checks](../../ROADMAP.md). |

### Layout and timing

Inspected [1920](studio-1920.png), [1440](studio-1440.png), [1280](studio-1280.png), [1024](studio-1024.png), [768](studio-768.png), [390](studio-390.png) and [320](studio-320.png). Shared exercise layout probes covered 32 widths in each engine. Nine additional touch layouts checked every default change and a split extended chord chart. Compare [399 px](touch-399.png), [375 px](touch-375.png) and [320 px dense chart](extended-320.png). The narrow timeline scrolls horizontally. The neck follows the current target when the available display range shrinks.

The finite model covers one two-chord 6/8 bar, counting, looped or once, two rates, a current versus stale callback, closed state and 13 actions. A [three-step counterexample](duplicate-unlock.txt) went Play → Unlock → Duplicate. A matching generation could still re-anchor the clock twice. Pending status now gates launch. The suite also rejects an intentionally broken stale callback model. Direct tests cover 36 circular loop selections, 137 BPM in each meter over 600 seconds, ramps, pickups and score changes. This is a bounded proof plus tests of the implementation.

The local 1440×900, 30 fps recording captures a fresh Chrome tab and synthesized master only. [Capture measurements](capture.json) align all six encoded chord highlights to the score within 33 ms. The capture script reads uncompressed PCM from the generated master and checks for discontinuities before and after its sole AAC encode. The finished AAC/H.264 file decoded to the end with FFmpeg error checking, and both passes were reviewed by eye and ear. [Preflight](preflight/) measurements and earlier builds are historical. Use the release data in this directory and [live](live/) for final numbers.

### Input detail

[The shipping module](../../tests/pitch.mjs) ran 2,729 deterministic cases. The 1,377 steady tones cover MIDI 38–88, three sample rates (44.1, 48 and 96 kHz), three levels and three tuning offsets. All were accepted, with a median absolute error of 0.032 cents and a worst error of 1.355 cents. All 459 strong-second-harmonic cases and 153 each of attacks, vibrato, bends and quieter backing were within 25 cents of the fixture reference. The 153 loud-backing cases and 128 silence, noise, below-gate or backing-only cases were rejected. These generated examples do not estimate field accuracy. A clean backing tone at the exact target can still fool a monophonic detector. Use headphones.

[Earlier results](pitch-before.json) had eight strong-partial and two vibrato errors over 25 cents, including octave mistakes. Comparing interpolated valley depths corrected those fixtures. An [earlier mixer stress test](headroom-before/) also clipped. After adding soft saturation, all nine [Chrome](headroom-chromium.json), [Firefox](headroom-firefox.json) and [WebKit](headroom-webkit.json) combinations remained below 0.95 with zero clipped samples. The [draft failure log](drafts.txt) shows why input buffers now survive across view updates.

## Reproduce from the root

Follow the [setup steps](../../README.md) first. Tests use the local server or start one. These commands keep new output separate from the recorded evidence.

```sh
. scripts/env.sh
npm test
sh scripts/clean.sh
mkdir -p .tools/recheck
EVIDENCE=.tools/recheck node tests/pitch.mjs
EVIDENCE=.tools/recheck npx playwright test
PROFILE=600 EVIDENCE=.tools/recheck npx playwright test tests/profile.spec.js --project=chromium
EXAMPLE_DIR=.tools/recheck node scripts/exercise.mjs
cmp release/hold-and-resolve.json .tools/recheck/hold-and-resolve.json
python3 scripts/package.py
(cd release && shasum -a 256 -c SHA256SUMS)
```

For an optional networked reinstall in a temporary directory on the tested Apple Silicon host, run `LOCAL_LLD=1 sh scripts/fresh.sh` from a fresh shell in the project root. Omit `LOCAL_LLD=1` if the Wasm linker is already available. To reproduce the recording with the preview running and FFmpeg installed, run `EVIDENCE=.tools/recheck node scripts/capture.mjs`. No desktop or microphone recording is required.
