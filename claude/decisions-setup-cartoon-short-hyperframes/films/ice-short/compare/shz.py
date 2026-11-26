import sys,asyncio;sys.path.insert(0,'shz_lib')
from shazamio import Shazam
async def go():
    s=Shazam()
    for f in sys.argv[1:]:
        r=await s.recognize(f);t=r.get('track');print(f,(t.get('title'),t.get('subtitle')) if t else 'pas de résultat')
asyncio.run(go())
