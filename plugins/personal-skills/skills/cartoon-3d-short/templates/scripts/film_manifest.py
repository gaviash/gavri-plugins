#!/usr/bin/env python3
"""film.json: which files ARE the film right now, with their fingerprints.
usage: film_manifest.py <project dir> set <role> <file> [<role> <file> ...]   record (or replace) files
       film_manifest.py <project dir> check                                  every file still matches?
       film_manifest.py <project dir> hash <role>                            print one fingerprint (for a review prompt)
       film_manifest.py --self-test
Roles: script, lines, take (voice.wav), words, plan, story, mix, video (no subtitles), final (delivered mp4), review (last review file).
A review cites the final's fingerprint; `check` fails when a file changed after it was recorded (re-review, re-burn, re-count)."""
import hashlib, json, os, sys, time

def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()[:16]

def load(d):
    p = os.path.join(d, "film.json")
    return json.load(open(p)) if os.path.exists(p) else {"files": {}}

def save(d, m): json.dump(m, open(os.path.join(d, "film.json"), "w"), indent=1)

def cmd(d, args):
    m = load(d)
    if args[0] == "set":
        for role, f in zip(args[1::2], args[2::2]):
            path = os.path.abspath(os.path.join(d, f))
            m["files"][role] = {"path": path, "sha": sha(path), "at": time.strftime("%Y-%m-%d %H:%M")}
            print(f"{role}: {path} {m['files'][role]['sha']}")
        save(d, m); return 0
    if args[0] == "hash": print(m["files"][args[1]]["sha"]); return 0
    if args[0] == "check":
        bad = 0
        for role, e in m["files"].items():
            now = sha(e["path"]) if os.path.exists(e["path"]) else "missing"
            ok = now == e["sha"]; bad += not ok
            print(f"{'OK     ' if ok else 'CHANGED'} {role:7} {e['sha']} -> {now}  {e['path']}")
        if bad: print("A file changed since it was recorded: redo what depends on it (counts, subtitles, review), then `set` it again.")
        return 1 if bad else 0
    print(__doc__); return 2

def self_test():
    import tempfile
    d = tempfile.mkdtemp(); f = os.path.join(d, "a.txt"); open(f, "w").write("one")
    assert cmd(d, ["set", "script", "a.txt"]) == 0 and cmd(d, ["check"]) == 0
    open(f, "w").write("two"); assert cmd(d, ["check"]) == 1
    print("self-test OK")

if __name__ == "__main__":
    if sys.argv[1:] == ["--self-test"]: self_test(); sys.exit(0)
    if len(sys.argv) < 3: print(__doc__); sys.exit(2)
    sys.exit(cmd(sys.argv[1], sys.argv[2:]))
