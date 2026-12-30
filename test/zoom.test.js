"use strict";
const test = require("node:test");
const assert = require("node:assert");
const Z = require("../renderer/zoom.js");

test("scale clamps to 50%-400%", () => {
  assert.equal(Z.clampScale(0.1), 0.5);
  assert.equal(Z.clampScale(9), 4);
  assert.equal(Z.clampScale(2), 2);
});
test("pan is locked at 100% and clamped when zoomed", () => {
  assert.deepEqual(Z.clampPan(1, 500, 500, 800, 450), { tx: 0, ty: 0 });
  const p = Z.clampPan(2, 9999, -9999, 800, 450);
  assert.equal(p.tx, 400); assert.equal(p.ty, -225);
});
test("zoomAt keeps the point under the cursor fixed", () => {
  const st = { scale: 1, tx: 0, ty: 0 };
  const out = Z.zoomAt(st, 100, 50, 2, 800, 450);
  // picture point (100,50) at scale1 -> screen 100*2+tx must stay 100
  assert.equal(100 * out.scale + out.tx, 100);
  assert.equal(50 * out.scale + out.ty, 50);
});
test("zoomAt reset to 100% recenters", () => {
  const out = Z.zoomAt({ scale: 3, tx: 200, ty: 100 }, 0, 0, 1, 800, 450);
  assert.deepEqual(out, { scale: 1, tx: 0, ty: 0 });
});
