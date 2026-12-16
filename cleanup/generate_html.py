"""Write content_network.html: d3 force layout of graph.json with labels, a
detail panel (ID goes in the panel, not on the map), dataset/map label toggles
and a downstream highlight on click."""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
g = json.loads((HERE / "graph.json").read_text())

APP_TYPES = ("Web Experience", "Web Experience Template", "Dashboard")
LEVEL = {
    "Web Experience": 3, "Web Experience Template": 3, "Dashboard": 3,
    "Form": 2.8,
    "Web Map": 2.5, "Web Scene": 2.5,
    "Group Layer": 2,
    "Feature Service": 1, "Image Service": 1, "Vector Tile Service": 1,
    "GeoJson": 0, "Shapefile": 0, "File Geodatabase": 0, "Microsoft Excel": 0,
    "CSV": 0, "CSV Collection": 0, "Feature Collection": 0,
}

nodes = []
for n in g["nodes"]:
    cat = "form" if n["type"] == "Form" else n["category"]
    if cat in ("hosted", "remote"):
        kind = "dataset"
    elif n["type"] == "Web Map":
        kind = "webmap"
    elif n["type"] in APP_TYPES:
        kind = "experience"
    elif n["type"] == "Form":
        kind = "form"
    else:
        kind = "grouplayer"
    nodes.append({
        "id": n["id"], "title": n["title"], "type": n["type"], "cat": cat,
        "kind": kind, "size": n["size_mb"], "url": n["url"],
        "zombie": False,
    })

by_id = {n["id"]: n for n in nodes}
links = [{"source": e["source"], "target": e["target"], "k": e["kind"]} for e in g["edges"]]

# Directed "uses" edges: [consumer, dependency]. Higher level uses lower level;
# equal levels go both ways (a few service-service and style-style pairs).
directed = []
for l in links:
    a, b = by_id[l["source"]], by_id[l["target"]]
    la, lb = LEVEL.get(a["type"], 0), LEVEL.get(b["type"], 0)
    if la > lb:
        directed.append([a["id"], b["id"]])
    elif lb > la:
        directed.append([b["id"], a["id"]])
    else:
        directed.append([a["id"], b["id"]])
        directed.append([b["id"], a["id"]])

# Hub app forms registry: forms.js lists the forms that feed data into the
# website. One Forms hub node connects to those form items; the other Form
# items in AGOL are zombies (left over, not in the registry).
FORMS_JS = Path("/home/cank/projects/thrive-data-portal/hub-app/src/lib/forms.js")
forms_js = FORMS_JS.read_text()
registry_ids = set(re.findall(r"survey123\.arcgis\.com/share/([0-9a-f]{32})", forms_js))

HUB_ID = "hub-forms"
hub_links = []
for n in nodes:
    if n["kind"] != "form":
        continue
    n["zombie"] = n["id"] not in registry_ids
    if not n["zombie"]:
        hub_links.append({"source": HUB_ID, "target": n["id"], "k": "hub"})
        directed.append([HUB_ID, n["id"]])

nodes.append({
    "id": HUB_ID, "title": "Forms", "type": "Hub app forms", "cat": "hub",
    "kind": "hub", "size": 0.0, "url": "", "zombie": False,
})
links += hub_links

deg = {}
for l in links:
    deg[l["source"]] = deg.get(l["source"], 0) + 1
    deg[l["target"]] = deg.get(l["target"], 0) + 1
for n in nodes:
    n["deg"] = deg.get(n["id"], 0)

data = json.dumps({"nodes": nodes, "links": links, "dir": directed},
                  ensure_ascii=False).replace("</", "<\\/")

html = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Thrive AGOL content network</title>
<style>
  html, body { margin: 0; height: 100%; background: #DBD5D0;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #26221e; }
  #wrap { position: relative; width: 100vw; height: 100vh; overflow: hidden; }
  svg { width: 100%; height: 100%; display: block; cursor: grab; }
  svg:active { cursor: grabbing; }
  .link { stroke: #625d56; stroke-opacity: .3; stroke-width: 1px; }
  .lbl { font-size: 9px; fill: #2e2a25; pointer-events: none;
    paint-order: stroke; stroke: #DBD5D0; stroke-width: 2.6px; stroke-linejoin: round; }
  svg.hide-data-labels .datalbl { display: none; }
  svg.hide-map-labels .maplbl { display: none; }
  .dim { opacity: .14; }
  .node, .lbl, .link { transition: opacity .12s; }
  #panel { position: absolute; top: 16px; right: 16px; width: 310px;
    background: rgba(255,255,255,.95); border-radius: 8px; padding: 12px 14px;
    box-shadow: 0 2px 12px rgba(0,0,0,.16); font-size: 12.5px; line-height: 1.5; }
  #panel h2 { margin: 0 0 6px; font-size: 15px; line-height: 1.25; }
  #panel .k { color: #6b645c; font-size: 10px; letter-spacing: .05em;
    text-transform: uppercase; margin-top: 7px; }
  #panel .v { word-break: break-word; }
  #panel code { font-size: 11px; background: #f1eeea; padding: 1px 4px; border-radius: 3px; }
  #buttons { position: absolute; left: 16px; top: 42px; display: flex; gap: 8px; }
  #buttons button { padding: 5px 12px; border: 1px solid #b5aea6; border-radius: 6px;
    background: rgba(255,255,255,.9); font: inherit; font-size: 12px; color: #26221e;
    cursor: pointer; }
  #buttons button:hover { background: #fff; }
  #buttons label { font-size: 12px; color: #5a544c; display: flex; align-items: center; gap: 6px; }
  #buttons select { padding: 4px 6px; border: 1px solid #b5aea6; border-radius: 6px;
    background: rgba(255,255,255,.9); font: inherit; font-size: 12px; color: #26221e; cursor: pointer; }
  #buttons input { padding: 4px 8px; border: 1px solid #b5aea6; border-radius: 6px;
    background: rgba(255,255,255,.9); font: inherit; font-size: 12px; color: #26221e; width: 190px; }
  #searchCount { position: absolute; left: 16px; top: 70px; font-size: 11.5px; color: #5a544c; }
  #hint { position: absolute; left: 16px; top: 16px; font-size: 11.5px; color: #5a544c; }
</style>
</head>
<body>
<div id="wrap">
  <svg id="svg"></svg>
  <div id="hint">drag to pan, scroll to zoom, hover a node for details, click to see what is downstream</div>
  <div id="buttons">
    <button id="toggleDataLabels" type="button">Dataset labels: on</button>
    <button id="toggleMapLabels" type="button">Map labels: on</button>
    <label>Layout
      <select id="layout">
        <option value="force">Force</option>
        <option value="layers">Layers</option>
        <option value="dagre">Hierarchy</option>
      </select>
    </label>
    <input id="search" type="search" placeholder="search data and map names" />
  </div>
  <div id="searchCount"></div>
  <div id="panel"><h2>Thrive AGOL content network</h2>
    <div class="v">Hover a node for details; click to highlight what is downstream of it, down the hierarchy: the layers, services and data it is built from.
    blue = dataset (red ring = remote, pointing at a URL outside the org),
    green = web map, orange = experience or dashboard, purple = form (hollow dashed = zombie form), dark purple = Forms hub, grey ring = group layer. Node size = number of links.</div></div>
</div>
<script src="https://cdn.jsdelivr.net/npm/d3@7"></script>
<script src="https://cdn.jsdelivr.net/npm/graphlib@2.1.8/dist/graphlib.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/dagre@0.8.5/dist/dagre.min.js"></script>
<script>
const DATA = __DATA__;
const FILL = { dataset: '#2f7fa8', webmap: '#3b9a63', experience: '#e08a1e',
  form: '#8e6bb5', grouplayer: '#8a8782', hub: '#5b3f8c' };
const CATLABEL = { hosted: 'hosted: data stored in the Thrive org',
  remote: 'remote: red ring, the data points at a URL outside the org',
  form: 'Survey123 form', container: 'map, app or group layer',
  hub: 'the hub app forms registry (forms.js): these forms feed data into the website' };

const nodes = DATA.nodes.map(d => Object.assign({}, d));
const links = DATA.links.map(d => Object.assign({}, d));
const byId = new Map(nodes.map(d => [d.id, d]));
const usesMap = new Map();
DATA.dir.forEach(([u, v]) => {
  if (!usesMap.has(u)) usesMap.set(u, new Set());
  usesMap.get(u).add(v);
});
function downstream(id) {
  const seen = new Set([id]);
  const q = [id];
  while (q.length) {
    const x = q.pop();
    for (const y of (usesMap.get(x) || [])) {
      if (!seen.has(y)) { seen.add(y); q.push(y); }
    }
  }
  return seen;
}

const radius = d => d.kind === 'hub' ? 16
  : d.kind === 'dataset'
  ? 3 + Math.min(d.deg, 18) * 0.55
  : 4 + Math.min(d.deg, 30) * 0.55;
const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;

const svg = d3.select('#svg');
const width = window.innerWidth, height = window.innerHeight;
// the Forms hub is almost a separate entity: pin it to the right side, links still pull its forms
const HUB = nodes.find(d => d.id === 'hub-forms');
if (HUB) { HUB.fx = width - 110; HUB.fy = height * 0.55; }
const root = svg.append('g');
const linkSel = root.append('g').selectAll('line').data(links).join('line')
  .attr('class', 'link');
const nodeSel = root.append('g').selectAll('g').data(nodes).join('g')
  .attr('class', 'node');
