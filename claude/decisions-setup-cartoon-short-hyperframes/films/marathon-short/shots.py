#!/usr/bin/env python3
"""Prints shot start frames (word cues from story.ts DEFS). usage: shots.py [mid]"""
import json,re,sys,os
W=json.load(open(os.path.expanduser('~/claude-server/marathon-short/voice/words.json')))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from wordmap import m
FR=[round(W[m(i)]['s']*30) for i in range(159)]  # V6 word numbering
src=open(os.path.expanduser('~/remotion-shorts/src/videos/marathon_style/story.ts')).read()
d=src[src.index('const DEFS'):src.index('export const SHOTS')]
ids=[int(x) for x in re.findall(r'\[(-?\d+), \d+, "(?:day|golden|lamp)"',d)]  # entries numbered 1000+ are the V7 insert: not cued here, so the sound's shot numbers stay valid
ids=[w for w in ids if w<1000]
A=[0 if w<0 else FR[w]-2 for w in ids]
A[3]=FR[7]+14
A.append(FR[-1]+36)
tot=round(W[-1]['e']*30)+45
if __name__=='__main__':
    B=A[1:]+[tot]
    print(json.dumps([[i+1,a,b] for i,(a,b) in enumerate(zip(A,B))]))
