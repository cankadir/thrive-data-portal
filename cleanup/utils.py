"""Shared helpers for the Thrive AGOL content network: credentials, AGOL REST
calls, paths and item type sets."""
import json
from pathlib import Path

import requests

HERE = Path(__file__).parent
ENV_FILE = Path("/home/cank/projects/thrive-data-portal/PY/.env")
FORMS_JS = Path("/home/cank/projects/thrive-data-portal/hub-app/src/lib/forms.js")
ORG_ID = "xpR2E2r2KmCE5hF3"
HOSTED_HOSTS = ("services3.arcgis.com", "tiledimageservices3.arcgis.com",
                "iservices3.arcgis.com")
GROUP_LAYER_TYPE = "Group Layer"

DATASET_TYPES = {
    "Feature Service", "Image Service", "GeoJson", "CSV", "CSV Collection",
    "Shapefile", "File Geodatabase", "Microsoft Excel", "Feature Collection",
    "Vector Tile Service",
}
CONTAINER_TYPES = {
    "Web Map", "Web Scene", "Web Experience", "Dashboard",
    "Operation View", "Web Experience Template", "Group Layer",
}
REL_TYPES = ",".join([
    "Service2Data", "Service2Service", "Service2Survey", "Service2Style",
    "Style2Style", "Survey2Service", "Survey2Data", "Data2Survey",
    "Data2Map", "Data2App", "Data2Scene", "Map2App", "Map2Service",
    "Map2FeatureCollection", "Map2AppConfig", "Scene2App",
    "App2DependentApp", "Widget2App", "Item2Attachment", "Item2Report",
    "Theme2Story", "TrackView2Map",
])


def read_env():
    env = {}
    for line in ENV_FILE.read_text().splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip()
    return env


def connect():
    """Return (base_url, session, token, username)."""
    env = read_env()
    base = env["HUBLINK"].rstrip("/")
    s = requests.Session()
    r = s.post(base + "/sharing/rest/generateToken", data={
        "username": env["ESRI_USERNAME"], "password": env["ESRI_PASSWORD"],
        "referer": base, "f": "json"}).json()
    tok = r.get("token")
    if not tok:
        raise SystemExit(f"no token: {r}")
    return base, s, tok, env["ESRI_USERNAME"]


def search_all(base, s, tok, q):
    out, start = [], 1
    while True:
        r = s.get(base + "/sharing/rest/search", params={
            "q": q, "f": "json", "token": tok, "num": 100, "start": start}).json()
        res = r.get("results", [])
        out += res
        if len(out) >= r.get("total", 0) or not res:
            break
        start += 100
    return out


def related_items(base, s, tok, item_id, direction):
    r = s.get(base + f"/sharing/rest/content/items/{item_id}/relatedItems",
              params={"f": "json", "token": tok, "relationshipTypes": REL_TYPES,
                      "direction": direction, "num": 100}).json()
    return r.get("relatedItems", [])


def item_data(base, s, tok, item_id):
    r = s.get(base + f"/sharing/rest/content/items/{item_id}/data",
              params={"f": "json", "token": tok})
    try:
        return r.json()
    except ValueError:
        return {}


def save_json(path, obj):
    Path(path).write_text(json.dumps(obj))


def load_json(path):
    return json.loads(Path(path).read_text())


def is_org_url(url):
    return bool(url) and f"/{ORG_ID}/" in url and any(h in url for h in HOSTED_HOSTS)


def category(item):
    """hosted / remote for datasets; container for everything else."""
    t = item["type"]
    url = item.get("url") or ""
    if t in DATASET_TYPES:
        if t == "Vector Tile Service":
            return "remote" if url else "hosted"
        if url:
            return "hosted" if is_org_url(url) else "remote"
        return "hosted"
    return "container"
