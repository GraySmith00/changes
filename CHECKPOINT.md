# Changes checkpoint

## M0 passed

- Reproduce at local tag M0 with `source scripts/env.sh && scripts/b build && npx playwright test tests/probe.spec.js`. First install instructions and toolchain in evidence/M0/setup.md. Live server on 127.0.0.1:4173 serves dist. Reuse it.
- Changed app/host.blood, probe, public/index.html, scripts, manifests, tests and dist. Evidence in evidence/M0, evidence/builds.jsonl, evidence/usage.jsonl, evidence/source.jsonl. Blood-web successfully rendered the studio probe, no fallback.
- Open environment issue with bundled Chromium headless shell wait for stability. Installed Google Chrome passed. Device output and physical iPad untested. No actual microphone.
- Next implement M1 pitch, chord, guitar and timeline modules with native Blood tests. Read PRD, git status and last checkpoint after a restart. Record each phase via evidence/phase, scripts/b and scripts/snapshot.py. Keep the static build running.
