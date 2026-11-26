"""story frames -> output frames for stills: python3 frames.py 90,300,...  (story.ts PAUSES)"""
import os,sys
os.environ["STORY"]=os.path.expanduser("~/remotion-shorts/src/videos/ice/story.ts")
sys.path.insert(0,os.path.expanduser("~/.claude/skills/cartoon-3d-short/templates/scripts"))
import pauses as P
print(",".join(str(round(P.out_of(int(x)))) for x in sys.argv[1].split(",")))
