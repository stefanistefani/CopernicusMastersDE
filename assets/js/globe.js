/* Old-globe overview: orthographic d3 globe with hand-tinted countries, Latin sea names,
   sea creatures and a brass meridian ring. Drag to turn; buttons turn it to a place. */
{
  const svg = document.getElementById("globe");
  if (svg && window.d3 && window.topojson) {
    const d3 = window.d3, NS = "http://www.w3.org/2000/svg";
    const W = 560, H = 560, R = 262, CX = 280, CY = 280;
    const pins = window.GLOBE_PINS || [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const proj = d3.geoOrthographic().scale(R).translate([CX, CY]).clipAngle(90).rotate([-12, -30]);
    const path = d3.geoPath(proj);
    const grat = d3.geoGraticule().step([15, 15])();
    const tint = ["#e8bcb3", "#cdd9a6", "#f0d792", "#ebbd8e", "#bcd3d6", "#dcc3dd", "#d7c8a2"];

    const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); (parent || svg).appendChild(n); return n; };

    // defs: shading
    const defs = el("defs", {});
    defs.innerHTML = `
      <radialGradient id="gShade" cx="38%" cy="32%" r="75%">
        <stop offset="0" stop-color="#fff8e6" stop-opacity=".55"/>
        <stop offset=".55" stop-color="#fff8e6" stop-opacity="0"/>
        <stop offset="1" stop-color="#5a3a1c" stop-opacity=".45"/>
      </radialGradient>
      <linearGradient id="gBrass" x1="0" x2="1"><stop offset="0" stop-color="#8a6431"/><stop offset=".5" stop-color="#d7b26a"/><stop offset="1" stop-color="#7a5528"/></linearGradient>
      <linearGradient id="gWood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6b3a22"/><stop offset="1" stop-color="#3c1f12"/></linearGradient>`;

    const sea = el("path", { fill: "#eadbb0", stroke: "none" });
    const gratP = el("path", { fill: "none", stroke: "#9b8156", "stroke-width": .5, "stroke-dasharray": "2 2", opacity: .8 });
    const equator = el("path", { fill: "none", stroke: "#8a4a2c", "stroke-width": 1 });
    const gLand = el("g", {});
    const gSea = el("g", { class: "g-sea" });
    const gPins = el("g", { class: "g-pins" });
    const shade = el("path", { fill: "url(#gShade)", "pointer-events": "none" });
    const rim = el("path", { fill: "none", stroke: "#3b2a18", "stroke-width": 1.6, "pointer-events": "none" });

    // sea names (Latin, as on old globes) and creatures, drawn in ink
    const seaLabels = [
      { t: "Oceanus Atlanticus", lon: -35, lat: 22 }, { t: "Mare Pacificum", lon: -150, lat: 5 },
      { t: "Oceanus Indicus", lon: 78, lat: -18 }, { t: "Mare Pacificum", lon: 170, lat: -20 },
      { t: "Oceanus Australis", lon: 30, lat: -55 }, { t: "Mare Mediterraneum", lon: 18, lat: 35.5, small: true },
    ];
    const serpent = `<path d="M-24 4c4-8 8-8 10 0s6 8 10 0 6-8 10 0 6 8 10 0c2-4 5-6 8-4" fill="none" stroke="#3b2a18" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M24 0c3-3 7-2 8 1-2 1-4 1-6 0" fill="#7a9a8a" stroke="#3b2a18" stroke-width=".9"/><circle cx="28" cy="0" r=".9" fill="#3b2a18"/>
      <path d="M-14 0q2-6 4 0M-4 0q2-6 4 0M6 0q2-6 4 0" fill="none" stroke="#3b2a18" stroke-width=".7"/>
      <path d="M-30 9h62" stroke="#5f86a0" stroke-width=".6" stroke-dasharray="3 3"/>`;
    const whale = `<path d="M-20 2c4-9 22-11 32-3 4-3 7-5 9-3-2 1-3 3-3 5 1 2 3 4 5 5-3 0-6-1-8-3-8 7-26 8-35-1z" fill="#9db0b8" stroke="#3b2a18" stroke-width=".9"/>
      <circle cx="-13" cy="-1" r=".9" fill="#3b2a18"/><path d="M-12 -8c-2-6 2-9 0-12M-12 -8c2-5 6-6 5-10" fill="none" stroke="#5f86a0" stroke-width=".8"/>
      <path d="M-26 8h56" stroke="#5f86a0" stroke-width=".6" stroke-dasharray="3 3"/>`;
    const ship = `<path d="M-14 4h28l-5 6h-18z" fill="#8a5a3c" stroke="#3b2a18" stroke-width=".9"/><path d="M0 4v-20M-8 4v-13M8 4v-13" stroke="#3b2a18" stroke-width=".9"/>
      <path d="M0 -17q7 4 0 9q-7 -4 0 -9zM-8 -10q5 3 0 7q-5-3 0-7zM8 -10q5 3 0 7q-5-3 0-7z" fill="#f4ead2" stroke="#3b2a18" stroke-width=".7"/>
      <path d="M0 -20l5 2-5 1" fill="#6e2636"/><path d="M-20 12h40" stroke="#5f86a0" stroke-width=".6" stroke-dasharray="3 3"/>`;
    const rose = `<circle r="11" fill="none" stroke="#3b2a18" stroke-width=".7"/>${[0, 90, 180, 270].map(a => `<path transform="rotate(${a})" d="M0 0L-3 -3L0 -15L3 -3z" fill="${a % 180 ? "#f4ead2" : "#6e2636"}" stroke="#3b2a18" stroke-width=".6"/>`).join("")}
      ${[45, 135, 225, 315].map(a => `<path transform="rotate(${a})" d="M0 0L-2 -2L0 -9L2 -2z" fill="#3f5b6a" stroke="#3b2a18" stroke-width=".5"/>`).join("")}`;
    const img = n => (svg.dataset.deco || "assets/deco/") + n + ".png";
    const creatures = [
      { i: "c-octopus", w: 46, lon: -38, lat: 34 }, { i: "c-galleon", w: 42, lon: -14, lat: -36 }, { i: "c-serpent-ship", w: 52, lon: -150, lat: 28 },
      { i: "c-serpent", w: 50, lon: 78, lat: -26 }, { i: "c-ship", w: 40, lon: -118, lat: -30 }, { i: "c-tentacles", w: 50, lon: 168, lat: 12 },
      { s: rose, lon: -30, lat: 4 }, { s: rose, lon: 100, lat: -48 },
    ];
    const seaNodes = seaLabels.map(o => { const t = el("text", { class: "g-sea-l" + (o.small ? " sm" : ""), "text-anchor": "middle" }, gSea); t.textContent = o.t; return { o, n: t }; });
    const critNodes = creatures.map(o => {
      const g = el("g", {}, gSea);
      if (o.i) { const im = el("image", { href: img(o.i), x: -o.w / 2, y: -o.w / 2, width: o.w, height: o.w, preserveAspectRatio: "xMidYMid meet" }, g); }
      else g.innerHTML = o.s;
      return { o, n: g };
    });
    const pinNodes = pins.map(p => {
      const a = el("a", { href: p.href, class: "g-pin" + (p.field ? " field" : "") }, gPins);
      el("title", {}, a).textContent = p.title;
      el("circle", { r: 9, class: "halo" }, a); el("circle", { r: 5, class: "dot" }, a);
      const t = el("text", p.side === "l" ? { x: -9, y: 4, "text-anchor": "end" } : { x: 9, y: 4 }, a); t.textContent = p.name;
      return { p, n: a };
    });

    let countries = null;
    function draw() {
      sea.setAttribute("d", path({ type: "Sphere" }));
      shade.setAttribute("d", path({ type: "Sphere" }));
      rim.setAttribute("d", path({ type: "Sphere" }));
      gratP.setAttribute("d", path(grat));
      equator.setAttribute("d", path({ type: "LineString", coordinates: [[-180, 0], [-90, 0], [0, 0], [90, 0], [180, 0]] }));
      if (countries) countries.forEach(c => c.n.setAttribute("d", path(c.f) || ""));
      const r = proj.rotate(), centre = [-r[0], -r[1]];
      const place = (lon, lat) => {
        const d = d3.geoDistance([lon, lat], centre);
        if (d > 1.35) return null;
        const xy = proj([lon, lat]); return { x: xy[0], y: xy[1], k: Math.max(.35, Math.cos(d)) };
      };
      for (const s of seaNodes) { const q = place(s.o.lon, s.o.lat); s.n.style.display = q ? "" : "none"; if (q) { s.n.setAttribute("transform", `translate(${q.x} ${q.y}) scale(${q.k})`); s.n.style.opacity = q.k; } }
      for (const c of critNodes) { const q = place(c.o.lon, c.o.lat); c.n.style.display = q ? "" : "none"; if (q) { c.n.setAttribute("transform", `translate(${q.x} ${q.y}) scale(${(q.k * (c.o.i ? 1 : 1.7)).toFixed(2)})`); c.n.style.opacity = Math.min(1, q.k * 1.15); } }
      for (const p of pinNodes) { const q = place(p.p.lon, p.p.lat); p.n.style.display = q && q.k > .2 ? "" : "none"; if (q) p.n.setAttribute("transform", `translate(${q.x} ${q.y})`); }
    }

    fetch(svg.dataset.src).then(r => r.json()).then(topo => {
      const fs = window.topojson.feature(topo, topo.objects.countries).features;
      countries = fs.map((f, i) => ({ f, n: el("path", { fill: tint[i % tint.length], stroke: "#8a5a3c", "stroke-width": .6 }, gLand) }));
      draw();
    }).catch(() => { const t = el("text", { x: CX, y: CY, "text-anchor": "middle", class: "g-sea-l" }); t.textContent = "Map data could not be loaded"; });
    draw();

    // drag to rotate, gentle spin when idle
    let dragging = false, last = null, idleAt = 0;
    svg.addEventListener("pointerdown", e => { if (e.target.closest(".g-pin")) return; dragging = true; last = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId); svg.classList.add("grab"); });
    svg.addEventListener("pointermove", e => {
      if (!dragging) return;
      const k = 0.35 * (W / svg.clientWidth), r = proj.rotate();
      proj.rotate([r[0] + (e.clientX - last[0]) * k, Math.max(-70, Math.min(70, r[1] - (e.clientY - last[1]) * k))]);
      last = [e.clientX, e.clientY]; idleAt = performance.now(); draw();
    });
    const end = () => { dragging = false; svg.classList.remove("grab"); idleAt = performance.now(); };
    svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
    svg.addEventListener("pointerenter", () => { idleAt = performance.now() + 1e9; });
    svg.addEventListener("pointerleave", () => { idleAt = performance.now(); });

    let anim = null;
    function turnTo(lon, lat) {
      const from = proj.rotate(), to = [-lon, -lat * .8], it = d3.interpolate(from, to);
      if (reduce) { proj.rotate(to); draw(); return; }
      const t0 = performance.now(); anim = t => { const k = Math.min(1, (t - t0) / 1100), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; proj.rotate(it(e)); draw(); if (k >= 1) anim = null; };
      idleAt = performance.now() + 6000;
    }
    document.querySelectorAll("[data-turn]").forEach(b => b.addEventListener("click", () => { const [lo, la] = b.dataset.turn.split(",").map(Number); turnTo(lo, la); }));

    if (!reduce) {
      let prev = performance.now();
      const tick = t => {
        const dt = t - prev; prev = t;
        if (anim) anim(t);
        else if (!dragging && t - idleAt > 2500 && !document.hidden) { const r = proj.rotate(); proj.rotate([r[0] + dt * 0.006, r[1]]); draw(); }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
}
