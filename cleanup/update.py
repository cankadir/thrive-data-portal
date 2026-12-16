"""Entry point for the Thrive AGOL content network.

    python update.py

Pulls every item owned by the account into items.json, rebuilds graph.json
(item relationships + container config references, web maps walked layer by
layer through group layers) and rewrites content_network.html.
"""
import json
import runpy
from collections import Counter

from utils import (
    CONTAINER_TYPES, DATASET_TYPES, GROUP_LAYER_TYPE, HERE, category,
    connect, item_data, related_items, save_json, search_all,
)


def resolve_layer(layer, by_id, items):
    """Item id for a map layer, by itemId or by url."""
    iid = layer.get("itemId")
    if iid and iid in by_id:
        return iid if by_id[iid]["type"] in DATASET_TYPES else None
    url = layer.get("url") or ""
    if not url:
        return None
    for d in items:
        if d["type"] in DATASET_TYPES and d.get("url") and d["url"] in url:
            return d["id"]
    return None


def webmap_connections(data, by_id, items):
    """Group layer item id -> dataset ids inside it, plus the map's direct datasets."""
    group_children, direct = {}, set()

    def walk(layers, group_gid):
        for l in layers or []:
            if (l.get("layerType") or "") == "GroupLayer":
                gid = l.get("itemId")
                if gid and gid in by_id and by_id[gid]["type"] == GROUP_LAYER_TYPE:
                    group_children.setdefault(gid, set())
                    walk(l.get("layers"), gid)
                else:
                    walk(l.get("layers"), group_gid)
                continue
            did = resolve_layer(l, by_id, items)
            if did:
                if group_gid:
                    group_children.setdefault(group_gid, set()).add(did)
                else:
                    direct.add(did)

    walk(data.get("operationalLayers"), None)
    walk(data.get("tables"), None)
    return group_children, direct


def build_graph(items, base, s, tok):
    by_id = {i["id"]: i for i in items}

    # 1. Item relationships
    edges = {}
    for i in items:
        for direction in ("forward", "reverse"):
            for rel in related_items(base, s, tok, i["id"], direction):
                rid = rel["id"]
                if rid not in by_id:
                    continue
                edges.setdefault(tuple(sorted((i["id"], rid))), set()).add("rel")

    # 2. Container references.
    # Web maps are walked layer by layer: a GroupLayer pointing at a Group
    # Layer item connects the map to that item, and the datasets inside it
    # belong to the group layer (its own config lists its layers, and the map's
    # copy can hold a layer the item is missing). Layers outside an item group
    # layer connect straight to the map. Other containers keep the plain string
    # match on the config JSON.
    for i in items:
        if i["type"] not in CONTAINER_TYPES:
            continue
        data = item_data(base, s, tok, i["id"])
        if i["type"] == "Web Map":
            group_children, direct = webmap_connections(data, by_id, items)
            for gid, children in group_children.items():
                edges.setdefault(tuple(sorted((i["id"], gid))), set()).add("ref")
                for did in children:
                    edges.setdefault(tuple(sorted((gid, did))), set()).add("ref")
            for did in direct:
                edges.setdefault(tuple(sorted((i["id"], did))), set()).add("ref")
            for children in group_children.values():
                for did in children:
                    edges.pop(tuple(sorted((i["id"], did))), None)
            continue
        text = json.dumps(data)
        for d in items:
            if d["id"] == i["id"] or d["type"] not in DATASET_TYPES:
                continue
            if (d.get("url") and d["url"] in text) or d["id"] in text:
                edges.setdefault(tuple(sorted((i["id"], d["id"]))), set()).add("ref")

    nodes = [{
        "id": i["id"],
        "title": i["title"],
        "type": i["type"],
        "size_mb": round((i.get("size") or 0) / (1024 * 1024), 2),
        "url": i.get("url") or "",
        "category": category(i),
    } for i in items]
    edge_list = [
        {"source": a, "target": b, "kind": "+".join(sorted(k))}
        for (a, b), k in edges.items()
    ]
    return nodes, edge_list


def main():
    base, s, tok, username = connect()

    items = search_all(base, s, tok, f"owner:{username}")
    save_json(HERE / "items.json", items)
    print("items:", len(items))
    print("types:", Counter(i["type"] for i in items).most_common())

    nodes, edge_list = build_graph(items, base, s, tok)
    print("node categories:", Counter(n["category"] for n in nodes))
    print("edges:", len(edge_list), Counter(e["kind"] for e in edge_list))
    save_json(HERE / "graph.json", {"nodes": nodes, "edges": edge_list})
    print("wrote", HERE / "graph.json")

    runpy.run_path(str(HERE / "generate_html.py"), run_name="__main__")


if __name__ == "__main__":
    main()
