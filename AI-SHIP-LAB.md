# One finger, two chords

**The experiment** · Could Codex build a playable, offline guitar studio in Blood, and how expensive would the next change be?

[Watch the 30-second take](evidence/M6/demo.mp4) · [Open the exercise](http://127.0.0.1:4173/?v=1&p=major251&key=C&bpm=80&mode=guides&line=1) · [Inspect the numbers](BENCHMARKS.md)

![F on the second string stays put when G7 arrives](evidence/M6/transition.png)

F on the B string stays on fret six while the harmony changes from Dm7 to G7. The ring stays put. The marker switches from gold to violet because the minor third has become the minor seventh. E is one fret away. That small movement tests the harmony engine, physical fingering, accompaniment and clock together.

**Setup.** Codex started in an empty repository on an Apple M2 Pro. Blood 0.0.28 compiles the studio to Wasm. Its official web package renders the interface. Browser adapters supply Web Audio, storage, local input and installation. The 36 progressions and 12 lessons need no runtime server beyond static files.

**A failure worth showing.** A two-loop hint fade failed once in WebKit. A resize between typing and pressing Tab reproduced it six times across the three engines. The renderer had put the old zero back into the field. Blood now holds a draft until commit. The [same six attempts passed](evidence/M6/drafts.txt), including a check of the persisted value. The full release passed 45 native and 100 browser tests.

**Cost.** The [first playable slice](evidence/M2/README.md) took 24m 20s from the initial baseline. Adding a persisted thirds-and-sevenths filter took 37s between snapshots, 578,454 input tokens including 575,673 cached, and 1,672 output tokens. The change added 307 bytes of compressed Wasm. The final static ZIP is 294,422 bytes. The [ledger](evidence/tables.md) separates milestone and handoff observations. Initial setup is included in M0.

**What the evidence supports.** A ten-minute PCM render had no accumulated click drift. In a [separate live run](evidence/M6/live/README.md), all 200 changes appeared within 30 ms of the latency-adjusted browser clock. A real player, physical iPad, guitar input and acoustic latency still need field tests. The next engineering experiment is a matched React run. Stack efficiency remains an open question.

## Narration

159 words. At 145 words per minute, allow 66 seconds of speech plus seven seconds to hear the two changes.

> Keep one finger on the B string at fret six. That’s F. Listen to the bass change.
>
> Your finger stayed still. The third of D minor just became the seventh of G. Now slide down one fret. Hear it settle?
>
> This is Changes, a guitar practice studio I asked Codex to build in Blood. One WebAssembly module chooses the notes, plans the whole line and tells the browser when to play.
>
> I froze the first playable version, then asked for a filter that only recommends thirds and sevenths. That edit took thirty-seven seconds between snapshots, including tests. It added three hundred and seven compressed bytes.
>
> One bug showed why the tests mattered. A screen refresh could erase a number halfway through typing. Keeping a draft fixed it in all three browsers.
>
> The ten-minute render held its timing. The real test comes next. Hide the markers, give a guitarist the instrument, and see if they can still hear that move.

## Shot list

| Time | Picture and sound |
| --- | --- |
| 0–13 s | Start at 4.1 s in the [recording](evidence/M6/demo.mp4), with Dm7 sounding. Let the first G7 and Cmaj7 land without narration. Hold or replay the [close transition](evidence/M6/voice-leading.png) under the explanation. |
| 13–29 s | Cut from [tablet](evidence/M6/touch-1024.png) to [shared chart](evidence/M6/shared.png), then the clock and audio diagram in [Architecture](ARCHITECTURE.md). |
| 29–47 s | Show the [frozen studio](evidence/M2/studio-1440.png), then the small [change](evidence/change/lines.tsv). Put 37 seconds and +307 gzip bytes on screen with the cache-inclusive token counts. |
| 47–60 s | Crop [regression evidence](evidence/M6/drafts.txt) to expected 2, received 0 and the six passes. |
| 60–73 s | Show [804 rendered clicks](evidence/M6/render-chromium.json), then the last six seconds of the take as the markers disappear. Leave a breath for the chord. |

The clip uses only a fresh local studio page and its generated master bus. No microphone, desktop activity, user files or human performance appears in the take. Local draft for review. No publication.
