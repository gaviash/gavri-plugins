import json, sys, urllib.request, urllib.parse, time
UA={"User-Agent":"cartoon-short/1.0"}
for q in sys.argv[1:]:
    u="https://api.openverse.org/v1/audio/?"+urllib.parse.urlencode({"q":q,"license":"cc0","page_size":6})
    try: d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
    except Exception as e: print(q,"ERR",e); continue
    print("##",q)
    for r in d["results"]: print(f'  {r["id"]} | {r["title"][:50]} | {r.get("duration")} ms | {r.get("source")} | {r["creator"]}')
    time.sleep(0.6)
