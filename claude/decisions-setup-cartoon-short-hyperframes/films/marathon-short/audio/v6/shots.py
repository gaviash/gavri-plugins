#!/usr/bin/env python3
"""Prints shot start frames (word cues from story.ts DEFS). usage: shots.py [mid]"""
import json,re,sys,os
W=json.load(open(os.path.expanduser('~/claude-server/marathon-short/voice/words.json')))
FR=[round(w['s']*30) for w in W]
src=open(os.path.expanduser('~/remotion-shorts/src/videos/marathon/story.ts')).read()
d=src[src.index('const DEFS'):src.index('export const SHOTS')]
ids=[int(x) for x in re.findall(r'\[(-?\d+), \d+, "(?:day|golden)"',d)]
A=[0 if w<0 else FR[w]-2 for w in ids]
A[3]=FR[7]+14
A.append(FR[-1]+36)
tot=round(W[-1]['e']*30)+45
if __name__=='__main__':
    B=A[1:]+[tot]
    print(json.dumps([[i+1,a,b] for i,(a,b) in enumerate(zip(A,B))]))
