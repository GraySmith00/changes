# Changes

[Watch both lines](evidence/M6/demo.mp4) · [Download the static build](https://raw.githubusercontent.com/GraySmith00/changes/main/release/changes-static.zip) · [Read the AI Ship Lab case study](AI-SHIP-LAB.md)

Changes is a guitar practice studio written in Blood and compiled to WebAssembly. It starts in C major at 80 BPM, with a standard 22-fret guitar. Everything needed for manual practice runs locally. No login, installation or microphone is needed.

## Run the studio

The compiled app is included in `dist`. You only need Git and Python 3 to get started.

```sh
git clone https://github.com/GraySmith00/changes.git
cd changes
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open [the local studio](http://127.0.0.1:4173/) or [the four-bar exercise](http://127.0.0.1:4173/?v=1&p=major251&key=C&bpm=80&mode=guides&line=1). If you already have the repository, `npm start` runs the same server. The prebuilt app needs no package installation.

## Put a finger on the B string

Press **Play** or **Space**. Count four clicks. Follow the green ring once around the chart.

| | Dm7 | G7 | Cmaj7 | Cmaj7 |
| --- | --- | --- | --- | --- |
| Line 1 · B string, number 2 | F · fret 6 | hold F | E · fret 5 | hold E |
| Its job in the chord | minor third | minor seventh | major third | major third |
| Line 2 · G string, number 3 | C · fret 5 | B · fret 4 | hold B | hold B |

Keep F ringing when the bass moves to G. It becomes the seventh of G7. Move down one fret when Cmaj7 arrives. Use **Demo** to hear it, turn Demo off, then try **Line 2**. Press **H** and play from memory. Use **Reflect** to record your own assessment. One trip around takes 12 seconds after the count-in.

For a slower pass, download [Hold and resolve](release/hold-and-resolve.json) and open **Share → Import JSON**. It uses 60 BPM, frets 5–9, thirds and sevenths only, with markers fading after two loops. Importing changes your active setup. Export a backup first if you want to restore it later.

![The opening studio with the B-string F marked](evidence/M6/studio-1440.png)

## From chord tones to a solo

Open **Solo tabs** or **Exercises → From chord tones to solos**. On a phone, tap **Tabs**, then **All tabs**. Each of the five exercises and three original practice solos has a **Guide** with a listening goal, an easier version and a way to check your playing. The [printable practice book](public/Changes-Solo-Tabs.pdf) has a 12-minute routine and all eight tabs in C for standard tuning.

1. Start with [Arpeggios on every chord](http://127.0.0.1:4173/?v=1&p=tab-arpeggios&mode=tabs) at 60 BPM. Play one note on each beat. In C, play D F A C over Dm7, G B D F over G7 and C E G B over Cmaj7. Descend B G E C in the last bar. Switch **Notes** to **Degrees** and say each note’s job aloud.
2. [Connect the arpeggios](http://127.0.0.1:4173/?v=1&p=tab-links&mode=tabs). In **Loop bars**, try C → B on the change to G7 and F → E on the change to Cmaj7. Play only beat 4 into beat 1. Once you can sing the landing, change beats 2 and 3 without disturbing it.
3. Work through exercises 03–05. Repeat a three-note rhythm with a rest, add a scale step between chord tones, then circle the next target from above and below.
4. In [One continuous line](http://127.0.0.1:4173/?v=1&p=tab-long-line&mode=tabs), select **Target → Hear selected only**. Add **Approach**. Compare bars 1–2 with bars 5–6. Both land on B, but the second phrase plays C and A♯ before it. Clear the selection to hear the full line. The next solos change a minor chord to a dominant and carry a call and response through a [12-bar shuffle](http://127.0.0.1:4173/?v=1&p=tab-blues&mode=tabs).

Use **Learn** to copy the line, **Trade bars** to answer the demo in the even bars, then **Improvise** to play over the chart and backing alone. **Next idea** cycles through three prompts per study. Aim for two different phrases that make the same changes audible. Use **Reflect** to track your own judgment. These solos have no automatic note grading.

In the tab, the top line is the high string. Tap a fret to hear it. A dash holds the last note and a dot marks a rest. The **&** falls later with swing or shuffle. Changing key, tuning or capo refingers the complete phrase on the available neck. Fret numbers are relative to the capo.

To apply the same approach to your own progression, open **Exercises → Arpeggios on my Studio chart**. The numbered fretboard pattern starts from your current target and restarts at every chord change. Studio and Solo tabs each remember their own setup and loop.

## Practice

- Tap a bar to seek. Select G7, then **Playback → Current and next chord** to repeat the resolution. The sliders icon opens Playback on a small screen. Change tempo, tap a beat, try half speed or add a tempo ramp. Compound meters count dotted quarters.
- Tap a note to listen. Focus, hover or hold it for details. **Settings → Voice leading** has nearest-tone strategies, string sets, CAGED positions and scoring weights. Select a nearest strategy and tap a fret to anchor the line. The range control sets the exact window, tuning, capo, handedness and fret spacing.
- **Exercises** also contains twelve fretboard drills. **Progressions** previews 36 charts in all twelve keys. The pencil opens the editor. Enter `| Dm7 G7 | Cmaj7 |` or use explicit beat lengths like `| Dm7:3 G7:1 | Cmaj7 |`. Every duration within a marked measure must be present. Use **Explorer** to hear a chord and inspect its spelling or a suggested scale.
- **Share** creates a temporary exercise link. A link from this preview works on this computer. For another computer, send the exercise JSON or use a reachable static host. Share links include the exercise title and setup. They exclude practice history, input information and audio. **My setup** returns to the personal session. Large exercises use JSON.
- Wait for **Ready offline** in Settings before disconnecting. Open the same site again to practice offline. Stop playback and close other Changes tabs to accept an update. Settings also has local backup, restore and reset. Back up before clearing site data or switching origins.
- Optional **Guitar input** requires permission each session. Wear headphones, pick a single clean note and use the six-click delay estimate. Uncertain changes are excluded. A detected pitch can have several fingerings. Manual practice stays available with input disabled. Real instrument and iPad tests are outstanding.

| Keys | Action |
| --- | --- |
| Space · Enter · ← / → | Play or pause · restart · previous or next chord |
| ↑ / ↓ · T · M · L | Adjust tempo · tap tempo · click · loop |
| F · H · N · V | Focus · hide notes · preview next tones · voice-leading line |
| Esc | Close a panel or leave focus view |
| Arrows on the neck · Enter | Move by string or fret · audition |
| ← / → on a tab fret · Enter · H | Previous or next note · audition · toggle Improvise and Learn |

## Build and verify

The [tested toolchain](evidence/M0/setup.md) uses macOS arm64, Python 3.12, Git, curl, Node 22, npm 10, a Wasm-capable LLVM Clang 21 and wasm-ld 21. On the tested Apple Silicon Tahoe machine with Homebrew LLVM 21 and zstd in /opt/homebrew, `sh scripts/lld-mac.sh` supplies the local linker if needed. Elsewhere provide compatible tools on PATH or use `BLOOD_CC` and `BLOOD_WASM_LD`. Other build hosts remain untested.

```sh
sh scripts/setup.sh
. scripts/env.sh
npm ci --no-audit --no-fund
npx playwright install firefox webkit
npm test
sh scripts/clean.sh
npm run package
```

Setup downloads pinned sources and compiler locally. Only the test suite uses npm dependencies. The Chromium project uses an installed Google Chrome. The test server reuses port 4173, so ensure it serves this checkout. Use `npm run build` for routine rebuilds. After rebuilding, a previously cached tab may need **Settings → Update and reload**. The [verification guide](evidence/M6/README.md) includes clean reinstall, 600-second profiling and capture commands.

## Static hosting

The [static ZIP](release/changes-static.zip) extracts to the same 22 files as `dist`. Verify it with `(cd release && shasum -a 256 -c SHA256SUMS)`. Use HTTP on loopback or HTTPS so browser modules and offline caching work.

Keep the directory intact, with `index.html` at its root. The same files work under a slash-terminated subpath like `/guitar/`. Serve `.wasm` as `application/wasm` and keep the service worker updateable. Preserve the query on refresh. No rewrite rules, server functions or API keys are needed.

For a future Vercel preview, unzip the static package into an empty directory. In that directory, inspect `vercel deploy --dry --json` and check that only the static files are selected. Once authorized to publish, use `vercel deploy`, choose **Other**, leave the build command empty and serve the directory root. Check the Wasm content type, a shared link refresh and the offline indicator on the resulting HTTPS origin. See [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build) and the [deploy CLI](https://vercel.com/docs/cli/deploy). No deployment was made.

## Engineering record

[Architecture](ARCHITECTURE.md) · [Blood notes](BLOOD_NOTES.md) · [Milestones](CHECKPOINT.md) · [Benchmarks](BENCHMARKS.md) · [AI Ship Lab](AI-SHIP-LAB.md) · [Field validation](ROADMAP.md) · [Original brief](Changes-Codex-PRD.md)

Tags `M0` through `M6` preserve each milestone. Compare the first playable build with its measured follow-up using `git diff M2 change -- app tests`. To make an offline source bundle, run `git bundle create release/changes-source.bundle HEAD main --tags`. Clone it with `git clone release/changes-source.bundle ../changes-review`. Only the static ZIP is intended for hosting.

Bundled notices cover the [Blood web runtime](dist/BLOOD-WEB-LICENSE.txt) and [Unicode data](dist/UNICODE-LICENSE.txt).