nodeSel.append('circle')
  .attr('r', radius)
  .attr('fill', d => (d.kind === 'grouplayer' || d.zombie) ? '#DBD5D0' : FILL[d.kind])
  .attr('stroke', d => d.cat === 'remote' ? '#c0392b'
    : d.kind === 'grouplayer' ? '#8a8782'
    : d.zombie ? '#8e6bb5' : '#f2efec')
  .attr('stroke-width', d => d.cat === 'remote' ? 2.2
    : (d.kind === 'grouplayer' || d.zombie) ? 1.8 : 1.2)
  .attr('stroke-dasharray', d => d.zombie ? '3 2' : null);
const labelSel = root.append('g').selectAll('text').data(nodes).join('text')
  .attr('class', d => d.kind === 'dataset' ? 'lbl datalbl' : 'lbl maplbl')
  .text(d => cut(d.title, 28));

document.getElementById('toggleDataLabels').onclick = function () {
  const off = svg.classed('hide-data-labels');
  svg.classed('hide-data-labels', !off);
  this.textContent = off ? 'Dataset labels: on' : 'Dataset labels: off';
};
document.getElementById('toggleMapLabels').onclick = function () {
  const off = svg.classed('hide-map-labels');
  svg.classed('hide-map-labels', !off);
  this.textContent = off ? 'Map labels: on' : 'Map labels: off';
};

function refresh() {
  linkSel.attr('x1', d => d.source.x).attr('y1', d => d.source.y)
         .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
  nodeSel.attr('transform', d => `translate(${d.x},${d.y})`);
  labelSel.attr('x', d => d.x + radius(d) + 3).attr('y', d => d.y - radius(d) - 2);
}
const sim = d3.forceSimulation(nodes).on('tick', refresh);

const RANK = { experience: 0, hub: 0, form: 1, webmap: 2, grouplayer: 3 };
function rankOf(d) {
  if (d.kind in RANK) return RANK[d.kind];
  if (d.kind === 'dataset') {
    return ['Feature Service', 'Image Service', 'Vector Tile Service'].includes(d.type) ? 4 : 5;
  }
  return 4;
}
function unpin(keepHub) {
  nodes.forEach(d => {
    if (keepHub && d.id === 'hub-forms') return;
    d.fx = null; d.fy = null;
  });
}
function layoutForce() {
  unpin(true);
  if (HUB) { HUB.fx = width - 110; HUB.fy = height * 0.55; }
  sim.force('link', d3.forceLink(links).id(d => d.id).distance(42).strength(0.18))
     .force('charge', d3.forceManyBody().strength(-55))
     .force('collide', d3.forceCollide().radius(d => radius(d) + 6))
     .force('x', d3.forceX(width / 2).strength(0.025))
     .force('y', d3.forceY(height / 2).strength(0.025));
  sim.alpha(1).restart();
}
function layoutLayers() {
  unpin(true);
  if (HUB) { HUB.fx = width - 110; HUB.fy = null; }
  const top = 100, band = (height - 170) / 5;
  sim.force('link', d3.forceLink(links).id(d => d.id).distance(24).strength(0.04))
     .force('charge', d3.forceManyBody().strength(-34))
     .force('collide', d3.forceCollide().radius(d => radius(d) + 10))
     .force('x', d3.forceX(width / 2).strength(0.035))
     .force('y', d3.forceY(d => top + band * rankOf(d)).strength(0.9));
  sim.alpha(1).restart();
}
function layoutDagre() {
  if (typeof dagre === 'undefined') { layoutForce(); return; }
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: 'TB', nodesep: 20, ranksep: 90 });
  g.setDefaultEdgeLabel(() => ({}));
  nodes.forEach(d => g.setNode(d.id, { width: radius(d) * 2 + 8, height: 16 }));
  DATA.dir.forEach(([u, v]) => g.setEdge(u, v));
  dagre.layout(g);
  sim.stop();
  const xs = [], ys = [];
  nodes.forEach(d => {
    const p = g.node(d.id);
    d.x = p ? p.x : 0; d.y = p ? p.y : 0;
    xs.push(d.x); ys.push(d.y);
  });
  const w = Math.max(...xs) - Math.min(...xs) || 1;
  const h = Math.max(...ys) - Math.min(...ys) || 1;
  // fit the height only: the graph is much wider than the window, so fitting
  // both squeezes the rows into a band. The layout stays at its true spacing;
  // pan or zoom out to see the rest.
  const k = Math.min(1, (height - 140) / h);
  const minx = Math.min(...xs), miny = Math.min(...ys);
  const ox = width / 2 - (w * k) / 2 - minx * k;
  nodes.forEach(d => {
    d.x = ox + d.x * k;
    d.y = 70 + (d.y - miny) * k;
    d.fx = d.x; d.fy = d.y;
  });
  refresh();
}
let currentLayout = 'force';
function setLayout(mode) {
  currentLayout = mode;
  if (mode === 'layers') layoutLayers();
  else if (mode === 'dagre') layoutDagre();
  else layoutForce();
}
document.getElementById('layout').onchange = function () { setLayout(this.value); };
layoutForce();

