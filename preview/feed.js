// The daily feed (homepage) and the idea page, both drawn from feed.json: { days: [{ date, ideas: [5] }] }, newest first.
(function () {
  const I = {
    gyaan: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    booksinsights: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
    "ai-learning": '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    dyslexia: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    "womens-health": '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
    notes: '<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    "copilot-skills": '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
    breathe: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
    right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', left: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', down: '<path d="m6 9 6 6 6-6"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    open: '<path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/>',
    pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    foot: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  };
  const APPS = {
    gyaan: { name: "Gyaan", c: "#4b2d6e", count: "52 topics" },
    booksinsights: { name: "Books Insights", c: "#7a4426", count: "25 books" },
    "ai-learning": { name: "AI Learning", c: "#35587a", count: "102 topics" },
    dyslexia: { name: "Dyslexia", c: "#1d5c63", count: "22 topics", open: true },
    "womens-health": { name: "Women's Health", c: "#5a2d5c", count: "70 topics" },
    notes: { name: "Daily Morning Notes", c: "#2a6f97", count: "Family notes" },
    music: { name: "Spardha Music", c: "#4f7a5c", count: "7 chapters" },
    "copilot-skills": { name: "M365 Copilot Skills", c: "#1d5c73", count: "24 topics" },
    breathe: { name: "Breathe", c: "#2f6b6f", count: "In for 4, out for 8", open: true },
  };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const url = (i) => "idea.html?i=" + encodeURIComponent(i.id);
  const iso = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const asDate = (s) => new Date(s + "T12:00:00");
  const nice = (s) => asDate(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const gap = (a, b) => Math.round((asDate(b) - asDate(a)) / 864e5);
  const mins = (i) => Math.max(1, Math.round([i.line, ...i.text, i.try, i.from, ...i.remember.flat()].join(" ").split(/\s+/).length / 200)) + " min";
  const source = (i) => `<p class="src"><span class="ic">${ic(i.app)}</span><span><b>${esc(APPS[i.app].name)}</b>${esc(i.topic)}</span></p>`;
  const card = (i) => `<a class="idea" href="${url(i)}" style="--c:${APPS[i.app].c}">${source(i)}<h3>${esc(i.title)}</h3><p class="line">${esc(i.line)}</p><span class="go"><span>Read the idea · ${mins(i)}</span>${ic("right")}</span></a>`;
  const rows = (list) => `<div class="list">${list.map((i) => `<a href="${url(i)}" style="--c:${APPS[i.app].c}"><span class="ic">${ic(i.app)}</span><span>${esc(i.title)}</span></a>`).join("")}</div>`;
  const head = (t, d) => `<div class="dayhead"><h2>${t}</h2><p>${nice(d)}</p></div>`;

  function home(days) {
    const [first, ...rest] = days, today = iso();
    $("when").innerHTML = first.date === today ? head("Today", first.date) : head("The latest ideas", first.date);
    $("cards").innerHTML = first.ideas.map(card).join("");
    let html = "";
    if (rest[0]) html += head(gap(rest[0].date, today) === 1 ? "Yesterday" : "The day before", rest[0].date) + rows(rest[0].ideas);
    html += rest.slice(1).map((d) => `<details class="older"><summary>${nice(d.date)}<span>${d.ideas.length} ideas</span>${ic("down")}</summary>${rows(d.ideas)}</details>`).join("");
    $("earlier").innerHTML = html;
  }

  function library() {
    $("tiles").innerHTML = Object.entries(APPS).map(([id, a]) =>
      `<a class="tile" style="--c:${a.c}" ${id === "breathe" ? 'href="#breathe" data-cs-breathe' : `href="/${id}/" target="_blank" rel="noopener"`}><span class="ic">${ic(id)}</span><span><b>${esc(a.name)}</b><small data-count="${id}">${a.count}</small></span><span class="key">${ic(a.open ? "open" : "key")}${a.open ? "Open to everyone" : "By invitation"}</span></a>`).join("");
    // Live numbers, from each app's own public sneak peek file
    ["gyaan", "booksinsights", "ai-learning", "womens-health", "dyslexia", "copilot-skills", "music"].forEach((app) => {
      fetch("/" + app + "/peek.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then((j) => {
        if (!j) return;
        let n = 0;
        if (app === "music") n = Object.keys(j.pages || {}).filter((k) => /^chapter\d+$/.test(k)).length;
        else (j.shelves || j.areas || []).forEach((g) => { n += g.topics ? g.topics.length : (g.shelves || []).reduce((s, x) => s + (x.topics || []).length, 0); });
        const w = { booksinsights: "book", music: "chapter" }[app] || "topic", el = document.querySelector(`[data-count="${app}"]`);
        if (n && el) el.textContent = n + " " + w + (n === 1 ? "" : "s");
      }).catch(() => {});
    });
  }

  // Today's picture: the same one, and the same rule, as every app
  function picture() {
    const get = (f) => fetch("/notes/data/" + f, { cache: "no-cache" }).then((r) => r.json());
    get("wallpapers.json").then((all) => {
      const days = Object.keys(all).sort(), day = days.filter((d) => d <= iso()).pop() || days[days.length - 1], p = all[day];
      if (!p) return;
      const place = (p.credit || "").replace(/\s*\([^()]*©[^()]*\)\s*$/, "");
      $("shot").style.backgroundImage = `url("${p.url}")`;
      $("ptitle").textContent = p.title || "Today's picture"; $("pplace").textContent = place;
      return get("pictures.json").then((w) => { const a = w && w[day]; if (a) { $("ptitle").textContent = a.title || p.title; $("pplace").textContent = a.place || place; } });
    }).catch(() => {});
  }

  function ideaPage(days) {
    const id = new URLSearchParams(location.search).get("i"), day = days.find((d) => d.ideas.some((i) => i.id === id));
    if (!day) { $("idea").innerHTML = '<h1>This idea is not here</h1><p>The link may be old. The newest ideas are on the front page.</p>'; return; }
    const n = day.ideas.findIndex((i) => i.id === id), i = day.ideas[n], a = APPS[i.app], others = day.ideas.slice(n + 1).concat(day.ideas.slice(0, n));
    document.title = i.title + " · Curious Stoic";
    document.body.style.setProperty("--c", a.c);
    $("count").textContent = `${n + 1} of ${day.ideas.length}`;
    $("idea").innerHTML = `${source(i)}<h1>${esc(i.title)}</h1><p class="lead">${esc(i.line)}</p>
      <div class="body">${i.text.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
      <section class="box"><h2>${ic("foot")}Try it</h2><p>${esc(i.try)}</p></section>
      <section class="box tint"><h2>${ic("pin")}Remember it in 3 words</h2><dl class="three">${i.remember.map((r) => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl></section>
      <p class="from"><b>Where this comes from</b>${esc(i.from)}${i.link ? `<br><a href="${esc(i.link)}" target="_blank" rel="noopener">See the source</a>` : ""}${i.app === "womens-health" ? "<br>This is general education, not medical advice." : ""}</p>
      <button class="share" id="share" type="button">${ic("share")}<span>Share this idea</span></button>
      <section class="deeper"><p class="k">${ic(a.open ? "open" : "key")}Go deeper · ${a.open ? "Open to everyone" : "By invitation"}</p><h2>There is more in ${esc(a.name)}</h2>
        <p>${esc(i.deeper)}</p>${a.open ? "" : `<p>${esc(a.name)} opens with a key from me.</p>`}<a href="/${i.app}/#/t/${encodeURIComponent(i.open)}">Open in ${esc(a.name)}${ic("right")}</a></section>
      <section class="next"><h2>${day.date === iso() ? "More from today" : "More from " + nice(day.date)}</h2>${rows(others)}</section>`;
    $("share").addEventListener("click", async () => {
      const say = (t) => { $("share").querySelector("span").textContent = t; };
      try { if (navigator.share) await navigator.share({ title: i.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); say("Link copied"); } }
      catch (e) { if (e.name !== "AbortError") say("Copy the link from the address bar"); }
    });
  }

  if ($("tiles")) { library(); picture(); }
  fetch("feed.json", { cache: "no-cache" }).then((r) => r.json()).then((f) => {
    const all = f.days.slice().sort((a, b) => (a.date < b.date ? 1 : -1)), days = all.filter((d) => d.date <= iso());
    if ($("cards")) home(days.length ? days : all); else ideaPage(all);
  }).catch(() => { ($("cards") || $("idea")).innerHTML = "<p>The ideas could not load. Please try again in a moment.</p>"; });
})();
