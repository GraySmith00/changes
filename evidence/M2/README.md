# Frozen playable benchmark

Local tag `M2` captures the exact source, distribution, acceptance script, browser screenshots and raw metrics before guide-only filtering. Use a disposable worktree, not a checkout over ongoing work.

```sh
git worktree add --detach ../changes-m2 M2
cd ../changes-m2
# provide clang with wasm32 and wasm-ld, or on this host run sh scripts/lld-mac.sh
sh scripts/setup.sh
source scripts/env.sh
npm ci --no-audit
npx playwright install chromium --only-shell firefox webkit
scripts/b build
scripts/b test --engine native app/
# stop any other 4173 preview before comparing to avoid reusing a different revision
npx playwright test tests/studio.spec.js
PROFILE=12 npx playwright test tests/profile.spec.js --project=chromium
```

The Chromium project uses installed Chrome. The probe recorded issues with the separate headless shell on this host. The browser test starts with the four-bar chart at 80, changes C to D, seeks to the third chord, applies frets 5–9, changes tempo to 160, checks an invalid chord, replaces the chart, selects nearest and reloads. A second clean context runs for a full default loop. Two matrix entries skipped intentionally because layout capture runs once on Chrome. Capture 1440×900, 1280×720, 1024×768, 1920×1080, 768×1024, 390×844 and 320×670. The final layout test checks the fret numbers. The full flow preceded the last CSS height correction.

Time samples run against the actual app and real Web Audio contexts, with a test-only analyser and event listener. Peak is a sample from the browser graph, not acoustic output. Readiness is navigation to the post-mount mark. Transitions record the first observed animation frame of a changed bar, including a potential frame of observer delay. Subtract the reported latency and scheduled downbeat for a visual error estimate. Profile uses a separate CDP run. TaskDuration is main-thread busy time, not total computer CPU. Memory is JS heap only. First optimized build in clean.txt ran from isolated source with a new DB, existing toolchain and normal machine caches. The second build is an unchanged rebuild. A changed-source build is recorded in builds.jsonl. See source.jsonl and usage.jsonl at the M2 boundary.
