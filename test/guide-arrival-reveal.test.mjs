import test from "node:test";
import assert from "node:assert/strict";
import { mountGuide } from "../src/campus-guide.mjs";
import { createGuideTravel } from "../src/guide-travel.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
class Element {
 constructor(doc, tag) {
  Object.assign(this, {
   ownerDocument: doc, tag, children: [], attrs: /* @__PURE__ */ new Map(), listeners: /* @__PURE__ */ new Map(), style: {}, dataset: {}, scrollTop: 0, scrollHeight: 0, clientTop: 0, clientHeight: 0,
   hidden: !1, open: !1, className: "", classList: { toggle() { } }
  });
 }
 setAttribute(k, v) { this.attrs.set(k, String(v)); }
 getAttribute(k) { return this.attrs.get(k); }
 addEventListener(k, fn) { this.listeners.set(k, [...this.listeners.get(k) ?? [], fn]); }
 emit(k, event = {}) { for (const fn of this.listeners.get(k) ?? []) fn(event); }
 detach() { this.parent && (this.parent.children = this.parent.children.filter((q) => q !== this)); }
 append(...children) { for (const c of children) c.detach(), this.children.push(c), c.parent = this; }
 insertBefore(a, b) { a.detach(), this.children.splice(this.children.indexOf(b), 0, a), a.parent = this; }
 querySelector(q) {
  const match = (o) => q.startsWith(".") ? o.className.split(" ").includes(q.slice(1)) : o.tag === q;
  for (const c of this.children) { if (match(c)) return c; const r = c.querySelector(q); if (r) return r; }
  return null;
 }
 getBoundingClientRect() {
  if (assert(this.ownerDocument.dialog.open, "must reveal only after dialog has native layout"), this.tag === "ul") return { top: 120, bottom: 120 + this.clientHeight };
  assert(this.rect, "missing layout double for " + this.tag + " " + this.className); const top = 120 + this.ownerDocument.list.clientTop - this.ownerDocument.list.scrollTop + this.rect[0];
  return { top, bottom: top + this.rect[1] };
 }
 showModal() { this.open = !0, this.ownerDocument.activeElement = this.ownerDocument.resume; }
 close() { this.open = !1, this.emit("close"); }
 focus() { this.ownerDocument.activeElement = this; }
}
function setup(where, { overflowY = "auto", clientHeight = 220, scrollHeight = 690, hasPrevious = !0, navigation } = {}) {
 const active = { pos: where }, doc = { defaultView: { getComputedStyle: () => ({ overflowY }) } };
 globalThis.document = doc, doc.createElement = (tag) => new Element(doc, tag), doc.createElementNS = (_, tag) => new Element(doc, tag);
 const add = (tag, parent, cls) => { const e = doc.createElement(tag); return e.className = cls ?? "", parent?.append(e), e; }, dialog = doc.dialog = add("dialog"), header = add("header", dialog);
 add("p", header, "guide-kicker"), add("h2", header);
 const form = add("form", header), resume = doc.resume = add("button", form), regions = add("div", dialog, "guide-regions"), west = add("button", regions), east = add("button", regions);
 for (const [btn2, reg] of [[west, "west"], [east, "east"]])
  btn2.dataset.guideRegion = reg, btn2.textContent = reg + " Campus";
 const svg = add("svg", dialog), list = doc.list = add("ul", dialog); Object.assign(list, { clientHeight, clientTop: 1, scrollHeight }), add("p", dialog, "guide-note").textContent = "Faint lines";
 const stops = [
  { id: 0, label: "Gate 1", detail: "Main entrance", p: [0, 0] }, { id: 1, label: "CITC", detail: "Campus entrance", p: [-100, 120] }, { id: 2, label: "SA", detail: "Faculty", p: [301, 2] },
  { id: 3, label: "Gate 7", detail: "East campus", p: [220, 62] }
 ], nodes = [
  ["gate-1", "Gate 1", "Gate 1", 0, 0], ["citc", "CITC", "CITC", -100, 120], ["citc-atrium", "CITC", "CITC \xB7 Atrium", -113, 122], ["citc-gallery", "CITC", "CITC \xB7 Level 1", -109.74, 122.09],
  ["gate-7", "Gate 7", "Gate 7", 225.46, 65.25]
 ].map(([key, site, label, x, z]) => ({ key, site, label, x, z, detail: label + " details" })), calls = [], guide = mountGuide({ dialog, svg, list, reader: () => active.pos, stops, paths: [], regionButtons: [west, east], travel: { nodes, ready: () => !0, hasPrevious: () => hasPrevious, jump: (key) => ({ key }), back: () => ({ key: "previous" }) }, onArrive: (p) => calls.push(p.key), ...navigation?.(nodes) }), btn = (key) => list.children.flatMap((row) => row.children).find((b) => b.dataset.guideTravel === key), setRow = (key, y, { textOffset = 0, labelHeight = 37, buttonHeight = 44 } = {}) => {
  const b = btn(key), i = b.parent.children.indexOf(b), label = b.parent.children[i - 1]; return b.rect = [y, buttonHeight], label.rect = [y + textOffset, labelHeight], { b, label };
 }; return setRow("gate-1", 14), setRow("citc", 415), setRow("citc-atrium", 470), setRow("citc-gallery", 520), setRow("gate-7", 590), {
  guide, doc, dialog, list, svg, east, west, resume, form, btn, setRow,
  visible: (node) => { const r = node.getBoundingClientRect(), start = list.getBoundingClientRect().top + list.clientTop; return r.top >= start && r.bottom <= start + list.clientHeight; }, calls,
  active, body: dialog.querySelector(".guide-body"), map: dialog.querySelector(".guide-map-pane"), location: dialog.querySelector(".guide-location")
 };
}
test("G at Gate 7 reveals its button in the independent desktop list only", () => {
 const s = setup([225.46, 65.25, 0.82]);
 s.map.scrollTop = 18, s.guide.open(), assert.equal(s.dialog.open, !0), assert.equal(s.east.getAttribute("aria-pressed"), "true"), assert.equal(s.svg.getAttribute("viewBox"), "400 -23 292 375"), assert.match(s.location.textContent, /^Near Gate 7/), assert(s.list.scrollTop > 0, "Gate 7 was below the initial scroll area"), assert(s.visible(s.btn("gate-7"))), assert.equal(s.map.scrollTop, 18), assert.equal(s.dialog.scrollTop, 0), assert.equal(s.body.scrollTop, 0), assert.equal(s.doc.activeElement, s.resume), assert.deepEqual(s.calls, []);
}), test("CITC Level 1: exact nested label and action reveal; changing districts and Return work as before", () => {
 const s = setup([-109.74, 122.09, Math.PI / 2]), { b, label } = s.setRow("citc-gallery", 520, { textOffset: -4, labelHeight: 51 }); s.guide.open(); const end = s.list.scrollTop;
 assert.equal(s.west.getAttribute("aria-pressed"), "true"), assert.match(s.location.textContent, /^Near CITC · Level 1/), assert(end > 0 && s.visible(b) && s.visible(label), "the exact Level 1 row must be visible"), s.list.scrollTop = end - 11, s.guide.render(), s.west.emit("click"), assert.equal(s.list.scrollTop, end - 11, "same-district click should not reset browsing"), s.east.emit("click"), assert.equal(s.list.scrollTop, 0), assert.match(s.location.textContent, /Off this map/), s.west.focus(), s.west.emit("click"), assert.equal(s.list.scrollTop, end), assert.equal(s.doc.activeElement, s.west);
 const last = s.dialog.querySelector(".guide-return"); assert.equal(last.hidden, !1), last.emit("click"), assert.deepEqual(s.calls, ["previous"]), assert.equal(s.dialog.open, !1);
}), test("Do not reveal in a stacked map, an unscrollable list, or when not at a known arrival", () => {
 for (const opts of [{ overflowY: "visible" }, { clientHeight: 690 }, { clientHeight: 0 }]) { const s = setup([225.46, 65.25, 0.82], opts); s.guide.open(), assert.equal(s.list.scrollTop, 0); }
 for (const p of [[229.46, 65.25, 0], [230, 97, 0]]) { const s = setup(p); s.guide.open(), assert.equal(s.list.scrollTop, 0), assert.equal(s.doc.activeElement, s.resume); }
}), test("a tall nested label cannot hide its action; there is no motion when the target is already visible", () => {
 const s = setup([-109.74, 122.09, 0], { clientHeight: 65 }), { b } = s.setRow("citc-gallery", 521, { textOffset: -120, labelHeight: 155 }); s.guide.open(), assert(s.visible(b));
 const t = setup([0, 0, 0]); t.guide.open(), assert.equal(t.list.scrollTop, 0), assert(t.visible(t.btn("gate-1")));
}), test("CITC: standing under the gallery, changing floors at the same XZ, and returning", () => {
 const yaw = Math.PI / 2, field = createSupportField({ ground: () => -4.43, surfaces: [
  { id: "citc-east-gallery", x: -109.74, z: 122.09, w: 5, d: 5, y: -0.97 }
 ] }), mover = createVerticalMover({ field }), player = { bodyHeight: 1.76 }; assert(mover.place(player, { x: -109.74, z: 122.09, id: "ground" })); const s = setup([], { navigation: (rows) => ({
  field, reader: () => [player.x, player.z, yaw, player.y, player.supportId],
  travel: createGuideTravel({
   mover, player, readView: () => ({ yaw, pitch: 0 }), nodes: rows.map((n) => ({ ...n, yaw, pitch: 0, supportId: n.key === "citc-gallery" ? "citc-east-gallery" : "ground" }))
  })
 }) }), checkGround = () => {
  assert.equal(player.supportId, "ground"), assert.equal(player.y, -4.43), assert.equal(player.x, -109.74), assert.equal(player.z, 122.09), assert.equal(s.location.textContent, "Near CITC \xB7 West Campus"), assert.equal(s.list.scrollTop, 0, "do not scroll to the floor above"), assert.equal(s.doc.activeElement, s.resume);
 };
 s.guide.open(), checkGround(), s.btn("citc-gallery").emit("click"), assert.equal(player.x, -109.74), assert.equal(player.z, 122.09), assert.equal(player.y, -0.97), s.guide.open(), assert.match(s.location.textContent, /^Near CITC · Level 1/), assert(s.visible(s.btn("citc-gallery"))), s.dialog.querySelector(".guide-return").emit("click"), s.guide.open(), checkGround(), assert.deepEqual(s.calls, ["citc-gallery", "return"]);
});
