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
  const card = (i) => `<article class="note" id="${i.app}" ${hue(i)}><div class="say">${kicker(i)}<h2><a href="${url(i)}">${esc(i.title)}</a></h2><p>${esc(i.line)}</p></div>${visual(i)}<div class="btns"><a class="btn full" href="${url(i)}">Read the essay${ic("arrow-right")}</a></div></article>`;
  const dayUrl = (d) => (d.date === iso() ? "feed.html" : "feed.html?d=" + d.date);
  const weekday = (s) => asDate(s).toLocaleDateString("en-US", { weekday: "long" });
  const dayName = (d) => { const g = gap(d.date, iso()); return g === 0 ? "Today's ideas" : g === 1 ? "Yesterday's ideas" : g > 1 && g < 7 ? weekday(d.date) + "'s ideas" : asDate(d.date).toLocaleDateString("en-US", { month: "long", day: "numeric" }) + " ideas"; };
  // One row per day; it opens that day's own page, with the same cards as today (her ask, December 28, 2026)
  const dayRow = (d) => `<a class="dayrow" href="${dayUrl(d)}"><span><b>${gap(d.date, iso()) === 1 ? "Yesterday" : weekday(d.date)}</b>${asDate(d.date).toLocaleDateString("en-US", { month: "long", day: "numeric" })}</span><span class="dots" aria-label="${d.ideas.length} ideas">${d.ideas.map((i) => `<span class="dot" style="--hue:${APPS[i.app].c}">${ic(APPS[i.app].icon)}</span>`).join("")}</span>${ic("arrow-right")}</a>`;

  // The homepage stays small: 1 idea to begin with, and a button to the feed
  function home([day]) {
    const i = day.ideas[Math.floor(asDate(day.date) / 864e5) % day.ideas.length];   // a different app leads each day
    $("date").textContent = nice(iso(), true);
    $("teaser").innerHTML = `<p>${day.date === iso() ? "From today's ideas" : "From the latest ideas"}</p><h2>${esc(i.title)}</h2><p class="tline">${esc(i.line)}</p>
      <p class="tsrc">${esc(APPS[i.app].name)} · ${esc(i.topic)}</p><div class="btns" style="--hue:#1e211f"><a class="btn full" href="feed.html">Read today's ${day.ideas.length} ideas${ic("arrow-right")}</a></div>
      <nav class="jump" aria-label="Today's ideas">${day.ideas.map((x) => `<a href="feed.html#${x.app}" ${hue(x)}>${dot(APPS[x.app].icon)}${esc(APPS[x.app].name)}</a>`).join("")}</nav>`;
  }

  // The calendar, as in Daily Morning Notes (her ask, December 28, 2026): 1 month, arrows, tap a day to open its ideas
  function calendar(box, days, open) {
    const byDate = {}; days.forEach((d) => { byDate[d.date] = d; });
    const first = days[days.length - 1].date.slice(0, 7), last = iso().slice(0, 7);
    let month = open.date.slice(0, 7);
    const shift = (k, n) => { const [y, m] = k.split("-").map(Number), t = new Date(y, m - 1 + n, 1, 12); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0"); };
    const draw = () => {
      const [y, m] = month.split("-").map(Number), lead = new Date(y, m - 1, 1, 12).getDay(), many = new Date(y, m, 0, 12).getDate();
      let cells = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<span class="dow">${d}</span>`).join("") + "<span></span>".repeat(lead);
      for (let d = 1; d <= many; d++) {
        const k = month + "-" + String(d).padStart(2, "0"), c = "day" + (k === iso() ? " istoday" : "") + (k === open.date ? " current" : "");
        cells += byDate[k] ? `<a class="${c}" href="${dayUrl(byDate[k])}" aria-label="${nice(k, true)}"${k === open.date ? ' aria-current="date"' : ""}>${d}</a>` : `<span class="${c}">${d}</span>`;
      }
      box.innerHTML = `<div class="calnav"><button type="button" data-go="-1" aria-label="Earlier month"${month <= first ? " disabled" : ""}>${ic("arrow-left")}</button><h3 aria-live="polite">${asDate(month + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3><button type="button" data-go="1" aria-label="Later month"${month >= last ? " disabled" : ""}>${ic("arrow-right")}</button></div><div class="calgrid">${cells}</div><p class="calhint">Tap a day to see its 5 ideas.</p>`;
      icons();
    };
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (!b) return; const go = b.dataset.go; month = shift(month, +go); draw(); const same = box.querySelector(`[data-go="${go}"]`); if (!same.disabled) same.focus({ preventScroll: true }); });
    draw();
  }

  // Test page only: compare the card colors. The choice stays while she moves around.
  function looks() {
    const all = [["light", "Light"], ["black", "Black"], ["wide", "Black and wide"]], asked = new URLSearchParams(location.search).get("look");
    let now = asked; try { now = asked || localStorage.getItem("cs-look"); } catch {}
    const bar = document.querySelector(".test");
    const set = (k) => {
      document.body.classList.toggle("black", k !== "light"); document.body.classList.toggle("wide", k === "wide");
      try { localStorage.setItem("cs-look", k); } catch {}
      bar.innerHTML = `Test page. Card color: ${all.map((l) => `<button type="button" data-look="${l[0]}" aria-pressed="${l[0] === k}">${l[1]}</button>`).join("")}`;
    };
    bar.addEventListener("click", (e) => { const b = e.target.closest("[data-look]"); if (b) set(b.dataset.look); });
    set(all.some((l) => l[0] === now) ? now : "light");
  }

  // The feed: 1 day in full, then the calendar with every other day
  function feed(days) {
    const want = new URLSearchParams(location.search).get("d"), day = days.find((d) => d.date === want) || days[0], latest = day === days[0];
    looks();
    $("sub").textContent = nice(day.date, true);
    $("title").textContent = dayName(day).replace("ideas", day.ideas.length + " ideas");
    document.title = dayName(day) + " · Curious Stoic";
    $("cards").innerHTML = day.ideas.map(card).join("");
    if (!latest) { $("back").href = "feed.html"; $("backname").textContent = dayName(days[0]); }
    const before = days[days.indexOf(day) + 1];
    $("earlier").innerHTML = `<div class="dayhead"><h2>${latest ? "Earlier days" : "More days"}</h2></div>${before ? `<div class="rows">${dayRow(before)}</div>` : ""}<section class="cal" id="cal" aria-label="Calendar"></section>`;
    calendar($("cal"), days, day);
    if (location.hash) setTimeout(() => { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }, 60);
    return day;
  }

  // Today's picture, its story and its map: the same picture, and the same rule, as every app
  function picture(days, on) {
    const get = (f) => fetch("/notes/data/" + f, { cache: "no-cache" }).then((r) => r.json());
    get("wallpapers.json").then((all) => {
      const keys = Object.keys(all).sort(), day = on && all[on] ? on : keys.filter((d) => d <= iso()).pop() || keys[keys.length - 1], p = all[day];
      if (!p) return;
      $("hero").style.backgroundImage = `url("${p.url}")`;
      if (!$("pic")) return;
      return get("pictures.json").catch(() => ({})).then((w) => {
        const a = (w && w[day]) || {}, place = a.place || (p.credit || "").replace(/\s*\([^()]*©[^()]*\)\s*$/, ""), by = /\(([^()]*©[^()]*)\)\s*$/.exec(p.credit || "");
        const where = a.map || (days.find((d) => d.date === day) || {}).map;
        $("pic").innerHTML = `<div class="say"><p class="k">${dot("image")}<span><b>${on && on !== iso() ? "The picture of the day" : "Today's picture"}</b>${esc(place)}</span></p><h2>${esc(a.title || p.title)}</h2>${a.text ? `<p>${esc(a.text)}</p>` : ""}${by ? `<p class="from">Picture ${esc(by[1])}</p>` : ""}</div><div id="where"></div>`;
        $("pic").hidden = false; icons();
        if (where && window.CuriousMap) { window.CuriousMap($("where"), where); if (matchMedia("(min-width: 760px)").matches) $("where").querySelector("details").open = true; }
        else $("pic").classList.add("nomap");
      });
    }).catch(() => {});
  }

  // The idea page: an essay (essays/<id>.json: { essay: [text | {h} | {q, by} | {v}], library: [[app, topic id, title]], sources: [[text, link]] })
  async function ideaPage(days) {
    const id = new URLSearchParams(location.search).get("i"), day = days.find((d) => d.ideas.some((i) => i.id === id));
    if (!day) { $("title").textContent = "This idea is not here"; $("idea").innerHTML = '<article class="essay" style="--hue:#0f6cbd"><p>The link may be old. The newest ideas are in the feed.</p><div class="btns"><a class="btn full" href="feed.html">See the newest ideas</a></div></article>'; return; }
    const n = day.ideas.findIndex((i) => i.id === id), i = day.ideas[n], a = APPS[i.app], next = day.ideas[n + 1];
    const e = await fetch("essays/" + encodeURIComponent(i.id) + ".json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      || { essay: [i.text[0], { v: 1 }, ...i.text.slice(1), i.try], library: [[i.app, i.open, i.topic]], sources: [[i.from, i.link]] };
    const part = (b) => typeof b === "string" ? `<p>${esc(b)}</p>` : b.h ? `<h2>${esc(b.h)}</h2>` : b.q ? `<blockquote>${esc(b.q)}${b.by ? `<cite>${esc(b.by)}</cite>` : ""}</blockquote>` : b.v ? visual(i) : "";
    const words = e.essay.map((b) => (typeof b === "string" ? b : b.q || "")).join(" ").split(/\s+/).length;
    $("back").href = dayUrl(day); $("backname").textContent = dayName(day);
    document.title = i.title + " · Curious Stoic";
    document.body.style.setProperty("--hue", a.c);
    $("title").textContent = i.title;
    $("sub").textContent = `${nice(day.date, true)} · ${Math.max(1, Math.round(words / 200))} min read`;
    $("idea").innerHTML = `<article class="essay"><p class="lead">${esc(i.line)}</p>${e.essay.map(part).join("")}
      <p class="three3"><span>Remember it in 3 words</span>${i.remember.map((r) => `<b>${esc(r[0])}</b>`).join("")}</p>
      <div class="deep"><h2>From my library</h2><p>This essay draws on these topics. Open one to go deeper.</p>
        <div class="lib">${e.library.map((l) => { const p = APPS[l[0]]; return `<a href="/${l[0]}/#/t/${encodeURIComponent(l[1])}" style="--hue:${p.c}">${dot(p.icon)}<span><b>${esc(l[2])}</b>${esc(p.name)} · ${p.open ? "Open to everyone" : "Opens with a key from me"}</span>${ic("arrow-right")}</a>`; }).join("")}</div>
        <p class="from"><b>Sources</b>${e.sources.map((s) => `<span>${s[1] ? `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>` : esc(s[0])}</span>`).join("")}${i.app === "womens-health" ? "<span>This is general education, not medical advice.</span>" : ""}</p>
        <div class="btns"><button class="btn" id="share" type="button">${ic("share")}<span>Share this essay</span></button></div></div></article>
      <a class="nexti" href="${next ? url(next) : dayUrl(day)}" ${next ? hue(next) : ""}>${next ? dot(APPS[next.app].icon) : ""}<span>${next ? "Next from this day" : "That was the last one of the day"}<b>${next ? esc(next.title) : "Back to " + dayName(day).replace("Today", "today").replace("Yesterday", "yesterday")}</b></span>${ic("arrow-right")}</a>`;
    $("share").addEventListener("click", async () => {
      const say = (t) => { $("share").querySelector("span").textContent = t; };
      try { if (navigator.share) await navigator.share({ title: i.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); say("Link copied"); } }
      catch (err) { if (err.name !== "AbortError") say("Copy the link from the address bar"); }
    });
  }

  const page = document.body.dataset.page;
  if (page === "meet") { picture([]); return; }
  fetch("feed.json", { cache: "no-cache" }).then((r) => r.json()).then((f) => {
    const all = f.days.slice().sort((a, b) => (a.date < b.date ? 1 : -1)), past = all.filter((d) => d.date <= iso()), days = past.length ? past : all;
    let on = null;                                          // the day being read; the homepage always has today's picture
    if (page === "home") home(days);
    else if (page === "feed") { const want = new URLSearchParams(location.search).get("d"); feed(days); if (days.some((d) => d.date === want)) on = want; }
    else { const id = new URLSearchParams(location.search).get("i"), d = all.find((x) => x.ideas.some((i) => i.id === id)); on = d && d.date; ideaPage(all).then(icons); }
    if (on && on !== iso()) document.querySelectorAll("[data-cs-picture]").forEach((b) => b.remove());
    icons(); picture(all, on);
  }).catch(() => { picture([]); ($("teaser") || $("cards") || $("idea")).innerHTML = "<p>The ideas could not load. Please try again in a moment.</p>"; });
})();
