# What it took to build Changes

[Stage and cumulative tables](evidence/tables.md) · [Build ledger](evidence/builds.jsonl) · [Usage](evidence/usage.jsonl) · [Source](evidence/source.jsonl) · [Tool waits](evidence/waits.json) · [Decisions and retries](evidence/experiment.md)

**Question.** Could Codex ship a usable Blood web studio, and what would a small tested change cost? The static product is playable in three desktop engines. A musician still needs to judge the lesson and the sound on real equipment. This run provides no evidence of a token advantage over React.

## Freeze and measured edit

| Observation | Frozen M2 | Follow-up alone | Through the M6 build |
| --- | ---: | ---: | ---: |
| Local revision | `44599fa` | `7d7c031` | tag `M6` |
| Elapsed | 24m 20s | 37s | 1h 55m 15s |
| Input including cache | 12,446,703 | 578,454 | 77,123,725 |
| Of which cached | 12,263,188 | 575,673 | 76,234,757 |
| Uncached input | 183,515 | 2,781 | 888,968 |
| Output | 58,119 | 1,672 | 253,740 |
| Optimized Wasm bytes | 321,544 | +885 | 584,603 |
| Wasm gzip bytes | 140,893 | +307 | 245,783 |
| Complete static bytes | 393,532 | +885 | 702,862 |
| Static gzip bytes | 165,990 | +307 | 292,690 |

The last handoff sample at 02:58:03 UTC included documentation, the end of the live test, capture and verification. Elapsed time reached 2h 09m 24s. The session had recorded 88,548,891 input tokens including 87,538,158 cached, plus 282,261 output tokens. Git archive creation and its clone check came after this sample.

The follow-up restricts nearest recommendations to thirds and sevenths, explains impossible chords and restores the preference after reload. It added **five Blood implementation lines**, twenty native test lines and twenty Playwright lines. It added no browser glue. One changed-source build took 1.190 s. The two wrapped commands took 3.480 s in total. See the [separate passes](evidence/change/tests.txt) and `git diff M2 change -- app tests`. The 37 seconds is elapsed between counter snapshots, including test orchestration. A single tiny edit is a poor predictor of a larger feature.

M2 is a frozen baseline. [Reproduce it separately](evidence/M2/README.md). Its live flow ran before a final CSS adjustment at 720p. Sizing was rechecked after the adjustment. The pre-filter tag and its evidence remain unchanged. The updated acceptance flow also passes at M6.

## Measurement method

- The run began at 00:48:39 UTC on 31 December 2026 in an empty directory. The session identified Codex on GPT-6. Effort and specific service configuration were unavailable. No human intervention beyond the original brief was needed. The metrics contain counters and short build diagnostics. No prompts, credentials or unrelated session traces are included.
- The session exposes cumulative `token_count` metadata. The first saved sample at 00:49:08 includes the brief and initial inspection. M0 includes that amount once. Every later stage subtracts the preceding snapshot. Input includes cached tokens. Output includes any reasoning-token subset. Total is input plus output. Repeated context can dominate input. Counts measure recorded usage, not a bill. The handoff row covers final writing and the remaining live profile through its stated cutoff. A counter cannot include its own subsequent report.
- [waits.py](scripts/waits.py) merges call-to-result intervals from this task only and splits them at snapshot boundaries. It saves durations and counts. Background processes can run while other work continues. The separate compiler timers can overlap those intervals and each other. Active engineering time is unknown. Time outside calls includes generation, orchestration and context management.
- [snapshot.py](scripts/snapshot.py) counts physical lines including comments and blanks. The M0 and M1 probe host is inline in HTML. The 30-line vendor runtime is minified. Distribution copies are excluded. Generated Wasm, cache digests and PNGs are included by byte size. No generated application source is attributed to Blood. The [static archive](evidence/M6/archive.txt) is ZIP-compressed. The gzip column sums files independently at level 9. A clean DevTools navigation instead observed 684,432 decoded bytes for 12 page resources on the uncompressed Python server, excluding the worker's own installation and optional capture path. [Network record](evidence/M6/devtools.md)
- Host was Apple M2 Pro, 16 GiB, macOS 26.6.2 arm64, Node 22.15.1, npm 10.9.2 and Python 3.12.8. [Toolchain pins and adapter decision](evidence/M0/setup.md) cover Blood 0.0.28, Clang 21.1.2, LLD 21.1.8, the official drum example and the browser runtime. The Blood package has one direct production dependency, `web`. M6 adds one test-only dependency, `verify`. One direct npm dev dependency, Playwright Test 1.66.1, installs three npm packages on this host. No runtime npm packages.
- Setup observations include 7.5 s for Blood, 15.9 s for an upstream clone, 1.4 s for npm installation and 20.9 s for browser installation. These overlapped reading and toolchain troubleshooting. M0, including the feasibility prototype, took 6m 13s. Setup-only active time and separate reading time are unavailable. A [fresh reinstallation](evidence/M6/fresh.txt) from pinned sources with existing system prerequisites took 27.092 s including compilation, native and pitch tests. [Isolated source](evidence/M6/clean.txt) with a new Blood store and installed tools built in 1.684 s, then 0.030 s unchanged. Both comparisons produced byte-identical distributions.
- The wrapper runs `blood build changes.root -o .tools/studio.wasm --emit cdylib --target wasm32-unknown-unknown --opt z`. Seconds time the Blood subprocess, excluding file copying and ZIP packaging. **62 of 62 instrumented optimized builds succeeded**. Of 189 wrapped build, lint, check and test calls, 19 returned nonzero. These include 15 check failures across 10 diagnostic codes and four nonzero native test commands. Codes are extracted from the first 320 diagnostic characters per failure, a lower bound. Browser failures are recorded separately. See [corrections](BLOOD_NOTES.md), [duplicate unlock](evidence/M6/duplicate-unlock.txt) and [draft reset](evidence/M6/drafts.txt).
- `python3 scripts/metrics.py` regenerates the tables from the saved ledgers without session access. The original capture tools were used during the experiment only. The compiler ledger closed at the M6 build. Subsequent local reruns, including handoff checks, write to ignored `.tools/builds.jsonl`.

