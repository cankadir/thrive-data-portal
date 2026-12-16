"""Completeness audit of graph.json against AGOL.

    python audit.py

Checks:
  - every relatedItems pair (both directions) has an edge, directly or
    through a group layer
  - every dataset id/url inside a web map config has an edge, directly or
    through a group layer
  - prints the edge summary around maps and group layers
Exit code 1 if a real connection is missing.
"""
import json
import sys
from collections import Counter

from utils import DATASET_TYPES, HERE, connect, item_data, load_json, related_items


def main():
    base, s, tok, _ = connect()
    items = load_json(HERE / "items.json")
    g = load_json(HERE / "graph.json")
    by = {i["id"]: i for i in items}
    adj = {}
    for e in g["edges"]:
        adj.setdefault(e["source"], set()).add(e["target"])
        adj.setdefault(e["target"], set()).add(e["source"])

    def via_group(a, d):
        return [x for x in adj.get(a, set())
                if by[x]["type"] == "Group Layer" and d in adj.get(x, set())]

    # 1. relatedItems
    seen_pairs, via, missing_rel = set(), 0, []
    for i in items:
        for direction in ("forward", "reverse"):
            for rel in related_items(base, s, tok, i["id"], direction):
                rid = rel["id"]
                if rid not in by or rid in adj.get(i["id"], set()):
                    continue
                pair = tuple(sorted((i["id"], rid)))
                if pair in seen_pairs:
                    continue
                seen_pairs.add(pair)
                if via_group(i["id"], rid):
                    via += 1
                else:
                    missing_rel.append((i, rel))
    print("relatedItems pairs without a direct edge:", len(seen_pairs),
          "| reachable via group layer:", via, "| missing:", len(missing_rel))
    for i, rel in missing_rel[:20]:
        print("  MISS", i["type"], i["title"][:40], "<->", rel["type"], rel["title"][:40])

    # 2. dataset ids/urls inside map configs
    real_missing, url_only = [], 0
    for m in [i for i in items if i["type"] == "Web Map"]:
        text = json.dumps(item_data(base, s, tok, m["id"]))
        for d in items:
            if d["type"] not in DATASET_TYPES:
                continue
            if not ((d.get("url") and d["url"] in text) or d["id"] in text):
                continue
            if d["id"] in adj.get(m["id"], set()) or via_group(m["id"], d["id"]):
                continue
            if d["id"] in text:
                real_missing.append((m, d))
            else:
                url_only += 1
    print("map config refs without edge or group-layer path:", len(real_missing),
          "| url-only (shared service url):", url_only)
    for m, d in real_missing[:20]:
        print("  MISS", m["title"][:35], "->", d["type"], d["title"][:45])

    # 3. edge summary around maps and group layers
    c = Counter()
    for e in g["edges"]:
        a, b = by[e["source"]]["type"], by[e["target"]]["type"]
        if "Group Layer" in (a, b) or a == "Web Map" or b == "Web Map":
            c[tuple(sorted((a, b)))] += 1
    print("edge summary around maps and group layers:")
    for k, v in sorted(c.items(), key=lambda kv: -kv[1]):
        print(f"  {v:4d}  {k[0]} <-> {k[1]}")

    if missing_rel or real_missing:
        sys.exit(1)


if __name__ == "__main__":
    main()
