import datetime, pathlib, subprocess,json,sys
p=pathlib.Path
phase=sys.argv[1]
def lines(paths):
 return sum(len(f.read_text().splitlines()) for f in paths)
src=list(p('app').rglob('*.blood'))
tests=[f for f in src if f.stem.endswith('_tests')]
record=dict(phase=phase,time=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),blood=lines(set(src)-set(tests)),bloodTests=lines(tests),browser=lines(p('public').rglob('*.js')),styles=lines(p('public').rglob('*.css')),html=lines(p('public').rglob('*.html')),otherTests=lines(f for f in p('tests').rglob('*') if f.is_file() and f.suffix in ['.js','.mjs','.py']),tooling=lines(f for f in p('scripts').glob('*') if f.is_file()),runtimeVendor=lines([p('dist/blood-dom.js')]) if p('dist/blood-dom.js').exists() else None)
print(record)
with open('evidence/source.jsonl','a') as f:print(json.dumps(record),file=f)
subprocess.run(['python3','scripts/usage.py',phase])
