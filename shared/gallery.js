// The gallery "The board I built" (Sangya's pick, December 19, 2026). ONE copy for 2 places:
//   curiousstoic.com/meet, and Meet Sangya > Overview in the Dyslexia app (C:\Users\sangyas\projects\dyslexia).
// Words and people: gallery.json. Pictures: board/. Look: gallery.css. A change here shows in both.
// This repo is public: never put the leaders' photos here. Their quotes are here at her ask (December 19, 2026).
// The switch turns every face into its story at once; a tap on one face opens just that story under its row.
(() => {
const BASE = "/shared/board/";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Icons: Lucide (ISC licence), drawn inline
const ICONS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  "arrow-down": '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  "book-open": '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  images: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>' };
const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
let faceStories = new URLSearchParams(location.search).has("faces"); // ?faces, for screenshots
const closeFace = () => { document.querySelectorAll(".facePanel").forEach((x) => x.remove()); document.querySelectorAll(".face.picked").forEach((x) => { x.classList.remove("picked"); x.querySelector(".faceBtn")?.setAttribute("aria-expanded", "false"); }); };
document.addEventListener("click", (e) => {
  const sw = e.target.closest("[data-faces]");
  if (sw) {
    // Keep the switch she tapped where it is on the screen while everything above it changes height.
    const top = sw.getBoundingClientRect().top;
    faceStories = sw.dataset.faces === "1";
    closeFace();
    document.querySelectorAll(".wall, .rings").forEach((g) => g.classList.toggle("stories", faceStories));
    document.querySelectorAll("[data-faces]").forEach((x) => { const on = (x.dataset.faces === "1") === faceStories; x.classList.toggle("active", on); x.setAttribute("aria-pressed", on); });
    window.scrollBy(0, sw.getBoundingClientRect().top - top);
    return;
  }
  if (e.target.closest(".faceClose")) { const f = document.querySelector(".face.picked"); closeFace(); f?.querySelector(".faceBtn").focus(); return; }
  const btn = e.target.closest(".faceBtn");
  if (!btn || btn.closest(".stories")) return;
  const f = btn.closest(".face"), was = f.classList.contains("picked");
  closeFace();
  if (was) return;
  const all = [...f.parentElement.querySelectorAll(".face")];
  // The photo walls on the PC are a mosaic, so the story opens under the whole wall; elsewhere, under the face's own row.
  const last = f.parentElement.classList.contains("wall") && !f.parentElement.classList.contains("w12") && matchMedia("(min-width: 701px)").matches ? all.at(-1) : all.filter((x) => Math.abs(x.offsetTop - f.offsetTop) < 4).pop();
  const p = document.createElement("div");
  p.className = "facePanel " + [...f.classList].find((c) => /^c\d$/.test(c));
  p.innerHTML = `<img src="${f.querySelector("img").src}" class="${f.querySelector("img").className}" alt=""><div><h4>${f.querySelector(".fName").innerHTML}</h4>${f.querySelector(".fStory").innerHTML}<button type="button" class="faceClose">${ic("x")}<span>Close the story</span></button></div>`;
  last.after(p);
  f.classList.add("picked"); btn.setAttribute("aria-expanded", "true");
  p.scrollIntoView({ block: "nearest" });
});
window.addEventListener("resize", () => { if (document.querySelector(".facePanel") && innerWidth !== closeFace.w) closeFace(); closeFace.w = innerWidth; });

document.addEventListener("click", (e) => { const b = e.target.closest("[data-seat]"); if (b) document.getElementById(b.dataset.seat)?.scrollIntoView({ block: "start" }); });

function view(d, withSources) {
  const people = d.people;
  const col = (k) => `c${(k % 4) + 1}`;
  const flip = () => `<div class="faceSwitch" role="group" aria-label="Show">${["Faces", "Their stories"].map((s, k) => `<button type="button" data-faces="${k}" class="${!!k === faceStories ? "active" : ""}" aria-pressed="${!!k === faceStories}">${ic(k ? "book-open" : "images")}<span>${s}</span></button>`).join("")}</div>`;
  const face = (id, k) => { const p = people[id]; if (!p) return "";
    return `<figure class="face ${col(k)}"><button type="button" class="faceBtn" id="face-${esc(id)}" aria-expanded="false" aria-label="Read the story of ${esc(p.name)}"><img src="${esc(p.photo || `${BASE}${id}.jpg`)}"${p.bw ? ' class="bw"' : ""} alt="Photo of ${esc(p.name)}" loading="lazy"><span class="fTag"><b class="fName">${esc(p.name)}</b><span class="fRole">${esc(p.role)}</span><span class="fMore">${ic("book-open")}Read the story</span></span></button>
      <div class="fStory">${p.lead ? `${p.lead.map((x) => `<p>${esc(x)}</p>`).join("")}<p><b>${esc(p.seen)}</b></p>${p.points.map(([, x]) => `<p class="fFor">${ic("sparkles")}<span>${esc(x)}</span></p>`).join("")}` : p.note ? `<p>${esc(p.note)}</p>` : p.hard ? `<p><b>What was hard:</b> ${esc(p.hard)}</p><p class="fFor">${ic("sparkles")}<span><b>What came of it:</b> ${esc(p.did)}</span></p>` : `<p>${esc(p.who)}</p><p class="fFor">${ic("sparkles")}<span><b>On my board for:</b> ${esc(p.for)}</span></p>`}</div></figure>`; };
  // "1. Hear each sound" and "Phoneme: the smallest sound": the number or the word becomes the heading
  const headed = (x) => { const m = x.match(/^(\d)\. (.+)$/) || x.match(/^([^:]+): (.+)$/); return m ? `<h3>${esc(m[1])}</h3><p>${esc(m[2][0].toUpperCase() + m[2].slice(1))}</p>` : `<p>${esc(x)}</p>`; };
  const closing = (s) => s.closing ? `<p class="gWhy">${esc(s.closing[0])}</p>${s.closing.slice(1).map((x) => `<p class="gSub gWhyNote">${esc(x)}</p>`).join("")}` : "";
  const kinds = {
    cards: (s) => `<div class="gCards n${s.cols}">${s.items.map(([h, ...x], k) => `<div class="gCard ${col(k)}"><h3>${esc(h)}</h3>${x.map((y) => `<p>${esc(y)}</p>`).join("")}</div>`).join("")}</div>${s.foot ? `<p class="gFoot">${esc(s.foot)}</p><p class="gSub">${esc(s.sub)}</p>` : ""}`,
    seats: (s) => `<div class="gSeats">${s.items.map(([h, a, b, to], k) => `<button type="button" class="gSeat ${col(k)}" data-seat="${esc(to)}"><h3>${esc(h)}</h3><span><b>${esc(a)}</b><br>${esc(b)}</span>${ic("arrow-down")}</button>`).join("")}</div>`,
    blocks: (s) => `<div class="gBlocks">${s.items.map(([h, a, b], k) => `<div class="gBlock ${col(k)}"><h3>${esc(h)}</h3><p><b>${esc(a)}</b></p><p>${esc(b)}</p></div>`).join("")}</div>`,
    time: (s) => `<ol class="gTime">${s.items.map(([id, when, c], k) => people[id] ? `<li class="c${c}" style="--k:${k + 1}"><img src="${BASE}small-${esc(id)}.jpg" alt="" loading="lazy"><div><b>${esc(people[id].name)}</b><span>${esc(when)}</span></div></li>` : "").join("")}</ol>
      <ul class="gKey"><li class="c1">Poets and performers</li><li class="c2">Public leaders</li><li class="c3">Storytellers</li><li class="c4">Builders</li></ul>`,
    wall: (s) => `${flip()}<div class="wall w${s.minds ? 12 : s.people.length}${faceStories ? " stories" : ""}">${s.people.map(face).join("")}</div>`,
    // Her spiky profile: highs above the line, lows below it; on the phone the names become 2 lists around the line
    spiky: (s) => { const n = s.highs.length * 2, x = (k) => ((k + 1) / (n + 1)) * 100, y = (k) => (k % 2 ? 86 : 14);
      const list = (c, h, a) => `<div class="spk ${c}"><h3>${h}</h3><ul>${a.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>`, pts = s.highs.flatMap((_, k) => [2 * k, 2 * k + 1]);
      return `<div class="spiky">${list("c2 up", "My highs", s.highs)}<div class="spkLine" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="mid" d="M0 50H100"/><path d="M${pts.map((k) => `${x(k).toFixed(2)} ${y(k)}`).join("L")}"/></svg>${pts.map((k) => `<i class="${k % 2 ? "c4" : "c2"}" style="left:${x(k).toFixed(2)}%;top:${y(k)}%"></i>`).join("")}</div>${list("c4 down", "My lows", s.lows)}</div><p class="gFoot">${esc(s.foot)}</p><p class="gSub">${esc(s.sub)}</p>`; },
    // A card from the Dyslexia app: 3 numbered jobs, what it means, then tips
    why: (s) => s.groups ? `<div class="gCards n3">${s.groups.map((g, k) => `<div class="gCard ${col(k)}"><h3>${esc(g.name)}</h3><ul>${g.items.map((x) => `<li>${ic("check")}<span>${esc(x)}</span></li>`).join("")}</ul></div>`).join("")}</div>${closing(s)}` : `${s.points ? `<div class="gCards n${s.points.length}">${s.points.map(([, x], k) => `<div class="gCard ${col(k)}">${headed(x)}</div>`).join("")}</div>` : ""}${s.more ? `<p class="gWhy">${esc(s.more.text)}</p><div class="gCards n${s.more.points.length === 5 ? 5 : Math.min(2, s.more.points.length)}">${s.more.points.map(([, x], k) => `<div class="gCard ${col(k + 3)}">${/^[a-z]/.test(x) ? headed(x) : `<p>${esc(x)}</p>`}</div>`).join("")}</div>${s.more.note ? `<p class="gSub gWhyNote">${esc(s.more.note)}</p>` : ""}` : ""}${closing(s)}${window.CuriousBrain && s.brain ? window.CuriousBrain.draw(s.brain) : ""}`,
    rings: (s) => `${flip()}<div class="rings${faceStories ? " stories" : ""}">${s.people.map(face).join("")}</div>`,
    // Names and words only, never the leaders' photos (her rule).
    sponsors: (s) => `<div class="gCards n2 left">${s.items.map((p, k) => `<div class="gCard ${col(k)}"><h3>${esc(p.name)}</h3><p class="gNote">${esc(p.title)}<br>${esc(p.role)}</p><ul>${p.gave.map((x) => `<li>${ic("gift")}<span>${esc(x)}</span></li>`).join("")}</ul></div>`).join("")}</div>`,
    quotes: (s) => `<div class="gQuotes">${s.items.map((p, k) => `<blockquote class="${col(k)}"><p>“${esc(p.quote)}”</p><footer><b>${esc(p.name)}</b><span>${esc(p.title)}</span></footer></blockquote>`).join("")}</div>`,
    acts: (s) => `<div class="gActs">${s.items.map((a, k) => `<div class="gCard ${col(k)}"><h3>Act ${k + 1}</h3><p class="gNote">${esc(a.when)}</p><p><b>${esc(a.title)}</b></p><p class="gLabel">${esc(a.label)}</p><ul>${a.list.map((x) => `<li><span>${esc(x)}</span></li>`).join("")}</ul></div>`).join("")}</div>`,
    hours: (s) => `<div class="gCards n3">${s.schools.map(([h, a, b], k) => `<div class="gCard ${col(k)}"><h3>${esc(h)}</h3><p class="gNote">${esc(a)}</p><p><b>${esc(b)}</b></p></div>`).join("")}</div><p class="gFoot small">${esc(s.skillsTitle)}</p><ul class="gChips">${s.skills.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`,
    // The family tree, laid out as on her deck's slide. The lines are drawn by treeLines, so they fit any width.
    stoics: (s) => {
      const box = (id, c, name, when, what) => `<div class="sBox ${c}" data-s="${id}" style="grid-area:${id}"><b>${name}</b><span>${when}</span><em>${what}</em></div>`;
      const say = (id, c, text) => `<p class="sSay ${c}" data-s="${id}" style="grid-area:${id}">${text}</p>`;
      return `<p class="gNote sSub">${esc(s.sub)}</p><div class="sTree">
        ${box("so", "c0", "Socrates", "470 to 399 BC", "The root of both branches")}
        ${say("l1", "c1", "First branch: Socrates, Plato, Aristotle")}
        ${box("pl", "c1", "Plato", "about 428 to 348 BC", "Student of Socrates")}${box("ar", "c1", "Aristotle", "384 to 322 BC", "Student of Plato")}
        ${say("n1", "dim", "Aristotle went on to tutor Alexander the Great")}
        ${say("l2", "c2", "Second branch: the Cynics, then the Stoics")}
        ${box("an", "c2", "Antisthenes", "about 445 to 365 BC", "Follower of Socrates")}${box("di", "c2", "Diogenes", "about 412 to 323 BC", "The Cynic")}${box("cr", "c2", "Crates", "about 365 to 285 BC", "Taught Zeno")}${box("ze", "c3", "Zeno", "about 334 to 262 BC", "Founded Stoicism")}
        ${say("ro", "c4", "About 300 years later, Stoicism moves from Athens to Rome<span>The 4 Roman Stoics I study most</span>")}
        ${box("se", "c4", "Seneca", "about 4 BC to AD 65", "Tutor to Nero")}${box("mu", "c4", "Musonius Rufus", "about AD 30 to 100", "Taught Epictetus")}${box("ep", "c4", "Epictetus", "about AD 50 to 135", "Born enslaved, a great teacher")}${box("ma", "c4", "Marcus Aurelius", "AD 121 to 180", "Emperor of Rome")}
        ${say("n2", "dim", "Marcus learned from Epictetus through his writings")}
      </div>`; },
  };
  return `<div class="board">${d.panels.map((s) => s.type === "cover"
    ? `<section class="gPanel gCover"><div><h2>${esc(s.title)}</h2><p>${esc(s.line)}</p><p class="gWho"><b>${esc(s.name)}</b><br>${esc(s.role)}</p>${s.lead ? `<p class="gLead">${esc(s.lead)} ${ic("arrow-down")}</p>` : ""}</div><img src="${BASE}${esc(s.img)}" alt="${esc(s.alt)}"></section>`
    : `<section class="gPanel"${s.id ? ` id="${esc(s.id)}"` : ""}><h2>${esc(s.title)}</h2><p class="gLine${s.minds ? " long" : ""}">${esc(s.line)}</p>${kinds[s.type](s)}</section>`).join("")}
    ${withSources ? `<details class="gSources"><summary>Sources</summary><ul>${d.sources.map((s) => `<li><a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.text)}</a></li>`).join("")}</ul></details>` : ""}</div>`;
}

// The lines of the Stoic family tree, measured from the boxes and drawn again whenever the width changes
function treeLines(tree) {
  if (!tree) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "sLines"); svg.setAttribute("aria-hidden", "true"); tree.prepend(svg);
  const draw = () => {
    const o = tree.getBoundingClientRect();
    const at = (id) => { const r = tree.querySelector(`[data-s="${id}"]`).getBoundingClientRect();
      return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top }; };
    const phone = at("an").x === at("di").x || at("di").t > at("an").b;
    let out = "";
    const line = (c, pts, dash) => { const [x, y] = pts.at(-1), [px, py] = pts.at(-2), n = Math.hypot(x - px, y - py) || 1, ux = (x - px) / n, uy = (y - py) / n;
      const ex = x - ux * 2, ey = y - uy * 2, bx = ex - ux * 9, by = ey - uy * 9;
      out += `<g class="${c}"><path d="M${[...pts.slice(0, -1), [bx, by]].map((p) => p.join(" ")).join("L")}"${dash ? ' stroke-dasharray="7 6"' : ""}/><path class="tip" d="M${ex} ${ey}L${bx - uy * 5} ${by + ux * 5}L${bx + uy * 5} ${by - ux * 5}Z"/></g>`; };
    const link = (c, a, b, dash) => { const p = at(a), q = at(b); line(c, phone ? [[p.x, p.b], [q.x, q.t]] : [[p.r, p.y], [q.l, q.y]], dash); };
    const so = at("so");
    if (phone) { for (const [c, b] of [["c1", "l1"], ["c2", "l2"]]) line(c, [[at(b).x, so.b], [at(b).x, at(b).t]]); }
    else { line("c1", [[so.r, so.y - 18], [at("pl").l, at("pl").y]]); line("c2", [[so.r, so.y + 18], [at("an").l, at("an").y]]); }
    link("c1", "pl", "ar"); link("c2", "an", "di"); link("c2", "di", "cr"); link("c3", "cr", "ze");
    const z = at("ze"), top = at("se").t, mid = (z.b + top) / 2;
    for (const b of ["se", "mu"]) line("c4", [[z.x, z.b], [z.x, mid], [at(b).x, mid], [at(b).x, top]], true);
    link("c4", "mu", "ep"); link("c4", "ep", "ma", true);
    svg.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`); svg.innerHTML = out;
  };
  new ResizeObserver(draw).observe(tree); document.fonts?.ready.then(draw);
}

let loading = null; // one download per visit; "no-cache" asks the server for changes every time the page opens
const load = () => loading ??= fetch("/shared/gallery.json", { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { loading = null; throw e; });
// Her spiky profile and the famous dyslexic minds: only where asked for (curiousstoic.com/meet), never twice in the Dyslexia app.
// ONE copy of the words (her ask, January 1, 2027): the highs and lows, the famous minds, their stories, hers, and the photos all
// come from the Dyslexia app's public file, so a change there shows here too. If it cannot load, the rest of the board still opens.
const APP = "/dyslexia/";
const loadApp = () => fetch(`${APP}peek.json`, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
const withDyslexia = (d, a) => {
  const x = d.dyslexia, people = {}, sources = [...x.sources], have = new Set(sources.map((s) => s.link));
  const add = (text, link) => { if (link && !have.has(link)) { have.add(link); sources.push({ text, link }); } };
  for (const p of a.people) {
    people[`dys-${p.id}`] = p.status === "me" ? { ...p.story, ...x.me, role: a.home.me.title } : { ...p.story, name: p.name, role: p.role, photo: APP + p.photo, bw: true };
    (p.src || []).forEach((s) => add(s.text, s.link));
    if (p.credit) add(`Photo of ${p.name}: ${p.credit.artist}, ${p.credit.license}. Shown in black and white.`, p.credit.page);
  }
  const mine = a.topics.find((t) => t.id === "meet-me").cards.find((c) => /dyslexic strengths/.test(c.title)), words = (l) => l.map((w) => w[1]);
  const cards = (s) => s.order.map((id) => (a.meetCards || []).find((c) => c.id === id)).filter(Boolean);
  x.panels.filter((s) => s.type === "why").flatMap(cards).forEach((c) => c.src.forEach((s) => add(s.text, s.link)));
  const panels = x.panels.flatMap((s) => s.type === "why" ? cards(s).map((c) => ({ ...s, ...c, line: c.text })) : s.type === "spiky" ? { ...s, line: a.home.spiky.line, highs: words(mine.points), lows: words(mine.more.points) }
    : s.minds ? { ...s, line: a.home.collage.line, people: Object.keys(people) } : s);
  const at = d.panels.findIndex((p) => p.title === x.after) + 1 || d.panels.length;
  return { ...d, panels: [...d.panels.slice(0, at), ...panels, ...d.panels.slice(at)], people: { ...d.people, ...people }, sources: [...d.sources, ...sources] };
};
window.CuriousGallery = { mount: async (el, { sources = false, dyslexia = false } = {}) => {
  try { const [d, a] = await Promise.all([load(), dyslexia ? loadApp().catch(() => null) : null]);
    let all = d; if (a) try { all = withDyslexia(d, a); } catch (e) { console.error(e); }
    el.innerHTML = view(all, sources); treeLines(el.querySelector(".sTree"));
    // A link to one section (/meet/#g-why) works, although the sections arrive after the page
    const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (to) { const go = () => to.scrollIntoView(); go(); addEventListener("load", go, { once: true }); document.fonts?.ready.then(go); } }
  catch { el.innerHTML = "<p>The gallery could not load. Please check your connection and open the page again.</p>"; }
} };
})();
