# Chrome DevTools · M6

First navigation in a clean isolated context. All 12 visible page requests returned 200 from loopback and both console inspections were empty. The page reported a mount at 146.2 ms. [Resource Timing](requests.json) totals 684,432 decoded body bytes, 688,032 transfer bytes including the API’s header estimate. The Python server sends uncompressed assets. These values exclude the service worker’s own precache fetches and on-demand input scripts. The worker had taken control by inspection time.

A separate 5 s Chrome DevTools performance trace of a reload reported 153 ms LCP, 4 ms TTFB, 150 ms render delay and 0.00 CLS. No throttling. HTTP cache ignored, service worker active. These are local lab values. The multi-engine suite was running separately on the same machine.

```text
## Network requests
Showing 1-12 of 12 (Page 1 of 1).
reqid=1 GET http://127.0.0.1:4173/ [200]
reqid=2 GET http://127.0.0.1:4173/studio.css [200]
reqid=3 GET http://127.0.0.1:4173/browser.js [200]
reqid=4 GET http://127.0.0.1:4173/blood-dom.js [200]
reqid=5 GET http://127.0.0.1:4173/files.js [200]
reqid=6 GET http://127.0.0.1:4173/local.js [200]
reqid=7 GET http://127.0.0.1:4173/install.js [200]
reqid=8 GET http://127.0.0.1:4173/input.js [200]
reqid=9 GET http://127.0.0.1:4173/audio.js [200]
reqid=10 GET http://127.0.0.1:4173/tick.js [200]
reqid=11 GET http://127.0.0.1:4173/studio.wasm [200]
reqid=12 GET http://127.0.0.1:4173/mark.svg [200]
## Console messages
<no console messages found>
```
