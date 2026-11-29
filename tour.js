/* Welcome tour (home page only): a "Marcus" cursor greets first-time visitors, then plays through
   5 stops in the hero and the sidebar, with a note about what visitors will find at each one.
   It only points; it never opens a page or sends anything. Visitors can pause, step or skip.
   Replay: the button beside the theme button, or add  ?tour  to the end of the address.
   To change the words or the stops, edit GREETING and STOPS below. Prices are typed here, so
   update them if the Pricing page changes. */
(function () {
  "use strict";
  var KEY = "mwsTour";

  /* the film counts come from films.js, so they stay correct when you add films */
  function films(re, one, many) {
    var n = (window.SITE_FILMS || []).filter(function (f) { return re.test(f[2]); }).length;
    return (n > 1 ? n + " " : "") + (n === 1 ? one : many);
  }

  var GREETING = { title: "Hi! I’m Marcus.", text: "Welcome to my website." };
  var STOPS = [
    { at: "#hero .s-promise", title: "Our promise to you", text: "What you can expect:",
      list: ["Pay only after you approve", "2–3 revision rounds included", "Typical delivery in 3–5 days"] },
    { at: '#hero .s-btns a[href="#work"]', title: "Watch the films", text: "This takes you to our recent work, where you can:",
      list: ["Swipe through our latest films", "Tap one to watch it"] },
    { at: '#sb .sb-nav a[href="portfolio.html"]', side: true, title: "Portfolio", text: "Inside, you’ll see:",
      list: function () {
        return [films(/highlight/i, "highlight film", "highlight films") + " of the full wedding day",
                films(/teaser/i, "short teaser", "short teasers") + " made for social media",
                "Filters, and a player to watch any film"];
      } },
    { at: '#sb .sb-nav a[href="pricing.html"]', side: true, title: "Pricing", text: "Inside, you’ll see:",
      list: ["Teasers from $85, highlight films from $200", "Ceremony and speeches films from $180 each",
             "Packages, and an estimate that updates as you choose"] },
    { at: '#hero .s-btns a[href="contact.html"]', title: "Start your brief", text: "When you’re ready:",
      list: ["Fill in a short form about your project", "We reply within a day with price and timing",
             "Or ask for a 30–60 second test edit (small fee)"] }
  ];

  var D = document,
      force = /[?&]tour\b/.test(location.search),
      reduce = matchMedia("(prefers-reduced-motion:reduce)"),
      drawerMode = matchMedia("(max-width:1023.98px)");   /* same breakpoint as sidebar.css */

  /* ---------- who sees it: first visit only ---------- */
  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } }  /* can't remember = don't auto-start */
  function remember() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }

  if (!window.HTMLDialogElement || !D.getElementById("hero")) return;

  var active = false;
  var drawerOpen = function () { var s = D.getElementById("sb"); return !!s && s.classList.contains("drawer-open"); };

  /* ---------- replay button, beside the theme button in the sidebar / menu ---------- */
  (function () {
    var theme = D.getElementById("sbTheme"); if (!theme) return;
    var b = D.createElement("button");
    b.type = "button"; b.className = "sb-btn tr-replay";
    b.setAttribute("aria-label", "Replay tour");
    b.setAttribute("data-tip", "Replay tour"); b.setAttribute("data-tip-always", "");
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M5 3.5v4h4M10.3 9l5 3-5 3z"/></svg>';
    theme.insertAdjacentElement("afterend", b);
    var busy = false;
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      if (active || busy) return;
      busy = true;
      var tip = D.querySelector(".sb-tip"); if (tip) tip.classList.remove("on");
      var wait = 0;
      if (drawerOpen()) { D.getElementById("sbClose").click(); wait = 480; }
      b.blur();
      setTimeout(function () { scrollTo({ top: 0, behavior: "instant" }); busy = false; start(); }, wait);
    });
  })();


  function whenVisible(fn) {
    if (D.prerendering) { D.addEventListener("prerenderingchange", function () { whenVisible(fn); }, { once: true }); return; }
    if (D.hidden) { D.addEventListener("visibilitychange", function () { whenVisible(fn); }, { once: true }); return; }
    fn();
  }
  /* auto-start: first visit only, and not when someone arrives at a specific section */
  if (force || (!seen() && !location.hash)) whenVisible(function () {
    setTimeout(function () {
      /* don't interrupt someone who has already started browsing */
      if (active || D.querySelector("dialog[open]") || drawerOpen()) return;
      if (!force && scrollY > 150) return;
      start();
    }, 1400);   /* lets the hero finish its entrance */
  });

  function start() {
    var steps = STOPS.filter(function (s) { return D.querySelector(s.at); });
    if (active || !steps.length) return;
    active = true;
    remember();

    var dlg = D.createElement("dialog");
    dlg.className = "tr";
    dlg.setAttribute("aria-label", "Website tour");
    dlg.innerHTML =
      '<div class="tr-spot" aria-hidden="true"></div>' +
      '<div class="tr-card" tabindex="-1">' +
        '<div class="tr-bar" aria-hidden="true"><i></i></div>' +
        '<div aria-live="polite"><p class="tr-title"></p><p class="tr-text"></p><ul class="tr-list"></ul></div>' +
        '<div class="tr-row"><button type="button" class="tr-skip">Skip</button><span class="tr-count"></span>' +
        '<button type="button" class="tr-ico tr-back" aria-label="Previous stop"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<button type="button" class="tr-ico tr-play"></button>' +
        '<button type="button" class="tr-next"></button></div>' +
      '</div>' +
      '<div class="tr-cur" aria-hidden="true"><i class="tr-ripple"></i>' +
        '<svg viewBox="0 0 24 24"><path d="M3 2l7.2 19 2.6-7.9 7.9-2.6z"/></svg><span>Marcus</span></div>';
    D.body.appendChild(dlg);

    var q = function (s) { return dlg.querySelector(s); },
        spot = q(".tr-spot"), card = q(".tr-card"), cur = q(".tr-cur"),
        bSkip = q(".tr-skip"), bBack = q(".tr-back"), bPlay = q(".tr-play"), bNext = q(".tr-next"), bar = q(".tr-bar i"),
        i = -1, run = 0, ready = false, over = false, raf = 0, last = "",
        paused = false, spent = 0, dur = 4500, tick = performance.now(),
        before = D.activeElement;

    var sleep = function (ms) { return new Promise(function (ok) { setTimeout(ok, reduce.matches ? 30 : ms); }); };
    var clamp = function (v, a, b) { return Math.max(a, Math.min(v, Math.max(a, b))); };

    function point(x, y) { cur.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)"; }
    function pointAt(el) { var r = el.getBoundingClientRect(); point(r.left + Math.min(r.width * .72, r.width - 12), r.top + r.height * .62); }

    function fill(item, count, next) {
      var items = typeof item.list === "function" ? item.list() : item.list || [], ul = q(".tr-list");
      q(".tr-title").textContent = item.title;
      q(".tr-text").textContent = item.text;
      ul.textContent = "";
      items.forEach(function (t) { var li = D.createElement("li"); li.textContent = t; ul.appendChild(li); });
      ul.hidden = !items.length;
      q(".tr-count").textContent = count;
      bNext.textContent = next;
      /* reading time grows with the amount of text */
      var words = [item.title, item.text].concat(items).join(" ").split(/\s+/).length;
      dur = Math.max(4500, Math.min(9000, 2200 + words * 270));
      spent = 0; bar.style.transform = "scaleX(0)";
    }
    function setPaused(p) {
      paused = p;
      bPlay.setAttribute("aria-label", p ? "Play tour" : "Pause tour");
      bPlay.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (p ? "M8 5l11 7-11 7z" : "M8.5 5v14M15.5 5v14") + '"/></svg>';
    }
    function showCard() { card.classList.add("on"); ready = true; if (!card.contains(D.activeElement)) card.focus({ preventScroll: true }); }
    function hideCard() { card.classList.remove("on"); ready = false; }

    /* ---------- greeting ---------- */
    function greetPlace() {
      var h = D.getElementById("hero").getBoundingClientRect(), wide = innerWidth >= 900;
      var x = clamp(wide ? h.left + h.width * .62 : innerWidth * .5, 12, innerWidth - 90),
          y = clamp(wide ? h.top + h.height * .36 : h.top + 105, 60, innerHeight * .6);
      point(x, y);
      var w = card.offsetWidth, ch = card.offsetHeight;
      card.style.left = clamp(x - w * .35, 12, innerWidth - w - 12) + "px";
      card.style.top = clamp(y + 58, 12, innerHeight - ch - 12) + "px";
    }
    async function greet() {
      var me = ++run;
      card.classList.add("tr-hello");
      fill(GREETING, "", "Start");
      bBack.hidden = true;
      point(innerWidth + 40, innerHeight * .85);
      cur.getBoundingClientRect();               /* so the first move is animated */
      cur.classList.add("on");
      greetPlace();
      await sleep(1100);
      if (over || me !== run) return;
      showCard();
    }

    /* ---------- stops ---------- */
    function scrollFor(el) {
      var r = el.getBoundingClientRect(), top = r.top + scrollY, h = innerHeight,
          room = innerWidth < 600 ? card.offsetHeight + 40 : 40;
      var y = h < 560 ? top - 88                 /* short screens: target near the top, note below it */
            : top + r.height + 20 <= h - room ? 0 : top + r.height / 2 - (h - room) * .55;
      y = clamp(Math.round(y), 0, D.documentElement.scrollHeight - h);
      if (Math.abs(y - scrollY) > 2) scrollTo({ top: y, behavior: reduce.matches ? "instant" : "smooth" });
    }
    /* wait until an element stops moving (page scroll, menu sliding in) */
    function settle(el) {
      return new Promise(function (ok) {
        var prev = "", same = 0, t0 = performance.now();
        (function look() {
          var r = el.getBoundingClientRect(), now = Math.round(r.left) + "," + Math.round(r.top);
          same = now === prev ? same + 1 : 0; prev = now;
          if (same >= 8 || performance.now() - t0 > 1600) ok(); else requestAnimationFrame(look);
        })();
      });
    }
    async function tap(el) {
      pointAt(el); await sleep(750);
      cur.classList.add("tap"); await sleep(380);
      cur.classList.remove("tap");
    }
    /* phones and tablets: the sidebar lives in a menu, so open or close it as needed */
    async function menu(want, me) {
      if (!drawerMode.matches || drawerOpen() === want) return;
      spot.classList.remove("on");
      if (want) { scrollTo({ top: 0, behavior: "instant" }); await sleep(100); }
      var b = D.getElementById(want ? "menu" : "sbClose");
      if (!b || over || me !== run) return;
      await tap(b);
      if (over || me !== run || drawerOpen() === want) return;
      b.click();
      await sleep(520);
    }

    function place() {
      var s = steps[i], el = s && D.querySelector(s.at); if (!el) return;
      var r = el.getBoundingClientRect(), pad = s.side ? 3 : 8,
          x = r.left - pad, y = r.top - pad, w = r.width + pad * 2, h = r.height + pad * 2;
      spot.style.left = x + "px"; spot.style.top = y + "px"; spot.style.width = w + "px"; spot.style.height = h + "px";
      spot.style.borderRadius = el.classList.contains("btn") ? "999px" : "14px";
      pointAt(el);

      var cw = card.offsetWidth, ch = card.offsetHeight, vw = innerWidth, vh = innerHeight, left, top;
      if (vw < 600) {                                           /* phone: dock the note, away from the target */
        left = (vw - cw) / 2;
        var low = vh - ch - 10;
        top = y + h + 6 <= low ? low : y - 6 >= ch + 10 ? 10 : low;
      } else {
        var gap = vh < 560 ? 10 : 44,
            cx = clamp(x + w / 2 - cw / 2, 12, vw - cw - 12), cy = clamp(y + h / 2 - ch / 2, 12, vh - ch - 12);
        var spots = {
          below: [cx, y + h + gap, y + h + gap + ch <= vh - 8],
          above: [cx, y - ch - 16, y - ch - 16 >= 8],
          right: [x + w + 84, cy, x + w + 84 + cw <= vw - 12]
        };
        var pick = (s.side ? ["right", "below", "above"] : ["below", "above", "right"])
              .filter(function (k) { return spots[k][2]; })[0];
        left = pick ? spots[pick][0] : vw - cw - 12;
        top = pick ? spots[pick][1] : vh - ch - 12;
      }
      card.style.left = Math.round(left) + "px"; card.style.top = Math.round(top) + "px";
    }

    async function go(n) {
      if (over) return;
      if (n >= steps.length) return end(true);
      var me = ++run, s = steps[n];
      i = n; last = "";
      hideCard();
      card.classList.remove("tr-hello");
      fill(s, (n + 1) + " / " + steps.length, n === steps.length - 1 ? "Finish" : "Next");
      bBack.hidden = n === 0;

      await menu(!!s.side, me);
      if (over || me !== run) return;
      var el = D.querySelector(s.at);
      if (s.side) {                                  /* short screens: scroll inside the sidebar only */
        var list = el.closest(".sb-nav");
        if (list && innerWidth < 600) {          /* phones: lift the item so the note fits under it */
          list.scrollTop += el.getBoundingClientRect().top - list.getBoundingClientRect().top - 30;
        } else if (list) {
          var a = el.getBoundingClientRect(), b = list.getBoundingClientRect();
          if (a.bottom > b.bottom - 6) list.scrollTop += a.bottom - b.bottom + 6;
          else if (a.top < b.top + 6) list.scrollTop -= b.top + 6 - a.top;
        }
      } else scrollFor(el);
      await settle(el);
      if (over || me !== run) return;
      place();
      spot.classList.add("on");
      await sleep(700);
      if (over || me !== run) return;
      showCard();
    }

    /* every frame: run the auto-play timer, and keep everything attached to its target */
    function follow(now) {
      raf = requestAnimationFrame(follow);
      var dt = Math.max(0, Math.min(100, (now || tick) - tick)); tick = now || tick;
      if (!ready) return;
      if (!paused && !D.hidden) {
        spent += dt;
        bar.style.transform = "scaleX(" + Math.min(1, spent / dur) + ")";
        if (spent >= dur) { go(i + 1); return; }
      }
      var el = i < 0 ? D.getElementById("hero") : D.querySelector(steps[i].at); if (!el) return;
      var r = el.getBoundingClientRect(), key = [r.left, r.top, r.width, r.height, innerWidth, innerHeight, card.offsetHeight].map(Math.round).join();
      if (key === last) return;
      var first = !last; last = key;
      if (!first) { if (i < 0) greetPlace(); else place(); }
    }

    function end(finished) {
      if (over) return;
      over = true; run++;
      active = false; cancelAnimationFrame(raf);
      drawerMode.removeEventListener("change", relayout);
      removeEventListener("pagehide", leave);
      if (drawerOpen()) { var c = D.getElementById("sbClose"); if (c) c.click(); }
      dlg.close(); dlg.remove();
      if (finished) scrollTo({ top: 0, behavior: reduce.matches ? "instant" : "smooth" });
      if (before && before !== D.body && before.focus) before.focus({ preventScroll: true });
      else if (D.activeElement && D.activeElement.blur) D.activeElement.blur();
    }
    function relayout() { if (i >= 0) go(i); }
    function leave() { end(false); }

    bSkip.addEventListener("click", function () { end(false); });
    bNext.addEventListener("click", function () { if (ready) go(i + 1); });
    bBack.addEventListener("click", function () { if (ready && i > 0) go(i - 1); });
    bPlay.addEventListener("click", function () { setPaused(!paused); });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); end(false); });
    dlg.addEventListener("close", function () { end(false); });
    dlg.addEventListener("keydown", function (e) {
      e.stopPropagation();                      /* the page's own shortcuts wait until the tour is over */
      var onButton = e.target.tagName === "BUTTON";
      if (e.key === "Escape") { e.preventDefault(); end(false); }
      else if (e.key === "ArrowRight" || (e.key === "Enter" && !onButton)) { e.preventDefault(); if (ready) go(i + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); if (ready && i > 0) go(i - 1); }
      else if (e.key === " " && !onButton) { e.preventDefault(); setPaused(!paused); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") e.preventDefault();
      else if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key)) e.preventDefault();
    });
    ["wheel", "touchmove"].forEach(function (t) { dlg.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
    drawerMode.addEventListener("change", relayout);
    addEventListener("pagehide", leave);

    dlg.showModal();
    card.focus({ preventScroll: true });
    setPaused(false);
    follow();
    greet();
  }
})();
