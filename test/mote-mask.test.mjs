import { test } from "node:test";
import assert from "node:assert/strict";
import { motePixels, MOTE_RES as N, moteMap } from "../src/mote-mask.mjs";
import * as T from "three";
test("motes have soft radially symmetric edges and transparent outer cells", () => {
 const bytes = motePixels(), at = (x, y) => bytes[(y * N + x) * 4 + 3]; assert.equal(bytes.length, N * N * 4), assert.deepEqual(bytes, motePixels());
 for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
  assert.equal(at(x, y), at(N - x - 1, y)), assert.equal(at(y, x), at(x, y)), (y === 0 || x === 0 || y === N - 1 || x === N - 1) && assert.equal(at(x, y), 0);
 assert.equal(at(N / 2, N / 2), 255), assert(at(4, 7) > at(2, 7) && at(2, 7) > 0);
}), test("the mask is one small GPU texture, with bilinear coverage and no mip chain", () => {
 const tex = moteMap(T);
 assert(tex.isDataTexture), assert.equal(tex.image.data.length, 1024), assert.equal(tex.minFilter, T.LinearFilter), assert.equal(tex.magFilter, T.LinearFilter), assert.equal(tex.generateMipmaps, !1), tex.dispose();
});
