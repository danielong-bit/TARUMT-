const RAD = 180 / Math.PI, ARRIVAL_RADIUS = 3, GUIDE_MINI = { l: -302, r: 127, n: -137, s: 131 }, region = (x) => x >= 133 ? "east" : "west", guidingStops = [
 ["Gate 1", "Gate 1", "Main entrance"], ["Bayu Walk", "TAR UMT Arena", "Arena colonnade"], ["Yum Yum", "Yum Yum \xB7 Block L", "Block L cafeteria"],
 ["Library", "Library", "i CHILL \xB7 Sunnydae \xB7 Level G"], ["DTAR", "DTAR \xB7 Block T", "Main Hall"], ["Red Bricks", "Red Bricks \xB7 Block G", "Block G"],
 ["Gate 3", "Gate 3 \xB7 Red Bricks", "West entrance"], ["Taman Melati", "Taman Melati covered approach", "LRT-side walkway"], ["Hostels", "TAR UMT Hostel", "Exterior only"],
 ["Casuarina Caf\xE9", "Casuarina Caf\xE9 \xB7 SC", "Block SC"], ["SE004", "SE004 \xB7 Architecture Gallery", "Architecture gallery"], ["FAFB", "FAFB \xB7 SA", "Block SA breezeway"],
 ["VTAR", "VTAR Institute", "South-east campus"], ["Gate 7", "Gate 7", "East entrance"]
];
function projectPoint(x, z) { return [x - GUIDE_MINI.l, z - GUIDE_MINI.n]; }
function mapHeading(yaw) { return -yaw * RAD; }
function guideLandmarks(landmarks, places = guidingStops) {
 const names = new Map(landmarks.map(({ name, p }) => [name, p]));
 return places.flatMap(([label, name, detail], id) => names.get(name)?.length === 2 ? [{ id, label, detail, p: names.get(name) }] : []);
}
function nearestGuideStop(places, x, z, area = region(x), footY, supportId) {
 let best = null, nearby = null; for (const stop of places) {
  if (region(stop.p[0]) !== area) continue; const dot = Math.hypot(x - stop.p[0], z - stop.p[1]); let visit = null, visitDistance = 1 / 0, siteDistance = dot; for (const node of stop.visits ?? []) {
   const d = Math.hypot(x - node.x, z - node.z); siteDistance = Math.min(siteDistance, d); const level = node.guideY ?? node.y;
   Number.isFinite(footY) && Number.isFinite(level) && Math.abs(footY - level) > 0.26 && !(supportId && supportId === node.supportId) || d < visitDistance && (visitDistance = d, visit = node);
  }
  (!best || siteDistance < best.d) && (best = { s: stop, d: siteDistance, visit, visitDistance }); const distance = Math.min(dot, visitDistance);
  distance < ARRIVAL_RADIUS && (!nearby || distance < nearby.d || distance === nearby.d && visitDistance < nearby.visitDistance) && (nearby = { s: stop, d: distance, visit, visitDistance });
 }
 return nearby ?? best;
}
function closeToGuidePin(places, x, z, area = region(x)) { return places.some((stop) => region(stop.p[0]) === area && Math.hypot(x - stop.p[0], z - stop.p[1]) < 14); }
const frames = { west: [-28, -23, 492, 375], east: [400, -23, 292, 375] }, glyph = "M 0 -12 L 8 8 L 0 4 L -8 8 Z", ring = "M0 -15a15 15 0 1 1 0 30a15 15 0 1 1 0 -30", headings = [0, 3, -3, 6, -6, 9, -9, 12, -12, 14, -14, 16, -16].flatMap((u) => [16, 18, 20].map((r) => [u, +(6 + Math.sqrt(r * r - u * u)).toFixed(2)]));
headings.push([0, -15], [0, -12], [6, -13], [-6, -13], [12, -10], [-12, -10]);
function guideMarker(places, x, z, yaw, area = region(x)) {
 const c = Math.cos(yaw), s = Math.sin(yaw), pins = [], clear = 10.5;
 for (const { p } of places) { const dx = p[0] - x, dz = p[1] - z; region(p[0]) !== area || dx * dx + dz * dz > 1600 || pins.push([c * dx - s * dz, -s * dx - c * dz]); }
 if (!closeToGuidePin(places, x, z, area)) {
  let tip = 12; for (const [u2, v2] of pins) v2 > 0 && Math.abs(u2) < clear && (tip = Math.min(tip, v2 - Math.sqrt(clear * clear - u2 * u2))); if (tip === 12) return { halo: !1, d: glyph };
  const cut = 12 - tip, back = +(8 + cut * 0.55).toFixed(2);
    return { halo: !1, d: `M 0 ${-tip.toFixed(2)} L 8 ${back} L 0 ${+(4 + cut * 0.25).toFixed(2)} L -8 ${back} Z` };
 }
 const [l, t, w, h] = frames[area], [mx, my] = projectPoint(x, z);
 function inside(u2, v2) { const a = mx + c * u2 - s * v2, b = my - s * u2 - c * v2; return a > l + 1.2 && a < l + w - 1.2 && b > t + 1.2 && b < t + h - 1.2; }
 const [u, v] = headings.find(([u2, v2]) => inside(u2, v2) && inside(u2 - 4, v2 - 6) && inside(u2 + 4, v2 - 6) && pins.every(([a, b]) => {
  const dx = Math.abs(a - u2), dy = b - v2, f = Math.min(1, Math.max(0, (4 * dx - 6 * dy) / 52)); return Math.hypot(dx - 4 * f, dy + 6 * f) >= clear;
 })) ?? headings[0];
  return { halo: !0, d: `${ring} M ${u - 4} ${6 - v} L ${u} ${-v} L ${u + 4} ${6 - v}` };
}
function escapePath(points) { return points.map(([x, z], i) => [i ? "L" : "M", ...projectPoint(x, z).map((v) => v.toFixed(1))].join(" ")).join(" "); }
function mountGuide({ dialog, svg, list, reader, field, stops, paths, onClose, onResume, regionButtons = [], travel, onArrive }) {
 const ns = "http://www.w3.org/2000/svg", groups = [], dom = (tag, cls, text) => {
  const e = document.createElement(tag); return cls && (e.className = cls), text && (e.textContent = text), e;
 }, add = (tag, attrs) => {
  const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return svg.append(e), e;
 }, permitted = travel?.nodes.filter((node) => travel.ready(node.key)) ?? [], places = stops.map((s) => ({ ...s, visits: [] })); let next = places.reduce((n, s) => Math.max(n, s.id + 1), 0);
 for (const node of permitted) {
  let stop = places.find((s) => s.label === node.site); stop || (stop = { id: next++, label: node.site, detail: node.detail, p: [node.x, node.z], visits: [] }, places.push(stop));
  const guideY = field?.at(node.x, node.z).find((s) => s.id === node.supportId)?.y; stop.visits.push(Number.isFinite(guideY) ? { ...node, guideY } : node);
 }
 places.sort((a, b) => +(region(a.p[0]) === "east") - +(region(b.p[0]) === "east")), places.forEach((s, i) => s.id = i);
 const hasEast = places.some((s) => region(s.p[0]) === "east"), head = dialog.querySelector("header"), regions = dialog.querySelector(".guide-regions"), note = dialog.querySelector(".guide-note"), top = dom("div", "guide-top"), body = dom("div", "guide-body"), mapPane = dom("div", "guide-map-pane"), notice = dom("p", "guide-notice"), last = dom("button", "guide-return", "Return to last spot");
 last.type = "button", last.hidden = !0, last.dataset.guideReturn = "", notice.hidden = !0, notice.setAttribute("role", "status"), notice.setAttribute("aria-live", "polite");
 const relief = note.textContent.includes("Faint lines") ? " \xB7 Faint lines: game terrain" : ""; for (const btn of regionButtons)
  btn.setAttribute("aria-label", btn.textContent), btn.textContent = btn.dataset.guideRegion === "west" ? "West" : "East", btn.append(dom("span", "guide-campus-word", " Campus"));
 const disclaimer = dom("p", "guide-disclaimer", "Game map only. Not for real-world directions.");
 disclaimer.id = "guide-disclaimer", dialog.setAttribute("aria-describedby", disclaimer.id), dialog.querySelector(".guide-kicker").textContent = "TAR UMT \xB7 SETAPAK", dialog.querySelector("h2").textContent = "Campus map";
 const playerNote = dom("p", "guide-location"), bottom = dom("div", "guide-actions"); bottom.append(last, notice), top.append(head, regions, bottom), mapPane.append(svg, playerNote, note, disclaimer);
 const credits = dialog.querySelector(".guide-credits"); credits && mapPane.append(credits), body.append(mapPane, list), dialog.append(top, body); let jumped = !1, shown = "west";
 function arrive(node) {
  if (!dialog.open || jumped || !travel) return; const pose = node ? travel.jump(node.key) : travel.back();
  if (!pose) { notice.hidden = !1, notice.textContent = "That spot is unavailable. You\u2019re still in the same place."; return; }
  jumped = !0, dialog.close("travel"), onArrive?.(pose);
 }
 last.addEventListener("click", () => arrive(null)), head.querySelector("form")?.addEventListener("submit", (e) => {
  !onResume || !dialog.open || (e.preventDefault(), jumped = !0, dialog.close("resume"), onResume());
 }); for (const [kind, points] of paths) add("path", { d: escapePath(points), class: "guide-path " + kind }); for (const stop of places) {
  const [x, y] = projectPoint(...stop.p), n = stop.id + 1, dot = add("circle", { cx: x, cy: y, r: 8.1, class: "guide-stop", "aria-hidden": !0 }), t = add("text", { x, y: y + 0.5, "text-anchor": "middle", "dominant-baseline": "central", class: "guide-mark", "aria-hidden": !0 });
  t.textContent = n;
  const li = dom("li"), chip = dom("span", "guide-chip", String(n)), label = dom("b", null, stop.label), detail = dom("span", null, stop.visits[0]?.detail ?? stop.detail), text = dom("div", "guide-info"), visitRows = /* @__PURE__ */ new Map();
  text.append(label, detail), li.append(chip, text), stop.visits.length === 0 && li.append(dom("span", "guide-readonly", "Map only")); for (let i = 0; i < stop.visits.length; i++) {
   const node = stop.visits[i], btn = dom("button", "guide-go", "Teleport");
   btn.type = "button", btn.setAttribute("aria-label", "Teleport to " + node.label), btn.dataset.guideTravel = node.key, btn.addEventListener("click", () => arrive(node));
   const highlight = (on) => { dot.classList.toggle("active", on), t.classList.toggle("active", on); };
   btn.addEventListener("focus", () => highlight(!0)), btn.addEventListener("blur", () => highlight(!1)), btn.addEventListener("mouseenter", () => highlight(!0)), btn.addEventListener("mouseleave", () => highlight(btn === document.activeElement));
   let visitText = text;
   if (i > 0) { const extra = dom("div", "guide-info guide-upper"); extra.append(dom("b", null, node.label), dom("span", null, node.detail)), li.append(extra), visitText = extra; }
   visitRows.set(node.key, { text: visitText, button: btn }), li.append(btn);
  }
  list.append(li), groups.push({ stop, li, dot, t, visitRows });
 }
 const arrow = add("path", { d: glyph, class: "guide-you", "aria-hidden": !0 }); groups.length && svg.insertBefore(arrow, groups[0].dot);
 function render() {
  const [x, z, yaw, footY, supportId] = reader(), [mx, my] = projectPoint(x, z), area = region(x);
  arrow.setAttribute("transform", "translate(" + mx + " " + my + ") rotate(" + mapHeading(yaw) + ")"), arrow.style.display = area === shown ? "" : "none";
  const marker = guideMarker(places, x, z, yaw, area); arrow.classList.toggle("guide-you-halo", marker.halo), arrow.setAttribute("d", marker.d);
  const nearest = nearestGuideStop(places, x, z, area, footY, supportId), side = area === "east" ? "East" : "West", visit = nearest?.visitDistance < ARRIVAL_RADIUS ? nearest.visit?.label : null, prefix = (nearest?.s.label ?? "") + " \xB7 ", detail = visit && visit !== nearest.s.label ? " \xB7 " + (visit.startsWith(prefix) ? visit.slice(prefix.length) : visit) : "", text = area !== shown ? "You\u2019re in " + side + " Campus \xB7 Off this map" : nearest && nearest.d < 45 ? "Near " + nearest.s.label + detail + " \xB7 " + side + " Campus" : "You\u2019re in " + side + " Campus";
  return note.textContent = (area === shown ? "Gold arrow: you \xB7 " : "") + "N \u2191 \xB7 Solid: roads \xB7 Dashed: walks" + relief, playerNote.textContent = text, svg.setAttribute("aria-label", "Schematic game map. " + text + "."), area === shown && nearest?.visitDistance < ARRIVAL_RADIUS ? nearest : null;
 }
 function revealArrival(nearest) {
  const group = nearest && groups.find((g) => g.stop === nearest.s); if (!group || group.li.hidden || !list.clientHeight || list.scrollHeight <= list.clientHeight) return;
  const view = list.ownerDocument.defaultView; if (!["auto", "scroll"].includes(view?.getComputedStyle(list).overflowY)) return;
  const innerTop = list.getBoundingClientRect().top + list.clientTop, gap = 5, top2 = innerTop + gap, bottom2 = innerTop + list.clientHeight - gap, row = group.visitRows.get(nearest.visit.key), action = row?.button.getBoundingClientRect(), label = (row?.text ?? group.li).getBoundingClientRect();
  let first = Math.min(label.top, action?.top ?? label.top), last2 = Math.max(label.bottom, action?.bottom ?? label.bottom);
  row && last2 - first > bottom2 - top2 && (first = action.top, last2 = action.bottom); const delta = first < top2 ? first - top2 : last2 > bottom2 ? Math.min(first - top2, last2 - bottom2) : 0;
  delta && (list.scrollTop = Math.max(0, Math.min(list.scrollHeight - list.clientHeight, list.scrollTop + delta)));
 }
 function setRegion(want) {
  shown = want === "east" && hasEast ? "east" : "west", svg.setAttribute("viewBox", frames[shown].join(" ")); for (const btn of regionButtons)
   btn.hidden = !hasEast, btn.setAttribute("aria-pressed", String(btn.dataset.guideRegion === shown));
  for (const { stop, li, dot, t } of groups)
   li.hidden = region(stop.p[0]) !== shown, dot.style.display = t.style.display = li.hidden ? "none" : "";
  return list.scrollTop = 0, dialog.scrollTop = 0, body.scrollTop = 0, render();
 }
 for (const btn of regionButtons) btn.addEventListener("click", () => { const want = btn.dataset.guideRegion; want !== shown && revealArrival(setRegion(want)); });
 return dialog.addEventListener("close", () => {
  !jumped && !dialog.open && onClose?.();
 }), { open() {
  if (dialog.open) return; jumped = !1, notice.hidden = !0, notice.textContent = "", last.hidden = !travel?.hasPrevious(); const nearest = setRegion(region(reader()[0]));
  dialog.showModal(), dialog.scrollTop = list.scrollTop = body.scrollTop = 0, revealArrival(nearest);
 }, render };
}
export { GUIDE_MINI, closeToGuidePin, escapePath, guideLandmarks, guideMarker, guidingStops, mapHeading, mountGuide, nearestGuideStop, projectPoint };
