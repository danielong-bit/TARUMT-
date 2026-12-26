import {drawBusBays,drawPin,drawFootprints,pinKind,poolCenter,officialMapLandmarks} from './guide-atlas.mjs';
import {atlasTools} from './guide-map-panel.mjs';
const RAD = 180 / Math.PI, ARRIVAL_RADIUS = 3, GUIDE_MINI = { l: -302, r: 127, n: -137, s: 131 }, region = (x) => x >= 133 ? "east" : "west", guidingStops = [
  ["Gate 1", "Gate 1", ""], ["Bayu Walk", "TAR UMT Arena", ""], ["Yum Yum", "Yum Yum \xB7 Block L", "7:30–17:00"],
 ["Library", "Library", "Sunnydae · 8:00–19:00"], ["DTAR", "DTAR \xB7 Block T", ""], ["Red Bricks", "Red Bricks \xB7 Block G", "7:30–17:00"],
 ["Gate 3", "Gate 3 \xB7 Red Bricks", ""], ["Taman Melati", "Taman Melati covered approach", ""], ["Hostels", "TAR UMT Hostel", ""],
 ["Casuarina Caf\xE9", "Casuarina Caf\xE9 \xB7 SC", "7:30–17:00"], ["SE004", "SE004 \xB7 Architecture Gallery", ""], ["FAFB", "FAFB \xB7 SA", ""],
 ["VTAR", "VTAR Institute", ""], ["Gate 7", "Gate 7", ""]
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
 const c = Math.cos(yaw), s = Math.sin(yaw), px = [], pz = [], clear = 10.5, clear2 = clear * clear;
 let close = !1;
 for (let i = 0; i < places.length; i++) {
  const pt = places[i].p;
  if (region(pt[0]) !== area) continue;
  const dx = pt[0] - x, dz = pt[1] - z, d2 = dx * dx + dz * dz;
  if (d2 < 196) close = !0;
  if (d2 <= 1600) px.push(c * dx - s * dz), pz.push(-s * dx - c * dz);
 }
 if (!close) {
  let tip = 12;
  for (let i = 0; i < px.length; i++) {
   const u2 = px[i], v2 = pz[i];
   if (v2 > 0 && Math.abs(u2) < clear) { const edge = v2 - Math.sqrt(clear2 - u2 * u2); if (edge < tip) tip = edge; }
  }
  if (tip === 12) return { halo: !1, d: glyph };
  const cut = 12 - tip, back = +(8 + cut * 0.55).toFixed(2);
  return { halo: !1, d: `M 0 ${-tip.toFixed(2)} L 8 ${back} L 0 ${+(4 + cut * 0.25).toFixed(2)} L -8 ${back} Z` };
 }
 const [l, t, w, h] = frames[area], [mx, my] = projectPoint(x, z), l1 = l + 1.2, r1 = l + w - 1.2, t1 = t + 1.2, b1 = t + h - 1.2;
 const inside = (u2, v2) => { const a = mx + c * u2 - s * v2, b = my - s * u2 - c * v2; return a > l1 && a < r1 && b > t1 && b < b1; };
 let chosen = headings[0];
 for (let i = 0; i < headings.length; i++) {
  const hd = headings[i], u2 = hd[0], v2 = hd[1];
  if (!inside(u2, v2) || !inside(u2 - 4, v2 - 6) || !inside(u2 + 4, v2 - 6)) continue;
  let ok = !0;
  for (let j = 0; j < px.length; j++) {
   const dx = Math.abs(px[j] - u2), dy = pz[j] - v2, f = Math.min(1, Math.max(0, (4 * dx - 6 * dy) / 52)), ex = dx - 4 * f, ey = dy + 6 * f;
   if (ex * ex + ey * ey < clear2) { ok = !1; break; }
  }
  if (ok) { chosen = hd; break; }
 }
 const u = chosen[0], v = chosen[1];
 return { halo: !0, d: `${ring} M ${u - 4} ${6 - v} L ${u} ${-v} L ${u + 4} ${6 - v}` };
}
function escapePath(points) { return points.map(([x, z], i) => [i ? "L" : "M", ...projectPoint(x, z).map((v) => v.toFixed(1))].join(" ")).join(" "); }
function mountGuide({ highRelief=true, roads, dialog, svg, list, reader, field, stops, paths, zones=[], landmarks=[], previews={}, previewBase="", referenceUrl="", onClose, onResume, regionButtons = [], travel, onArrive }) {
 const ns = "http://www.w3.org/2000/svg", groups = [], dom = (tag, cls, text) => {
  const e = document.createElement(tag); return cls && (e.className = cls), text && (e.textContent = text), e;
 }, create = (tag, attrs) => {
  const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e;
 }, add=(tag,attrs,content)=>{const e=create(tag,attrs);if(content!==undefined)e.textContent=content;svg.append(e);return e;}, permitted = travel?.nodes.filter((node) => travel.ready(node.key)) ?? [], places = stops.map((s) => ({ ...s, visits: [] })); let next = places.reduce((n, s) => Math.max(n, s.id + 1), 0);
 for(const {name,p} of landmarks){
  if(!/^(Bus Stops|Bus Stop LRT|Fern House)/.test(name)||!p?.every(Number.isFinite)||places.some(s=>s.label===name))continue;
  places.push({id:next++,label:name,p,detail:'Game landmark · map only',visits:[]});
 }
 for(const s of officialMapLandmarks(landmarks, roads)){
  if(!places.some(p=>p.label===s.label))places.push({id:next++,...s,visits:[]});
 }
 const arenaStop=places.find(s=>s.label==='Bayu Walk');if(arenaStop)arenaStop.mapLabel='TAR UMT Arena';
 if(zones.some(z=>z.id==='club-pool')&&!places.some(s=>s.label==='Swimming Pool')){
  places.push({id:next++,label:'Swimming Pool',p:poolCenter(),visits:[],detail:'Club House · open-air pool'});
 }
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
 function resume(){if(!dialog.open)return false;jumped=!!onResume;dialog.close('resume');onResume?.();return true;}
 last.addEventListener("click", () => arrive(null));head.querySelector("form")?.addEventListener("submit", (e) => {if(dialog.open){e.preventDefault();resume();}}); // The SVG cartographic palette shades actual footprint shapes, not new map geometry.
 const defs=add("defs",{}),gradient=(id,colors)=>{const g=create("linearGradient",{id,x1:"0",y1:"0",x2:"1",y2:"1"});colors.forEach(([offset,color])=>g.append(create("stop",{offset,"stop-color":color})));defs.append(g);};
 gradient("atlas-roof",[[0,"#b8b8a0"],[.46,"#8e9a82"],[1,"#657b68"]]);
 gradient("atlas-water-shade",[[0,"#78b6bc"],[1,"#377e8a"]]);
 gradient("atlas-arena",[[0,"#b29c84"],[1,"#816f61"]]);
 // Road casing is separate from the centre stroke; intersections remain joined.
 drawFootprints(add,zones,projectPoint,highRelief);
 for(const [kind,points,width,id] of paths) {
  if(kind==="road")add("path",{d:escapePath(points),class:"atlas-road-casing",...(Number.isFinite(width)?{style:'stroke-width:'+(width+.7)+(id==='p-q-drive'?';stroke-linecap:butt':'')}:{}),"aria-hidden":true});
  else if(kind==="walk"&&Number.isFinite(width))add("path",{d:escapePath(points),class:"atlas-walk-surface",style:'stroke-width:'+width,"aria-hidden":true});
 }
 for(const [kind,points,width,id] of paths) add("path",{d:escapePath(points),class:"guide-path "+kind,...(kind==="road"&&Number.isFinite(width)?{style:'stroke-width:'+width+(id==='p-q-drive'?';stroke-linecap:butt':'')}:{})});
 if (landmarks.some(l=>/^Bus Stops/.test(l.name))) drawBusBays(add,projectPoint);
 for (const stop of places) {
  const [x,y]=projectPoint(...stop.p),n=stop.id+1,pinData=drawPin(add,create,stop,x,y),{dot,pin}=pinData,kind=pinKind(stop.label);
  const li = dom("li"), chip = dom("span", "guide-chip", ({gate:"↦",dining:"♨",study:"▤",pool:"≈",sport:"○",bus:"▣",hall:"△",park:"♧",place:"◇"})[kind]), label = dom("b", null, stop.label), detail = dom("span", null, stop.visits[0]?.detail ?? stop.detail), text = dom("div", "guide-info"), visitRows = /* @__PURE__ */ new Map();
  text.append(label, detail), li.append(chip, text), stop.visits.length === 0 && li.append(dom("span", "guide-readonly", "Map only")); for (let i = 0; i < stop.visits.length; i++) {
   const node = stop.visits[i], btn = dom("button", "guide-go", "Teleport");
   btn.type = "button", btn.setAttribute("aria-label", "Teleport to " + node.label), btn.dataset.guideTravel = node.key, btn.addEventListener("click", () => arrive(node));
   const highlight = (on) => { dot.classList.toggle("active", on), pin.classList.toggle("active", on); };
   btn.addEventListener("focus", () => highlight(!0)), btn.addEventListener("blur", () => highlight(!1)), btn.addEventListener("mouseenter", () => highlight(!0)), btn.addEventListener("mouseleave", () => highlight(btn === document.activeElement));
   let visitText = text;
   if (i > 0) { const extra = dom("div", "guide-info guide-upper"); extra.append(dom("b", null, node.label), dom("span", null, node.detail)), li.append(extra), visitText = extra; }
   visitRows.set(node.key, { text: visitText, button: btn }), li.append(btn);
  }
  list.append(li), groups.push({ stop, li, ...pinData, kind, visitRows });
 }
 const arrow = add("path", { d: glyph, class: "guide-you", "aria-hidden": !0 }); groups.length && svg.insertBefore(arrow, groups[0].pin);
 const atlas=atlasTools({dialog,svg,list,head,top,mapPane,body,last,note,disclaimer,credits,playerNote,notice,dom,create,frames,groups,arrive,previews,previewBase,referenceUrl,
  onBrowse:()=>revealArrival(render())});for(const g of groups)atlas.attach(g);
 let lastArrowTf = "", lastArrowDisp = null, lastArrowHalo = null, lastArrowD = "", lastNoteText = "", lastPlayerText = "", lastAria = "";
 function render() {
  const [x, z, yaw, footY, supportId] = reader(), [mx, my] = projectPoint(x, z), area = region(x);
  const tf = "translate(" + mx + " " + my + ") rotate(" + mapHeading(yaw) + ")", disp = area === shown ? "" : "none";
  if (tf !== lastArrowTf) arrow.setAttribute("transform", lastArrowTf = tf);
  if (disp !== lastArrowDisp) arrow.style.display = lastArrowDisp = disp;
  const marker = guideMarker(places, x, z, yaw, area);
  if (marker.halo !== lastArrowHalo) arrow.classList.toggle("guide-you-halo", lastArrowHalo = marker.halo);
  if (marker.d !== lastArrowD) arrow.setAttribute("d", lastArrowD = marker.d);
  const nearest = nearestGuideStop(places, x, z, area, footY, supportId), side = area === "east" ? "East" : "West", visit = nearest?.visitDistance < ARRIVAL_RADIUS ? nearest.visit?.label : null, prefix = (nearest?.s.label ?? "") + " \xB7 ", detail = visit && visit !== nearest.s.label ? " \xB7 " + (visit.startsWith(prefix) ? visit.slice(prefix.length) : visit) : "", text = area !== shown ? "You\u2019re in " + side + " Campus \xB7 Off this map" : nearest && nearest.d < 45 ? "Near " + nearest.s.label + detail + " \xB7 " + side + " Campus" : "You\u2019re in " + side + " Campus";
  const nextNote = (area === shown ? "Gold arrow: you \xB7 " : "") + "N \u2191 \xB7 Solid: roads \xB7 Dashed: walks" + relief, nextAria = "Schematic game map. " + text + ".";
  if (nextNote !== lastNoteText) note.textContent = lastNoteText = nextNote;
  if (text !== lastPlayerText) playerNote.textContent = lastPlayerText = text;
  if (nextAria !== lastAria) svg.setAttribute("aria-label", lastAria = nextAria);
  return area === shown && nearest?.visitDistance < ARRIVAL_RADIUS ? nearest : null;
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
  for (const { stop, li, pin } of groups) {
   const hide = region(stop.p[0]) !== shown, disp = hide ? "none" : "";
   if (li.hidden !== hide) li.hidden = hide;
   if (pin.style.display !== disp) pin.style.display = disp;
  }
  atlas.setRegion(shown);if (list.scrollTop) list.scrollTop = 0;
  if (dialog.scrollTop) dialog.scrollTop = 0;
  if (body.scrollTop) body.scrollTop = 0;
  return render();
 }
 for (const btn of regionButtons) btn.addEventListener("click", () => { const want = btn.dataset.guideRegion; want !== shown && revealArrival(setRegion(want)); });
 return dialog.addEventListener("close", () => {
  atlas.closed();!jumped && !dialog.open && onClose?.();
 }), { open(visitKey=null) {
  if (dialog.open) return; jumped = !1, notice.hidden = !0, notice.textContent = "", last.hidden = !travel?.hasPrevious(); const nearest = setRegion(region(reader()[0]));
  dialog.showModal(), atlas.opened(), dialog.scrollTop = list.scrollTop = body.scrollTop = 0;
  const requested=visitKey&&groups.find(g=>g.visitRows.has(visitKey));
  if(requested){
   setRegion(region(requested.stop.p[0]));
   atlas.focusVisit(visitKey);
  }else revealArrival(nearest);
 }, render,resume };
}
export { GUIDE_MINI, closeToGuidePin, escapePath, guideLandmarks, guideMarker, guidingStops, mapHeading, mountGuide, nearestGuideStop, projectPoint };
