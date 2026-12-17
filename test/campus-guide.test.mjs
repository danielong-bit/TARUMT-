import test from "node:test";
import assert from "node:assert/strict";
import { guideLandmarks, projectPoint, mapHeading, escapePath } from "../src/campus-guide.mjs";
import { landmarks } from "../src/world.mjs";
test("guide lists only real available map stops, maps west and north consistently, and reflects world yaw", () => {
 const places = guideLandmarks(landmarks); assert.equal(places.length, 14), assert.equal(places.filter((stop) => stop.p[0] >= 133).length, 6), assert.equal(places[0].label, "Gate 1");
 const entrance = projectPoint(...places[0].p), library = projectPoint(...places[3].p), melati = projectPoint(...places.find((stop) => stop.label === "Taman Melati").p);
 assert(library[1] < entrance[1]), assert(melati[0] < entrance[0]), assert.equal(mapHeading(Math.PI / 2), -90), assert.equal(escapePath([[-302, -137], [128, 131]]), "M 0.0 0.0 L 430.0 268.0");
});