## Playback observations

The [browser flow](tests/studio.spec.js) measured navigation to the mounted app before the user gesture. A real AudioContext supplied timestamps, a graph analyser and output latency when available. The table shows one local run per engine. Each row spans a count and one loop. The visual error is the maximum of the four observed transitions against the scheduled downbeats, including the return. An animation-frame sampler can add a frame. Concurrent browser tests can add load.

| Engine | Ready ms | Frames/s | Frame p95 ms | Max visual error ms |
| --- | ---: | ---: | ---: | ---: |
| [M2 Chrome 159](evidence/M2/time-chromium.json) | 57.4 | 59.06 | 16.8 | 32.3 |
| [M2 Firefox 162](evidence/M2/time-firefox.json) | 47 | 59.80 | 16.68 | 41.6 |
| [M2 WebKit 27.2](evidence/M2/time-webkit.json) | 85 | 60.10 | 19 | 53.8 |
| [M6 Chrome 159](evidence/M6/time-chromium.json) | 61.5 | 60.00 | 16.7 | 35.0 |
| [M6 Firefox 162](evidence/M6/time-firefox.json) | 66 | 58.74 | 16.84 | 36.3 |
| [M6 WebKit 27.2](evidence/M6/time-webkit.json) | 94 | 60.09 | 19 | 45.8 |

WebKit exceeded the 50 ms target once in M2 and once at [M4](evidence/M4/time-webkit.json). Every transition in the three final short runs met it. [M2’s 12-second Chrome profile](evidence/M2/profile.json) measured 59.28 fps, 0 ms scheduled drift, 23.76% main-thread task occupancy and a JS heap of 2.91–3.38 MB. Other engines did not expose comparable process counters. The [M6 600-second foreground report](evidence/M6/live/README.md) measured 59.99 fps, 0 ms scheduled drift, 29.7 ms worst visual difference across 200 changes and 9.04% main-thread task occupancy. The JS heap ranged from 2.88 to 4.74 MB. Wasm grew by one 64 KiB page.

[Rendered PCM](evidence/M6/render-chromium.json) used an independent click channel to check all 804 onsets over a count and 50 loops. Zero accumulated onset drift, worst individual click error 0.084 ms or less, peak 0.298, zero clipped samples and a silent tail. [Firefox](evidence/M6/render-firefox.json) and [WebKit](evidence/M6/render-webkit.json) each rendered one loop. No measurement includes transducer, Bluetooth, room or physical screen latency.

A demanding 128-change chart exposed a separate UI bottleneck. The synchronous Apply action in Chrome / Firefox / WebKit took [494 / 704 / 426 ms](evidence/M6/dense-before) before pruning. A backwards lower bound brought the same cases to [29 / 21 / 24 ms](evidence/M6/dense-after). Release samples were 29.5 / 22 / 20 ms. These single observations exclude paint time. [Exhaustive short-line checks](app/guide_tests.blood) guard the optimum.

## Future React baseline

1. Start in a fresh repository with no copied implementation. Match Codex model, effort if exposed, host, browser builds, caches and tool access. Log any unmatched settings. Capture usage before setup and after installation, docs, acceptance and the follow-up. Keep setup and documentation separate and in the inclusive total.
2. Freeze the [M2 specification](Changes-Codex-PRD.md) at the four-bar chart, 22-fret responsive neck, editable sequence, key, 50–160 BPM minimum, count-in, loop, three audio parts, synchronized targets, two lines and nearest legal pitch. Omit subsequent milestones. Use the same empty-profile accessibility and keyboard interactions. Preserve the musical assertions and timing thresholds if test selectors need adapting.
3. Run the tagged M2 acceptance scripts, including C to D, third-chord seek, frets 5–9, 160 BPM, invalid then valid edit, nearest pitch, reload and full 80 BPM loop. Capture the same seven sizes and 12-second Chrome sample. Include an isolated clean build and unchanged rebuild. Stop at the first fully passing, visually inspected frozen slice, or the same time limit with failures recorded. Tag it before any follow-up work.
4. Measure only the persisted thirds-and-sevenths toggle and the equivalent [behavior tests](tests/change.spec.js) after the freeze. Record changed build time and all failed attempts. Keep incomplete runs visible. Repeat matched trials and report spread before drawing conclusions about stack efficiency.
