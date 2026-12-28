// The daily feed (homepage) and the idea page, both drawn from feed.json: { days: [{ date, ideas: [5] }] }.
// Icons: Lucide (ISC licence), from /shared/lib. Every idea has a "visual": steps, versus, bars, hub, ring or pieces.
(function () {
  const APPS = {
    gyaan: { name: "Gyaan", c: "#6b3fa0", icon: "lightbulb" },
    booksinsights: { name: "Books Insights", c: "#9a4a16", icon: "library" },
    "ai-learning": { name: "AI Learning", c: "#0f6cbd", icon: "sparkle" },
    dyslexia: { name: "Dyslexia", c: "#0b7a75", icon: "book-open", open: true },
    "womens-health": { name: "Women's Health", c: "#b0284a", icon: "heart-pulse" },
  };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const ic = (n) => `<i data-lucide="${esc(n)}" aria-hidden="true"></i>`;
  const dot = (n) => `<span class="dot">${ic(n)}</span>`;
  const icons = () => { if (window.lucide) window.lucide.createIcons(); };
  const url = (i) => "idea.html?i=" + encodeURIComponent(i.id);
  const hue = (i) => `style="--hue:${APPS[i.app].c}"`;
  const iso = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const asDate = (s) => new Date(s + "T12:00:00");
  const nice = (s, y) => asDate(s).toLocaleDateString("en-US", Object.assign({ weekday: "long", month: "long", day: "numeric" }, y ? { year: "numeric" } : {}));
  const gap = (a, b) => Math.round((asDate(b) - asDate(a)) / 864e5);
  const kicker = (i) => `<p class="k">${dot(APPS[i.app].icon)}<span><b>${esc(APPS[i.app].name)}</b>${esc(i.topic)}</span></p>`;
  const rows = (list) => `<div class="list">${list.map((i) => `<a href="${url(i)}" ${hue(i)}>${dot(APPS[i.app].icon)}<span>${esc(i.title)}</span></a>`).join("")}</div>`;

  const DRAW = {
    steps: (v) => `<div class="steps">${v.items.map((x) => `<div>${dot(x[0])}<span>${esc(x[1])}</span></div>`).join("")}</div>`,
    versus: (v) => `<div class="versus">${v.items.map((x) => `<div>${dot(x[0])}<b>${esc(x[1])}</b><span>${esc(x[2])}</span></div>`).join("")}</div>`,
    bars: (v) => `<p class="cap">${esc(v.title)}</p><div class="bars">${v.items.map((x) => `<b>${esc(x[0])}</b><i style="width:${+x[1]}%"></i>`).join("")}</div>`,
    ring: (v) => `<div class="ring"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" stroke-width="5" opacity=".18"/><circle cx="20" cy="20" r="16" stroke-width="5" pathLength="100" stroke-dasharray="${+v.pct} 100" stroke-linecap="butt" transform="rotate(-90 20 20)"/><text x="20" y="23.2">${+v.pct}%</text></svg><p>${esc(v.title)}</p></div>`,
    pieces: (v) => `<p class="cap">${esc(v.title)}</p><div class="pieces">${v.items.map((x) => `<b>${esc(x)}</b>`).join("")}</div>`,
    hub: (v) => {
      const at = v.items.map((x, k) => { const a = (k / v.items.length) * 2 * Math.PI - Math.PI / 2; return [50 + 38 * Math.cos(a), 50 + 38 * Math.sin(a)]; });
      return `<div class="hub"><svg viewBox="0 0 100 100" aria-hidden="true">${at.map((p) => `<path d="M50 50L${p[0].toFixed(1)} ${p[1].toFixed(1)}"/>`).join("")}</svg><div class="hubmid" style="left:50%;top:50%">${dot(v.center[0])}${esc(v.center[1])}</div>${v.items.map((x, k) => `<div style="left:${at[k][0].toFixed(1)}%;top:${at[k][1].toFixed(1)}%">${dot(x[0])}<em>${esc(x[1])}</em></div>`).join("")}</div>`;
    },
  };
  const visual = (i) => (i.visual && DRAW[i.visual.kind] ? `<div class="visual">${DRAW[i.visual.kind](i.visual)}${i.visual.note ? `<p class="small">${esc(i.visual.note)}</p>` : ""}</div>` : "");
  const card = (i) => `<article class="note" id="${i.app}" ${hue(i)}>${kicker(i)}<h2><a href="${url(i)}">${esc(i.title)}</a></h2><p class="quote">${esc(i.line)}</p>${visual(i)}<p>${esc(i.text[0])}</p><p><b>Try it:</b> ${esc(i.try)}</p><div class="btns"><a class="btn full" href="${url(i)}">Read the whole idea${ic("arrow-right")}</a></div></article>`;
  const head = (t, d) => `<div class="dayhead"><h2>${t}</h2><p>${nice(d)}</p></div>`;

  function home(days) {
    const [first, ...rest] = days, today = iso();
    $("date").textContent = nice(today, true);
    $("which").textContent = first.date === today ? "Fresh this morning" : "From " + nice(first.date);
    $("jump").innerHTML = first.ideas.map((i) => `<a href="#${i.app}" ${hue(i)}>${dot(APPS[i.app].icon)}${esc(APPS[i.app].name)}</a>`).join("");
    $("cards").innerHTML = first.ideas.map(card).join("");
    let html = "";
    if (rest[0]) html += head(gap(rest[0].date, today) === 1 ? "Yesterday" : "The day before", rest[0].date) + rows(rest[0].ideas);
    html += rest.slice(1).map((d) => `<details class="older"><summary>${nice(d.date)}<span>${d.ideas.length} ideas</span>${ic("chevron-down")}</summary>${rows(d.ideas)}</details>`).join("");
    $("earlier").innerHTML = html;
  }

  // Today's picture and its story: the same one, and the same rule, as every app
  function picture() {
    const get = (f) => fetch("/notes/data/" + f, { cache: "no-cache" }).then((r) => r.json());
    get("wallpapers.json").then((all) => {
      const days = Object.keys(all).sort(), day = days.filter((d) => d <= iso()).pop() || days[days.length - 1], p = all[day];
      if (!p) return;
      $("hero").style.backgroundImage = `url("${p.url}")`;
      if (!$("pic")) return;
      return get("pictures.json").catch(() => ({})).then((w) => {
        const a = (w && w[day]) || {}, place = a.place || (p.credit || "").replace(/\s*\([^()]*©[^()]*\)\s*$/, ""), by = /\(([^()]*©[^()]*)\)\s*$/.exec(p.credit || "");
        $("pic").innerHTML = `<p class="k">${dot("image")}<span><b>Today's picture</b>${esc(place)}</span></p><h2>${esc(a.title || p.title)}</h2>${a.text ? `<p>${esc(a.text)}</p>` : ""}${by ? `<p class="from">Picture ${esc(by[1])}</p>` : ""}`;
        $("pic").hidden = false; icons();
      });
    }).catch(() => {});
  }

  function ideaPage(days) {
    const id = new URLSearchParams(location.search).get("i"), day = days.find((d) => d.ideas.some((i) => i.id === id));
    if (!day) { $("title").textContent = "This idea is not here"; $("idea").innerHTML = '<article class="note first" style="--hue:#0f6cbd"><p>The link may be old. The newest ideas are on the front page.</p><div class="btns"><a class="btn full" href="./">See today\'s ideas</a></div></article>'; return; }
    const n = day.ideas.findIndex((i) => i.id === id), i = day.ideas[n], a = APPS[i.app], others = day.ideas.slice(n + 1).concat(day.ideas.slice(0, n));
    document.title = i.title + " · Curious Stoic";
    document.body.style.setProperty("--hue", a.c);
    $("title").textContent = i.title;
    $("sub").textContent = `Idea ${n + 1} of ${day.ideas.length} · ${nice(day.date)}`;
    $("idea").innerHTML = `<article class="note first">${kicker(i)}<p class="lead">${esc(i.line)}</p>${visual(i)}${i.text.map((t) => `<p>${esc(t)}</p>`).join("")}</article>
      <article class="note"><h3>${dot("footprints")}Try it</h3><p>${esc(i.try)}</p></article>
      <article class="note"><h3>${dot("pin")}Remember it in 3 words</h3><div class="three">${i.remember.map((r, k) => `<div><span class="dot">${k + 1}</span><span><b>${esc(r[0])}</b><br>${esc(r[1])}</span></div>`).join("")}</div></article>
      <article class="note"><h3>${dot("quote")}Where this comes from</h3><p>${esc(i.from)}</p>${i.app === "womens-health" ? "<p>This is general education, not medical advice.</p>" : ""}<div class="btns">${i.link ? `<a class="btn" href="${esc(i.link)}" target="_blank" rel="noopener">See the source</a>` : ""}<button class="btn" id="share" type="button">${ic("share")}<span>Share this idea</span></button></div></article>
      <article class="note deeper"><p class="k">${dot(a.open ? "door-open" : "key-round")}<span>Go deeper<br>${a.open ? "Open to everyone" : "By invitation"}</span></p><h2>There is more in ${esc(a.name)}</h2><p>${esc(i.deeper)}${a.open ? "" : ` ${esc(a.name)} opens with a key from me.`}</p><div class="btns"><a class="btn" href="/${i.app}/#/t/${encodeURIComponent(i.open)}">Open in ${esc(a.name)}${ic("arrow-right")}</a></div></article>
      <div class="dayhead"><h2>${day.date === iso() ? "More from today" : "More from that day"}</h2></div>${rows(others)}`;
    $("share").addEventListener("click", async () => {
      const say = (t) => { $("share").querySelector("span").textContent = t; };
      try { if (navigator.share) await navigator.share({ title: i.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); say("Link copied"); } }
      catch (e) { if (e.name !== "AbortError") say("Copy the link from the address bar"); }
    });
  }

  picture();
  if (!$("cards") && !$("idea")) return;
  fetch("feed.json", { cache: "no-cache" }).then((r) => r.json()).then((f) => {
    const all = f.days.slice().sort((a, b) => (a.date < b.date ? 1 : -1)), days = all.filter((d) => d.date <= iso());
    if ($("cards")) home(days.length ? days : all); else ideaPage(all);
    icons();
  }).catch(() => { ($("cards") || $("idea")).innerHTML = "<p>The ideas could not load. Please try again in a moment.</p>"; });
})();
