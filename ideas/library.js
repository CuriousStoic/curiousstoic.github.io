    // The numbers on each app card come from that app's own public sneak-peek file (peek.json), read every time this
    // page opens (her ask, December 19, 2026: the cards went stale when books and topics were added). Nothing to run or
    // remember: add a book and its card is right on the next visit. If a file does not load, the words in the page stay.
    (function () {
      var BASE = "";
      var words = { booksinsights: ["book", "on", "shelf", "shelves"], music: ["chapter", "in", "area", "areas"] };
      function say(n, one, many) { return n + " " + (n === 1 ? one : many); }
      document.querySelectorAll("[data-count]").forEach(function (el) {
        var app = el.getAttribute("data-count");
        fetch(BASE + "/" + app + "/peek.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          if (!j) return;
          var groups, items = 0;
          if (app === "music") {
            groups = (j.nav || []).length;
            items = Object.keys(j.pages || {}).filter(function (k) { return /^chapter\d+$/.test(k); }).length;
          } else {
            var list = j.shelves || j.areas || []; groups = list.length;
            list.forEach(function (g) {
              if (g.topics) items += g.topics.length;
              else (g.shelves || []).forEach(function (s) { items += (s.topics || []).length; });
            });
          }
          if (!groups || !items) return;
          var w = words[app] || ["topic", "in", "area", "areas"];
          el.textContent = say(items, w[0], w[0] + "s") + " " + w[1] + " " + say(groups, w[2], w[3]);
        }).catch(function () {});
      });
    })();
(function () { var m = document.getElementById("mornings"); if (m) m.textContent = Math.floor((Date.now() - new Date(2026, 3, 21).getTime()) / 86400000) + 1 + " mornings since April 2026"; })();