svg.call(d3.zoom().scaleExtent([0.15, 8])
  .filter(ev => ev.type === 'wheel' || !ev.target.closest('.node'))
  .on('zoom', ev => root.attr('transform', ev.transform)));

nodeSel.call(d3.drag().clickDistance(10)
  .on('start', (ev, d) => {
    if (!ev.active && currentLayout !== 'dagre') sim.alphaTarget(0.2).restart();
    d.fx = d.x; d.fy = d.y;
  })
  .on('drag', (ev, d) => { d.fx = ev.x; d.fy = ev.y; d.x = ev.x; d.y = ev.y; refresh(); })
  .on('end', (ev, d) => {
    if (!ev.active) sim.alphaTarget(0);
    if (d.id === 'hub-forms') { d.fx = ev.x; d.fy = ev.y; } else { d.fx = null; d.fy = null; }
  }));

const panel = document.getElementById('panel');
const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const DEFAULT_PANEL = `<h2>Thrive AGOL content network</h2>
  <div class="v">Hover a node for details; click to highlight what is downstream of it, down the hierarchy.</div>`;

function show(d, ds) {
  let html = `<h2>${esc(d.title)}</h2>
    <div class="v">${esc(CATLABEL[d.cat])}</div>
    <div class="k">ID</div><div class="v"><code>${esc(d.id)}</code></div>
    <div class="k">Type</div><div class="v">${esc(d.type)}</div>
    <div class="k">Size</div><div class="v">${d.size} MB</div>
    <div class="k">Links</div><div class="v">${d.deg}</div>`;
  if (d.url) html += `<div class="k">URL</div><div class="v"><code>${esc(d.url)}</code></div>`;
  if (d.zombie) html += `<div class="k">Status</div><div class="v">zombie: not in the hub app forms registry</div>`;
  if (ds) {
    const items = [...ds].filter(id => id !== d.id).map(id => byId.get(id));
    const shown = items.slice(0, 16).map(x => esc(x.title)).join(', ');
    html += `<div class="k">Downstream (${items.length})</div>
      <div class="v">${items.length ? shown + (items.length > 16 ? ', …' : '') : 'nothing uses it'}</div>`;
  }
  panel.innerHTML = html;
}

function paint(near) {
  nodeSel.classed('dim', n => !near.has(n.id));
  labelSel.classed('dim', n => !near.has(n.id));
  linkSel.classed('dim', l => !(near.has(l.source.id) && near.has(l.target.id)));
}
function clear() {
  if (searchEl && searchEl.value.trim()) { applySearch(); return; }
  nodeSel.classed('dim', false); labelSel.classed('dim', false); linkSel.classed('dim', false);
}
function applySearch() {
  const q = searchEl.value.trim().toLowerCase();
  if (!q) {
    searchCount.textContent = '';
    if (!selected) clear();
    return;
  }
  const hits = new Set(nodes.filter(n => n.kind !== 'hub' &&
    n.title.toLowerCase().includes(q)).map(n => n.id));
  nodeSel.classed('dim', n => !hits.has(n.id));
  labelSel.classed('dim', n => !hits.has(n.id));
  linkSel.classed('dim', true);
  searchCount.textContent = hits.size ? hits.size + (hits.size === 1 ? ' match' : ' matches') : 'no match';
}
const searchEl = document.getElementById('search');
const searchCount = document.getElementById('searchCount');
searchEl.oninput = applySearch;
function nearSet(d) {
  const near = new Set([d.id]);
  links.forEach(l => {
    if (l.source.id === d.id) near.add(l.target.id);
    if (l.target.id === d.id) near.add(l.source.id);
  });
  return near;
}

let selected = null;

nodeSel
  .on('mouseenter', (ev, d) => { if (!selected) { show(d); paint(nearSet(d)); } })
  .on('mouseleave', () => { if (!selected) clear(); })
  .on('click', (ev, d) => {
    ev.stopPropagation();
    if (selected && selected.id === d.id) { selected = null; clear(); panel.innerHTML = DEFAULT_PANEL; return; }
    selected = d;
    const ds = downstream(d.id);
    paint(ds);
    show(d, ds);
  });
svg.on('click', () => {
  selected = null;
  clear();
  panel.innerHTML = DEFAULT_PANEL;
});
</script>
</body>
</html>
""".replace("__DATA__", data)

out = HERE / "content_network.html"
out.write_text(html, encoding="utf-8")
print("wrote", out, f"({out.stat().st_size / 1024:.0f} KB)")
