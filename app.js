(function () {
  "use strict";

  var WA_NUMBER = "201159722749";
  var BASE = 900;        // callout / minimum
  var PER_ROOM = 700;    // handling per room
  var PER_KM = 35;       // transport per km
  var PER_FLOOR = 150;   // above 4th floor, no lift

  function money(n) { return Math.round(n).toLocaleString("en-US"); }
  function waLink(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  var form = document.getElementById("calcForm");
  var chips = document.querySelectorAll("#roomsChips .chip");
  var inKm = document.getElementById("fKm");
  var inFloor = document.getElementById("fFloor");
  var inName = document.getElementById("fName");
  var inPhone = document.getElementById("fPhone");
  var outTotal = document.getElementById("fTotal");
  var outBreak = document.getElementById("fBreak");
  var rooms = 2;

  var extras = [
    { el: document.getElementById("aPack"), name: "تغليف كامل", perRoom: true, amount: 800 },
    { el: document.getElementById("aFix"), name: "فك وتركيب", amount: 1500 },
    { el: document.getElementById("aStore"), name: "تخزين شهر", amount: 1000 },
    { el: document.getElementById("aPiano"), name: "بيانو / خزنة", amount: 2500 }
  ];

  function compute() {
    var km = Math.max(1, Math.min(900, Number(inKm.value) || 0));
    var floor = Math.max(0, Math.min(20, Number(inFloor.value) || 0));
    var floorCost = floor > 4 ? (floor - 4) * PER_FLOOR : 0;
    var roomCost = rooms * PER_ROOM;
    var kmCost = km * PER_KM;
    var lines = [
      { label: "أساسي + عربية (" + rooms + " أوض)", value: BASE + roomCost },
      { label: "المسافة " + km + " كم", value: kmCost }
    ];
    if (floorCost > 0) lines.push({ label: "أدوار من غير أسانسير", value: floorCost });

    var extraTotal = 0;
    extras.forEach(function (x) {
      if (!x.el.checked) return;
      var v = x.perRoom ? x.amount * rooms : x.amount;
      extraTotal += v;
      lines.push({ label: x.name + (x.perRoom ? " (" + rooms + " أوض)" : ""), value: v });
    });

    var total = BASE + roomCost + kmCost + floorCost + extraTotal;
    return { rooms: rooms, km: km, floor: floor, lines: lines, total: total };
  }

  function update() {
    var r = compute();
    outTotal.textContent = money(r.total) + " ج.م";
    outBreak.innerHTML = r.lines.map(function (l) {
      return "<li><span>" + l.label + "</span><span>" + money(l.value) + " ج.م</span></li>";
    }).join("");
  }

  Array.prototype.forEach.call(chips, function (c) {
    c.addEventListener("click", function () {
      rooms = Number(c.getAttribute("data-rooms"));
      Array.prototype.forEach.call(chips, function (o) { o.classList.toggle("is-on", o === c); });
      update();
    });
  });

  [inKm, inFloor].forEach(function (el) {
    el.addEventListener("input", update);
    el.addEventListener("change", update);
  });
  extras.forEach(function (x) { x.el.addEventListener("change", update); });

  update();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var r = compute();
    var name = (inName.value || "").trim();
    var phone = (inPhone.value || "").trim();
    if (!name) { inName.focus(); return; }
    var picked = extras.filter(function (x) { return x.el.checked; })
      .map(function (x) { return x.name; });
    var lines = [
      "مرحبًا نقلة،",
      "عايز أحجز نقلة أثاث.",
      "",
      "عدد الأوض: " + r.rooms,
      "المسافة: " + r.km + " كم",
      "الدور: " + r.floor + (r.floor > 4 ? " (من غير أسانسير)" : ""),
      "الإضافات: " + (picked.length ? picked.join("، ") : "بدون"),
      "السعر التقديري: " + money(r.total) + " ج.م",
      "",
      "الاسم: " + name,
      "الموبايل: " + (phone || "—")
    ];
    window.open(waLink(lines.join("\n")), "_blank", "noopener");
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-wa]"), function (el) {
    el.setAttribute("href", waLink("مرحبًا نقلة، عايز أعرف تفاصيل أكتر عن النقل والتغليف وأسعاره."));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(document.querySelectorAll(".sec, .trust, .svc, .shot, .steps li"), function (t) {
      t.classList.add("reveal"); io.observe(t);
    });
  }

  /* ---------- motion: stagger reveal, count-up, price pulse ---------- */
  (function () {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    Array.prototype.forEach.call(
      document.querySelectorAll(".cards,.trust-in,.gallery,.steps,.svc-grid,.grid-products,.rows,.chips,.faq"),
      function (g) {
        Array.prototype.forEach.call(g.children, function (c, i) {
          c.style.setProperty("--d", Math.min(i * 80, 480) + "ms");
        });
      }
    );

    function animate(el) {
      var box = el.querySelector("bdi") || el;
      var m = (box.textContent || "").trim().match(/^([0-9,]{1,12})(\s*\+)?$/);
      if (!m) return;
      var target = Number(m[1].replace(/,/g, ""));
      if (!isFinite(target) || target <= 0) return;
      var suffix = m[2] ? "+" : "";
      if (reduce) { box.textContent = target.toLocaleString("en-US") + suffix; return; }
      var t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / 1000);
        var e = 1 - Math.pow(1 - p, 3);
        box.textContent = Math.round(target * e).toLocaleString("en-US") + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    var counters = document.querySelectorAll(".trust-item b,.price span,.svc-price b");
    if ("IntersectionObserver" in window && counters.length) {
      var cio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { animate(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      Array.prototype.forEach.call(counters, function (c) { cio.observe(c); });
    }

    function pulse(el) {
      if (!el || reduce) return;
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    }
    var total = document.getElementById("fTotal") || document.getElementById("fPrice");
    if (total && !reduce && window.MutationObserver) {
      new MutationObserver(function () { pulse(total); })
        .observe(total, { childList: true, characterData: true, subtree: true });
    }
  })();

  /* slider output */
  (function () {
    var k = document.getElementById("fKm"), out = document.getElementById("fKmOut");
    if (k && out) {
      var sync = function () { out.textContent = k.value; };
      k.addEventListener("input", sync);
      sync();
    }
  })();
})();
