"""Aggregate tool wait intervals for this thread only. Run after a usage snapshot.
Do not save call IDs, payload contents, paths, environment or session identity.
"""
import datetime as dt
import json
import os
from pathlib import Path

root = Path('evidence')
start = dt.datetime.fromisoformat('2026-12-31T00:48:39+00:00')
snapshots = [json.loads(line) for line in (root / 'usage.jsonl').read_text().splitlines()]
end = dt.datetime.fromisoformat(snapshots[-1]['time'])
thread = os.getenv('CODEX_THREAD_ID')
if not thread:
    raise SystemExit('Task-specific counters unavailable')
paths = list((Path.home() / '.codex/sessions').rglob('*' + thread + '.jsonl'))
if len(paths) != 1:
    raise SystemExit('Missing an unambiguous thread log')
open_calls = {}
intervals = []
with paths[0].open() as file:
    for line in file:
        if '"response_item"' not in line[:120] or '_call' not in line[:150]:
            continue
        try:
            row = json.loads(line)
        except ValueError:
            continue
        if row.get('type') != 'response_item':
            continue
        when = dt.datetime.fromisoformat(row['timestamp'])
        if when < start or when > end:
            continue
        event = row['payload']
        kind = event.get('type', '')
        key = event.get('call_id')
        if kind in ('custom_tool_call', 'function_call'):
            open_calls[key] = when
        elif kind in ('custom_tool_call_output', 'function_call_output') and key in open_calls:
            intervals.append((open_calls.pop(key), when))

if not intervals or (min(t[0] for t in intervals) - start).total_seconds() > 60:
    raise SystemExit('These are not the original experiment counters')
intervals.extend((begin, end) for begin in open_calls.values())
merged = []
for a, b in sorted(intervals):
    if merged and a <= merged[-1][1]:
        merged[-1][1] = max(b, merged[-1][1])
    else:
        merged.append([a, b])


def coverage(left, right):
    return sum(max(0, (min(right, b) - max(left, a)).total_seconds()) for a, b in merged)


stats = []
prev = start
for snap in snapshots:
    if snap['phase'] == 'baseline':
        continue
    now = dt.datetime.fromisoformat(snap['time'])
    stats.append({'phase': snap['phase'], 'wall': round((now - prev).total_seconds(), 3),
                  'callsStarted': sum(prev <= a < now for a, _ in intervals),
                  'wallInCalls': round(coverage(prev, now), 3),
                  'cumulativeInCalls': round(coverage(start, now), 3),
                  'wallOutsideCalls': round((now - prev).total_seconds() - coverage(prev, now), 3)})
    prev = now

(root / 'waits.json').write_text(json.dumps(stats, indent=2) + '\n')
print(len(stats), 'phases with', len(intervals), 'tool intervals ending at the snapshot cutoff')
