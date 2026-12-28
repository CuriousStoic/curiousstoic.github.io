#!/usr/bin/env python3
"""The daily ideas on curiousstoic.com: choose, check and add 1 day of 5 ideas.

  python3 tools/ideas.py selftest
  python3 tools/ideas.py status --date 2026-12-29
  python3 tools/ideas.py pick   --date 2026-12-29 --libs /path/holding/the/5/apps [--skip-words "words|to|skip"] [--skip-ids app:id,app:id]
  python3 tools/ideas.py check  day.json [--skip-words "..."]
  python3 tools/ideas.py add    day.json [--skip-words "..."]

ideas/feed.json is also the log: every topic used is in it. A topic comes back only when every topic of its app was used.
day.json: {"date": "YYYY-MM-DD", "ideas": [5 ideas]}, each idea with the card fields below plus "essay", "library", "sources".
"""
import argparse, hashlib, json, os, re, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEED = os.path.join(ROOT, "ideas", "feed.json")
ESSAYS = os.path.join(ROOT, "ideas", "essays")
ICONS = os.path.join(ROOT, "shared", "lib", "lucide.min.js")
APPS = ["gyaan", "booksinsights", "ai-learning", "dyslexia", "womens-health"]
CARD = ["id", "app", "topic", "open", "title", "line", "remember", "visual"]
DASHES = re.compile("[\u2010-\u2015\u2212]|(?<=\\w)-(?=\\w)| - ")


def load(path):
    with open(path, encoding="utf-8-sig") as f:
        return json.load(f)


def save(path, data):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def feed():
    return load(FEED)


def library(app, libs):
    """[(id, title, the topic's whole record as text)] in the app's own data."""
    base = os.path.join(libs, app)
    if app in ("gyaan", "booksinsights"):
        data = load(os.path.join(base, "data", "gyaan.json" if app == "gyaan" else "books.json"))
        topics = data["topics"]
    elif app == "dyslexia":
        topics = load(os.path.join(base, "content", "dyslexia.json"))["topics"]
    else:
        topics = [t for a in load(os.path.join(base, "data", "map.json"))["areas"] for t in a["topics"]]
    out = []
    for t in topics:
        text = json.dumps(t, ensure_ascii=False)
        guide = os.path.join(base, "data", "guides", t["id"] + ".json")
        if os.path.exists(guide):
            with open(guide, encoding="utf-8-sig") as f:
                text += f.read()
        out.append((t["id"], t["title"], text))
    return out


def choose(topics, used, app):
    """The topics used the fewest times, in a fixed shuffle: every topic once before any comes back."""
    low = min(used.get(t[0], 0) for t in topics)
    left = [t for t in topics if used.get(t[0], 0) == low]
    left.sort(key=lambda t: hashlib.sha256(f"{app}/{t[0]}/{low}".encode()).hexdigest())
    return left[0], len(left)


def pick(args):
    days = feed()["days"]
    skip_ids = set(filter(None, (args.skip_ids or "").split(",")))
    words = re.compile(args.skip_words, re.I) if args.skip_words else None
    result = []
    for app in APPS:
        topics = [t for t in library(app, args.libs)
                  if f"{app}:{t[0]}" not in skip_ids and not (words and words.search(t[2]))]
        if not topics:
            sys.exit(f"No topics left for {app}: check --libs")
        used, before = {}, {}
        for d in days:
            for i in d["ideas"]:
                if i["app"] == app:
                    used[i["open"]] = used.get(i["open"], 0) + 1
                    before.setdefault(i["open"], []).append(i["title"])
        t, left = choose(topics, used, app)
        result.append({"app": app, "open": t[0], "topic": t[1], "topics_in_app": len(topics),
                       "unused_left": left, "ideas_already_written_on_this_topic": before.get(t[0], [])})
    print(json.dumps({"date": args.date, "picks": result}, ensure_ascii=False, indent=2))


