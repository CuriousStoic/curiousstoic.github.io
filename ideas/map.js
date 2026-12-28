// The picture map, copied from Daily Morning Notes (docs/app.js, "pictureMap"). window.CuriousMap(node, {country, name, place, lat, lon}).
(function () {
const state = {};
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
// A small flat map of the world after the picture story, with the country of the picture coloured (no pin: it hid the country).
// Under it, a close-up of the country with a dot on the spot (her ask, 2026-10-25: Bulgaria is too small to find Sitovo).
// The outlines come from docs/data/world.json, made by tools/make-world-map.ps1; worldXY uses the same Equal Earth numbers.
function worldXY(lon, lat) {
  const r = Math.PI / 180, M = Math.sqrt(3) / 2, t = Math.asin(M * Math.sin(lat * r)), t2 = t * t, t6 = t2 * t2 * t2;
  const x = 2 * Math.sqrt(3) * lon * r * Math.cos(t) / (3 * (1.340264 + 3 * -0.081106 * t2 + t6 * (7 * 0.000893 + 9 * 0.003796 * t2)));
  const y = t * (1.340264 + -0.081106 * t2 + t6 * (0.000893 + 0.003796 * t2));
  return [x * 180 + 2.7066 * 180, 1.3173 * 180 - y * 180];
}
function worldSvg(world, country, label) {
  const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${world.w} ${world.h}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  for (const [id, d] of Object.entries(world.countries)) {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    p.dataset.id = id;
    if (id === country) p.setAttribute("class", "here");
    svg.appendChild(p);
  }
  // Antarctica is kept apart (world.more) and drawn only when the picture is there, so the map stays short on other days.
  if (world.more && world.more[country]) {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", world.more[country]);
    p.setAttribute("class", "here");
    svg.appendChild(p);
  }
  const here = svg.querySelector(".here");
  if (here) svg.appendChild(here);                        // drawn last, so its outline sits on top of its neighbours
  return svg;
}
function setView(svg, x, y, w, h) { svg.setAttribute("viewBox", [x, y, w, h].map((n) => n.toFixed(1)).join(" ")); }
// Folded at first (her ask, 2026-10-25: it took up a lot of space); drawn the first time it is opened.
function pictureMap(node, where) {
  if (!where || !where.country) return;
  const d = el("details", "picWhere");
  d.appendChild(el("summary", null, "Show map: " + [where.place, where.name].filter((v, i, a) => v && a.indexOf(v) === i).join(", ")));
  d.addEventListener("toggle", () => { if (d.open && !d.querySelector(".picMap")) drawMap(d, where); });
  node.appendChild(d);
}
async function drawMap(d, where) {
  const box = el("div", "picMap");
  d.appendChild(box);
  try {
    state.world = state.world || fetch("/notes/data/world.json").then((r) => r.json());
    const world = await state.world;
    const svg = worldSvg(world, where.country, "Where the picture was taken, on a map of the world");
    const frame = el("div", "frame");
    frame.appendChild(svg);
    box.appendChild(frame);
    const b = svg.getBBox(), pad = 4;                     // trim the empty sea around the land
    setView(svg, b.x - pad, b.y - pad, b.width + 2 * pad, b.height + 2 * pad);
    if (typeof where.lat === "number" && typeof where.lon === "number") {
      state.world50 = state.world50 || fetch("/notes/data/world-50.json").then((r) => r.json());   // finer coasts, only for the close-up
      let states = null;                                  // a US place shows its state (her ask, 2026-11-01: the whole US hid New Mexico)
      if (where.country === "USA") {
        state.usStates = state.usStates || fetch("/notes/data/us-states.json").then((r) => r.json());
        states = await state.usStates.catch(() => null);
      }
      state.mapNames = state.mapNames || fetch("/notes/data/names.json").then((r) => r.json()).catch(() => ({}));   // the neighbours' names
      const w50 = await state.world50, names = await state.mapNames;
      if (where.country === "ATA" && w50.polar) polarUp(box, w50.polar, where);
      else closeUp(box, w50, where, states, names);
    }
  } catch { box.replaceWith(el("p", "muted", "The map could not load just now.")); }
}
// Antarctica's close-up (her ask, December 1, 2026: the penguins of Queen Maud Land came with an empty map). On the
// flat world map it is a stretched strip, so here it is seen from above the South Pole, 0 degrees east at the top,
// with the dot and the place's name. The outline is world-50.json's "polar", made by tools/make-antarctica.py.
function polarUp(box, polar, where) {
  const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${polar.w} ${polar.h}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `A map of Antarctica seen from above the South Pole, with a dot on ${where.place || "the spot"}`);
  svg.classList.add("zoom");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", polar.d);
  p.setAttribute("class", "here");
  svg.appendChild(p);
  const frame = el("div", "frame");
  frame.appendChild(svg);
  box.appendChild(frame);
  const r = (90 + where.lat) * polar.k, a = where.lon * Math.PI / 180;
  const dot = el("span", "dot");
  dot.style.left = ((polar.cx + r * Math.sin(a)) / polar.w * 100).toFixed(2) + "%";
  dot.style.top = ((polar.cy - r * Math.cos(a)) / polar.h * 100).toFixed(2) + "%";
  frame.appendChild(dot);
  if (where.place) {
    const tag = el("span", "spot", where.place);
    tag.style.left = dot.style.left;
    tag.style.top = dot.style.top;
    frame.appendChild(tag);
    if (tag.getBoundingClientRect().right > frame.getBoundingClientRect().right - 4) tag.classList.add("onLeft");
  }
}
// The close-up: the biggest piece of the country (mainland, not far islands), its neighbours in grey,
// a dot and the place's name.
function closeUp(box, world, where, states, names) {
  const svg = worldSvg(world, where.country, `A closer map of ${where.name || "the country"}, with a dot on ${where.place || "the spot"}`);
  svg.classList.add("zoom");
  const frame = el("div", "frame");
  frame.appendChild(svg);
  box.appendChild(frame);
  const ns = "http://www.w3.org/2000/svg", here = svg.querySelector(".here");
  const [px, py] = worldXY(where.lon, where.lat);
  const pieces = (d) => {                                 // the box around each separate piece of an outline
    const out = [];
    for (const part of d.split("M").filter(Boolean)) {
      const t = document.createElementNS(ns, "path");
      t.setAttribute("d", "M" + part);
      svg.appendChild(t);
      out.push(t.getBBox());
      t.remove();
    }
    return out;
  };
  // Frame the country's biggest piece. A spot far off it (Alaska's rivers, Svalbard, the Canary Islands) gets the
  // piece it is on instead, or the nearest one, with at least a small area of sea around it.
  const far = (r, k) => { const g = Math.max(r.width, r.height) * k; return px < r.x - g || px > r.x + r.width + g || py < r.y - g || py > r.y + r.height + g; };
  const gap = (r) => Math.hypot(Math.max(r.x - px, 0, px - r.x - r.width), Math.max(r.y - py, 0, py - r.y - r.height));
  const biggest = (parts) => parts.reduce((best, r) => (!best || r.width * r.height > best.width * best.height ? r : best), null);
  const pick = (parts) => { const r = biggest(parts); return r && far(r, 0.5) ? parts.reduce((best, r) => (!best || gap(r) < gap(best) || (gap(r) === gap(best) && r.width * r.height > best.width * best.height) ? r : best), null) : r; };
  const parts = pieces(here ? here.getAttribute("d") : "");
  let b = pick(parts);
  // US: state lines over the country, and only the place's state in blue (map.name is "New Mexico, United States").
  // A state in the lower 48 shows the lower 48; Alaska and Hawaii are framed on their own.
  const stateName = states && (where.state || String(where.name || "").split(",")[0].trim());
  const stateD = here && stateName && states.countries[stateName];
  let sb = null;
  if (stateD) {
    sb = pick(pieces(stateD));
    const cb = biggest(parts);
    const inside = cb && sb && sb.x >= cb.x - 1 && sb.y >= cb.y - 1 && sb.x + sb.width <= cb.x + cb.width + 1 && sb.y + sb.height <= cb.y + cb.height + 1;
    if (sb) b = inside ? cb : sb;
  }
  if (!b) b = { x: px - 10, y: py - 10, width: 20, height: 20 };
  const least = 14;                                       // a tiny island still shows some sea around it
  if (b.width < least || b.height < least) {
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2, w = Math.max(b.width, least), h = Math.max(b.height, least);
    b = { x: cx - w / 2, y: cy - h / 2, width: w, height: h };
  }
  let x0 = Math.min(b.x, px), y0 = Math.min(b.y, py), x1 = Math.max(b.x + b.width, px), y1 = Math.max(b.y + b.height, py);
  const m = Math.max(x1 - x0, y1 - y0) * 0.18 + 1;       // a little room around the country
  x0 -= m; y0 -= m; x1 += m; y1 += m;
  const want = 2;                                         // twice as wide as tall, so it sits well on a phone
  if ((x1 - x0) / (y1 - y0) < want) { const grow = ((y1 - y0) * want - (x1 - x0)) / 2; x0 -= grow; x1 += grow; }
  else { const grow = ((x1 - x0) / want - (y1 - y0)) / 2; y0 -= grow; y1 += grow; }
  setView(svg, x0, y0, x1 - x0, y1 - y0);
  if (stateD) {
    here.removeAttribute("class");
    delete here.dataset.id;                               // the states carry the names here, not the country under them
    let mine = null;
    for (const [name, d] of Object.entries(states.countries)) {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      p.dataset.state = name;
      if (name === stateName) mine = p;
      svg.appendChild(p);
    }
    mine.setAttribute("class", "here");
    svg.appendChild(mine);                                // drawn last, so its outline sits on top
  }
  const pct = (v, a, z) => ((v - a) / (z - a) * 100).toFixed(2) + "%";
  const dot = el("span", "dot");
  dot.style.left = pct(px, x0, x1);
  dot.style.top = pct(py, y0, y1);
  frame.appendChild(dot);
  if (where.place) {
    const tag = el("span", "spot", where.place);
    // A small state keeps its blue in view: the name sits just past the state's right edge (Santa Fe hid New Mexico).
    const edge = sb ? sb.x + sb.width : px;
    tag.style.left = edge > px && edge - px < (x1 - x0) * 0.12 ? pct(edge, x0, x1) : dot.style.left;
    tag.style.top = dot.style.top;
    frame.appendChild(tag);
    if (tag.getBoundingClientRect().right > frame.getBoundingClientRect().right - 4) tag.classList.add("onLeft");   // a long name goes on the other side
  }
  try { nameNeighbours(svg, frame, (p) => p.dataset.state || (names || {})[p.dataset.id], [x0, y0, x1, y1], px, py); } catch {}
}
// The grey neighbours get their names (her ask, December 6, 2026: "it will give some context"): each country in view
// (each state, on a US map) is named in the middle of the part of it that shows. The nearest to the dot go first; a name
// that would run off the map, or sit on the dot, the place's name or another name, is left out, so a phone stays calm.
function nameNeighbours(svg, frame, nameOf, view, px, py) {
  const [x0, y0, x1, y1] = view, cols = 96, rows = 48, sx = (x1 - x0) / cols, sy = (y1 - y0) / rows;
  const pt = svg.createSVGPoint(), found = [];
  for (const p of svg.querySelectorAll("path:not(.here)")) {
    const text = nameOf(p);
    if (!text) continue;
    const b = p.getBBox();
    if (b.x > x1 || b.y > y1 || b.x + b.width < x0 || b.y + b.height < y0) continue;
    const inside = [];
    let ax = 0, ay = 0;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = x0 + (i + 0.5) * sx, y = y0 + (j + 0.5) * sy;
      if (x < b.x || x > b.x + b.width || y < b.y || y > b.y + b.height) continue;
      pt.x = x; pt.y = y;
      if (p.isPointInFill(pt)) { inside.push([x, y]); ax += x; ay += y; }
    }
    if (inside.length < 8) continue;                       // only a sliver of it shows
    ax /= inside.length; ay /= inside.length;
    const at = inside.reduce((best, q) => (Math.hypot(q[0] - ax, q[1] - ay) < Math.hypot(best[0] - ax, best[1] - ay) ? q : best));
    found.push({ text, x: at[0], y: at[1], near: Math.hypot(at[0] - px, at[1] - py) });
  }
  found.sort((a, b) => a.near - b.near);
  const edge = frame.getBoundingClientRect();
  const taken = [...frame.querySelectorAll(".dot, .spot")].map((n) => n.getBoundingClientRect());
  const hits = (a, b) => a.left < b.right + 4 && a.right > b.left - 4 && a.top < b.bottom + 2 && a.bottom > b.top - 2;
  for (const f of found) {
    const tag = el("span", "near", f.text);
    tag.style.left = ((f.x - x0) / (x1 - x0) * 100).toFixed(2) + "%";
    tag.style.top = ((f.y - y0) / (y1 - y0) * 100).toFixed(2) + "%";
    frame.appendChild(tag);
    const r = tag.getBoundingClientRect();
    if (r.left < edge.left + 2 || r.right > edge.right - 2 || r.top < edge.top + 2 || r.bottom > edge.bottom - 2 || taken.some((t) => hits(r, t))) tag.remove();
    else taken.push(r);
  }
}
window.CuriousMap = pictureMap;
})();
