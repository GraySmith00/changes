"""Only extract cumulative counts, never log chat content or other sessions."""
import json,os,pathlib,datetime,sys
thread=os.getenv("CODEX_THREAD_ID")
latest=None
if thread:
 for path in (pathlib.Path.home()/'.codex/sessions').rglob(f'*{thread}.jsonl'):
  for line in path.open():
   if '"token_count"' not in line: continue
   try: row=json.loads(line)
   except ValueError: continue
   data=row.get('payload',{})
   if row.get('type')=='event_msg' and data.get('type')=='token_count' and data.get('info'):
    latest={k:v for k,v in data['info']['total_token_usage'].items() if k in ['input_tokens','cached_input_tokens','output_tokens','reasoning_output_tokens','total_tokens']}
print(latest)
if len(sys.argv)>1:
 with open('evidence/usage.jsonl','a') as f:
  print(json.dumps(dict(time=datetime.datetime.now(datetime.timezone.utc).isoformat(),phase=sys.argv[1],usage=latest)),file=f)