def words_of(idea):
    """Every word a reader sees, for the dash and word checks. Quotes with a "by" and source names keep their own dashes."""
    v = idea.get("visual", {})
    seen = [idea.get("title", ""), idea.get("line", ""), v.get("title", ""), v.get("note", "")]
    for r in idea.get("remember", []):
        seen += [str(x) for x in r]
    for b in idea.get("essay", []):
        if isinstance(b, str):
            seen.append(b)
        elif "h" in b:
            seen.append(b["h"])
        elif "q" in b and not b.get("by"):
            seen.append(b["q"])
    kind = v.get("kind")
    for x in v.get("items", []):
        if isinstance(x, str):
            seen.append(x)
        elif kind == "bars":
            seen.append(str(x[0]))
        else:
            seen += [str(y) for y in x[1:]]
    if v.get("center"):
        seen.append(str(v["center"][1]))
    return seen


def check(day, words=None, days=None):
    bad = []
    days = feed()["days"] if days is None else days
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", str(day.get("date", ""))):
        bad.append("date must be YYYY-MM-DD")
    if any(d["date"] == day.get("date") for d in days):
        bad.append("this date is already in the feed")
    ideas = day.get("ideas", [])
    if [i.get("app") for i in ideas] != APPS:
        bad.append("ideas must be exactly 5, in this order: " + ", ".join(APPS))
    old_ids = {i["id"] for d in days for i in d["ideas"]}
    old_titles = {i["title"].lower() for d in days for i in d["ideas"]}
    with open(ICONS, encoding="utf-8") as f:
        icons = f.read()

    def icon_ok(name):
        return bool(re.fullmatch(r"[a-z0-9-]+", str(name))) and "".join(p.capitalize() for p in name.split("-")) in icons

    for i in ideas:
        n = i.get("id", "?")
        for k in CARD + ["essay", "library", "sources"]:
            if not i.get(k):
                bad.append(f"{n}: {k} is missing")
        if any(f"{n}: {k} is missing" in bad for k in CARD + ["essay", "library", "sources"]):
            continue
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", n):
            bad.append(f"{n}: id must be plain lowercase words joined by hyphens")
        if n in old_ids or i["title"].lower() in old_titles:
            bad.append(f"{n}: this id or title was used before")
        if len(i["title"]) > 70:
            bad.append(f"{n}: title is longer than 70 characters")
        if len(i["line"]) > 170:
            bad.append(f"{n}: line is longer than 170 characters")
        if len(i["remember"]) != 3 or any(len(r) != 2 or " " in r[0].strip() for r in i["remember"]):
            bad.append(f"{n}: remember must be 3 pairs of [1 word, meaning]")
        for w in words_of(i):
            if DASHES.search(w):
                bad.append(f"{n}: a dash or hyphen in: {w[:80]}")
        everything = json.dumps(i, ensure_ascii=False)
        hit = words.search(everything) if words else None
        if hit:
            bad.append(f"{n}: a word that must not be public: {hit.group(0)}")
        for b in i["essay"]:
            if not (isinstance(b, str) or (isinstance(b, dict) and set(b) in ({"h"}, {"q"}, {"q", "by"}, {"v"}))):
                bad.append(f"{n}: an essay part must be text, h, q (with by) or v")
        count = len(" ".join(b if isinstance(b, str) else b.get("q", "") for b in i["essay"] if isinstance(b, (str, dict))).split())
        if not 420 <= count <= 850:
            bad.append(f"{n}: the essay has {count} words; it needs 420 to 850")
        if sum(1 for b in i["essay"] if isinstance(b, dict) and "v" in b) != 1:
            bad.append(f"{n}: the drawing (v) must sit in the essay exactly once")
        if sum(1 for b in i["essay"] if isinstance(b, dict) and "h" in b) < 2:
            bad.append(f"{n}: the essay needs at least 2 headings")
        if any(len(x) != 3 or x[0] not in APPS for x in i["library"]):
            bad.append(f"{n}: library must be [app, topic id, title] rows")
        elif not any(x[0] == i["app"] and x[1] == i["open"] for x in i["library"]):
            bad.append(f"{n}: library must include the topic itself")
        if any(len(s) not in (1, 2) or (len(s) == 2 and not str(s[1]).startswith("https://")) for s in i["sources"]):
            bad.append(f"{n}: sources must be [text] or [text, https link]")
        v = i["visual"]
        kind, items = v.get("kind"), v.get("items", [])
        shape = {"steps": (3, 3), "versus": (2, 2), "bars": (2, 5), "pieces": (2, 6), "hub": (4, 6), "ring": (0, 0)}
        if kind not in shape:
            bad.append(f"{n}: visual kind must be one of " + ", ".join(shape))
            continue
        lo, hi = shape[kind]
        if not lo <= len(items) <= hi:
            bad.append(f"{n}: a {kind} drawing needs {lo} to {hi} items")
        if kind in ("bars", "pieces", "ring") and not v.get("title"):
            bad.append(f"{n}: a {kind} drawing needs a title")
        if kind == "ring" and not (isinstance(v.get("pct"), int) and 0 < v["pct"] <= 100):
            bad.append(f"{n}: a ring needs pct, a whole number up to 100")
        if kind == "bars" and any(len(x) != 2 or not isinstance(x[1], (int, float)) or not 0 < x[1] <= 100 for x in items):
            bad.append(f"{n}: bars need [label, number up to 100]")
        size = {"steps": 2, "versus": 3, "hub": 2}.get(kind)
        if size:
            rows = list(items) + ([v["center"]] if kind == "hub" and v.get("center") else [])
            if kind == "hub" and not v.get("center"):
                bad.append(f"{n}: a hub needs a center [icon, word]")
            for x in rows:
                if not isinstance(x, list) or not x:
                    bad.append(f"{n}: a {kind} item has the wrong shape")
                    continue
                if x in items and len(x) != size:
                    bad.append(f"{n}: a {kind} item needs {size} parts")
                if not icon_ok(x[0]):
                    bad.append(f"{n}: unknown Lucide icon {x[0]}")
    return bad


