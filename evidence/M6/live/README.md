# Ten-minute foreground playback

[Raw profile with samples](profile.json) · [Build identifiers](artifacts.sha256) · [Pass log](test.txt) · [Test](../../../tests/profile.spec.js) · [Independent PCM run](../render-chromium.json)

Chrome 159.0.8154.113, Apple M2 Pro with 16 GiB, macOS 26.6.2 arm64. One foreground page in an isolated Chrome process, default chart, no input. Local static server. The count and first downbeat preceded the 600-second sampling period. 61 samples taken every 10 seconds spanned 600.008 seconds. No page errors.

| Observation | Result |
| --- | ---: |
| Timeline changes | 200 |
| Visual error p95 / worst | 24.3 / 29.7 ms |
| Changes above 50 ms | 0 |
| Scheduled clicks including count and lookahead | 805 |
| Minimum scheduling lead | 45.0 ms |
| Accumulated scheduler error | 0 ms |
| Animation frame rate | 59.986 fps |
| Frame interval p95 / frames over 50 ms | 16.7 ms / 1 |
| Main-thread task occupancy | 9.04% |
| Renderer CPU / all sampled Chrome processes | 15.45% / 33.81% of one core |
| JS heap minimum / maximum | 2,878,592 / 4,744,448 bytes |
| JS heap at end / after stop and forced collection | 3,762,388 / 3,231,032 bytes |
| Wasm memory at start / end | 2,359,296 / 2,424,832 bytes |
| DOM nodes after collection | 1,033 |

The test listens for metronome events on the browser port. From the first click at 0.045 seconds to the last at 603.045 seconds, 804 intervals at 0.75 seconds each total 603 seconds exactly. The independent offline render stops at the end of loop 50 and therefore includes 804 clicks. The live scheduling horizon already includes the next downbeat.

A DOM mutation observer samples the audio clock when the active bar changes. The comparison subtracts browser-reported output latency, with base latency as fallback, and the expected boundary relative to the count. This measures the DOM change. Display scanout and acoustic output require different equipment. Frame intervals come from requestAnimationFrame. Main-thread occupancy uses CDP TaskDuration divided by elapsed time. CPU uses changes in cumulative process CPU time for processes present at both reads. Short-lived processes can be missed. Percentages are distinct measures and must not be added.

Wasm grew by one 65,536-byte page. JavaScript samples include test arrays and the observer. This run found no continuing increase in Wasm memory. It cannot establish long-term leak freedom or performance on a tablet, under thermal throttling or with input enabled. See the [earlier 600-second run](../preflight/profile.json) for a separate development build.

```sh
. scripts/env.sh
shasum -a 256 -c evidence/M6/live/artifacts.sha256
PROFILE=600 EVIDENCE=.tools/recheck npx playwright test tests/profile.spec.js --project=chromium
```
