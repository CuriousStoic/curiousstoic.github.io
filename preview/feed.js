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
  const card = (i) => `<article class="note" id="${i.app}" ${hue(i)}><div class="say">${kicker(i)}<h2><a href="${url(i)}">${esc(i.title)}</a></h2><p>${esc(i.line)}</p><div class="btns"><a class="btn full" href="${url(i)}">Read the idea${ic("arrow-right")}</a></div></div>${visual(i)}</article>`;
  const head = (t, d) => `<div class="dayhead"><h2>${t}</h2><p>${nice(d)}</p></div>`;
  const older = (d) => `<details class="older"><summary>${nice(d.date)}<span>${d.ideas.length} ideas</span>${ic("chevron-down")}</summary>${rows(d.ideas)}</details>`;

  // The homepage stays small: 1 idea to begin with, and a button to the feed
  function home([day]) {
    const i = day.ideas[Math.floor(asDate(day.date) / 864e5) % day.ideas.length];   // a different app leads each day
    $("date").textContent = nice(iso(), true);
    $("teaser").innerHTML = `<p>${day.date === iso() ? "From today's ideas" : "From the latest ideas"}</p><h2>${esc(i.title)}</h2><p class="tline">${esc(i.line)}</p>
      <p class="tsrc">${esc(APPS[i.app].name)} · ${esc(i.topic)}</p><div class="btns" style="--hue:#1e211f"><a class="btn full" href="feed.html">Read today's ${day.ideas.length} ideas${ic("arrow-right")}</a></div>
      <nav class="jump" aria-label="Today's ideas">${day.ideas.map((x) => `<a href="feed.html#${x.app}" ${hue(x)}>${dot(APPS[x.app].icon)}${esc(APPS[x.app].name)}</a>`).join("")}</nav>`;
  }

  // The feed: today in full, yesterday as a list, 5 more days as rows, then everything older folded by month
  function feed(days) {
    const [first, ...rest] = days, today = iso();
    $("sub").textContent = nice(first.date, true);
    $("title").textContent = first.date === today ? `Today's ${first.ideas.length} ideas` : "The latest ideas";
    $("cards").innerHTML = first.ideas.map(card).join("");
    let html = "";
    if (rest[0]) html += head(gap(rest[0].date, today) === 1 ? "Yesterday" : "The day before", rest[0].date) + rows(rest[0].ideas);
    html += rest.slice(1, 6).map(older).join("");
    const months = {};
    rest.slice(6).forEach((d) => { (months[d.date.slice(0, 7)] = months[d.date.slice(0, 7)] || []).push(d); });
    const keys = Object.keys(months);
    if (keys.length) html += '<div class="dayhead"><h2>Earlier</h2></div>' + keys.map((k) => `<details class="older month"><summary>${asDate(k + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" })}<span>${months[k].length} ${months[k].length === 1 ? "day" : "days"}</span>${ic("chevron-down")}</summary><div class="inside">${months[k].map(older).join("")}</div></details>`).join("");
    $("earlier").innerHTML = html;
    if (location.hash) setTimeout(() => { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }, 60);
  }

  // Today's picture, its story and its map: the same picture, and the same rule, as every app
  function picture(days) {
    const get = (f) => fetch("/notes/data/" + f, { cache: "no-cache" }).then((r) => r.json());
    get("wallpapers.json").then((all) => {
      const keys = Object.keys(all).sort(), day = keys.filter((d) => d <= iso()).pop() || keys[keys.length - 1], p = all[day];
      if (!p) return;
      $("hero").style.backgroundImage = `url("${p.url}")`;
      if (!$("pic")) return;
      return get("pictures.json").catch(() => ({})).then((w) => {
        const a = (w && w[day]) || {}, place = a.place || (p.credit || "").replace(/\s*\([^()]*©[^()]*\)\s*$/, ""), by = /\(([^()]*©[^()]*)\)\s*$/.exec(p.credit || "");
        const where = a.map || (days.find((d) => d.date === day) || {}).map;
        $("pic").innerHTML = `<div class="say"><p class="k">${dot("image")}<span><b>Today's picture</b>${esc(place)}</span></p><h2>${esc(a.title || p.title)}</h2>${a.text ? `<p>${esc(a.text)}</p>` : ""}${by ? `<p class="from">Picture ${esc(by[1])}</p>` : ""}</div><div id="where"></div>`;
        $("pic").hidden = false; icons();
        if (where && window.CuriousMap) { window.CuriousMap($("where"), where); if (matchMedia("(min-width: 760px)").matches) $("where").querySelector("details").open = true; }
        else $("pic").classList.add("nomap");
      });
    }).catch(() => {});
  }

  // The idea page: 1 sheet, read from top to bottom
  function ideaPage(days) {
    const id = new URLSearchParams(location.search).get("i"), day = days.find((d) => d.ideas.some((i) => i.id === id));
    if (!day) { $("title").textContent = "This idea is not here"; $("idea").innerHTML = '<article class="sheet" style="--hue:#0f6cbd"><p>The link may be old. The newest ideas are in the feed.</p><div class="btns"><a class="btn full" href="feed.html">See the newest ideas</a></div></article>'; return; }
    const n = day.ideas.findIndex((i) => i.id === id), i = day.ideas[n], a = APPS[i.app], next = day.ideas[n + 1];
    document.title = i.title + " · Curious Stoic";
    document.body.style.setProperty("--hue", a.c);
    $("title").textContent = i.title;
    $("sub").textContent = `${a.name} · ${i.topic}`;
    $("idea").innerHTML = `<article class="sheet"><p class="lead">${esc(i.line)}</p>
      <div class="cols"><div>${i.text.map((t) => `<p>${esc(t)}</p>`).join("")}</div>${visual(i)}</div>
      <h2>Remember it in 3 words</h2><div class="three">${i.remember.map((r) => `<p><b>${esc(r[0])}</b>${esc(r[1])}</p>`).join("")}</div>
      <h2>Try it</h2><p>${esc(i.try)}</p>
      <p class="from">Where this comes from: ${esc(i.from)}${i.link ? ` <a href="${esc(i.link)}" target="_blank" rel="noopener">See the source</a>` : ""}${i.app === "womens-health" ? "<br>This is general education, not medical advice." : ""}</p>
      <div class="deep"><div><h2>Go deeper in ${esc(a.name)}</h2><p>${esc(i.deeper)}${a.open ? " Open to everyone." : ` ${esc(a.name)} opens with a key from me.`}</p></div><div class="btns"><a class="btn full" href="/${i.app}/#/t/${encodeURIComponent(i.open)}">Open in ${esc(a.name)}${ic("arrow-right")}</a><button class="btn" id="share" type="button">${ic("share")}<span>Share this idea</span></button></div></div></article>
      <a class="nexti" href="${next ? url(next) : "feed.html"}" ${next ? hue(next) : ""}>${next ? dot(APPS[next.app].icon) : ""}<span>${next ? "Next idea" : "That was the last idea of the day"}<b>${next ? esc(next.title) : "Back to the feed"}</b></span>${ic("arrow-right")}</a>`;
    $("share").addEventListener("click", async () => {
      const say = (t) => { $("share").querySelector("span").textContent = t; };
      try { if (navigator.share) await navigator.share({ title: i.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); say("Link copied"); } }
      catch (e) { if (e.name !== "AbortError") say("Copy the link from the address bar"); }
    });
  }

  if (document.body.dataset.page === "meet") { picture([]); return; }
  fetch("feed.json", { cache: "no-cache" }).then((r) => r.json()).then((f) => {
    const all = f.days.slice().sort((a, b) => (a.date < b.date ? 1 : -1)), past = all.filter((d) => d.date <= iso()), days = past.length ? past : all;
    ({ home, feed, idea: () => ideaPage(all) })[document.body.dataset.page](days);
    icons(); picture(all);
  }).catch(() => { picture([]); ($("teaser") || $("cards") || $("idea")).innerHTML = "<p>The ideas could not load. Please try again in a moment.</p>"; });
})();