def add(day):
    data = feed()
    os.makedirs(ESSAYS, exist_ok=True)
    for i in day["ideas"]:
        save(os.path.join(ESSAYS, i["id"] + ".json"), {k: i[k] for k in ("essay", "library", "sources")})
    data["days"].append({"date": day["date"], "ideas": [{k: i[k] for k in CARD} for i in day["ideas"]]})
    data["days"].sort(key=lambda d: d["date"], reverse=True)
    save(FEED, data)


def selftest():
    data = feed()
    newest = data["days"][0]
    day = {"date": "2099-01-01", "ideas": []}
    for i in newest["ideas"]:
        day["ideas"].append({**i, **load(os.path.join(ESSAYS, i["id"] + ".json"))})
    problems = check(day, days=[])
    assert not problems, "the newest day should pass:\n" + "\n".join(problems)
    broken = json.loads(json.dumps(day))
    broken["ideas"][0]["line"] = "A line with a well-known hyphen"
    broken["ideas"][1]["visual"] = {"kind": "steps", "items": [["not-an-icon", "a"], ["heart", "b"], ["heart", "c"]]}
    found = " ".join(check(broken, days=[]))
    assert "hyphen" in found and "not-an-icon" in found, "the check missed a planted mistake"
    topics, used, seen = [(str(n), "t", "") for n in range(7)], {}, []
    for _ in range(14):
        t, _left = choose(topics, used, "x")
        used[t[0]] = used.get(t[0], 0) + 1
        seen.append(t[0])
    assert len(set(seen[:7])) == 7 and len(set(seen[7:])) == 7, "a topic came back too early"
    for d in data["days"]:
        assert [i["app"] for i in d["ideas"]] == APPS, d["date"] + " is not complete"
        for i in d["ideas"]:
            assert os.path.exists(os.path.join(ESSAYS, i["id"] + ".json")), "no essay for " + i["id"]
    print("selftest OK:", len(data["days"]), "days in the feed")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("what", choices=["selftest", "status", "pick", "check", "add"])
    p.add_argument("file", nargs="?")
    p.add_argument("--date")
    p.add_argument("--libs")
    p.add_argument("--skip-words")
    p.add_argument("--skip-ids")
    a = p.parse_args()
    if a.what == "selftest":
        selftest()
    elif a.what == "status":
        print(json.dumps({"date": a.date, "exists": any(d["date"] == a.date for d in feed()["days"])}))
    elif a.what == "pick":
        pick(a)
    else:
        day = load(a.file)
        problems = check(day, re.compile(a.skip_words, re.I) if a.skip_words else None)
        if problems:
            print("\n".join(problems))
            sys.exit(1)
        if a.what == "add":
            add(day)
        print("OK" if a.what == "check" else "Added " + day["date"])


if __name__ == "__main__":
    main()
