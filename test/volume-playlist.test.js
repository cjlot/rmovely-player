"use strict";
const test = require("node:test");
const assert = require("node:assert");
const V = require("../renderer/volume.js");
const P = require("../renderer/playlist.js");

test("volume level clamps to 0%-200%, bad input defaults to 100%", () => {
  assert.equal(V.clampLevel(-1), 0);
  assert.equal(V.clampLevel(5), 2);
  assert.equal(V.clampLevel(1.5), 1.5);
  assert.equal(V.clampLevel("x"), 1);
  assert.equal(V.pct(1.5), "150%");
});
test("at/below 100%: element volume does it, gain 1, compressor transparent", () => {
  const m = V.mapping(0.6);
  assert.equal(m.elementVolume, 0.6);
  assert.equal(m.gain, 1);
  assert.equal(m.boosted, false);
  assert.equal(m.compressor.ratio, 1);
  assert.equal(V.mapping(1).elementVolume, 1);
});
test("above 100%: element stays 1, gain boosts, compressor engages", () => {
  const m = V.mapping(2);
  assert.equal(m.elementVolume, 1);
  assert.equal(m.gain, 2);
  assert.equal(m.boosted, true);
  assert.ok(m.compressor.ratio > 1 && m.compressor.threshold < 0);
  assert.equal(V.mapping(1.25).gain, 1.25);
});
test("volume step moves in 5% steps and stops at both ends", () => {
  assert.equal(V.step(1, 0.05), 1.05);
  assert.equal(V.step(2, 0.05), 2);
  assert.equal(V.step(0, -0.05), 0);
});

test("natural sort: ep2 before ep10, case-insensitive", () => {
  const sorted = P.sortPaths([
    "C:\\v\\Ep10.mp4", "C:\\v\\ep2.mp4", "C:\\v\\ep1.mp4", "C:\\v\\notes.txt",
  ]);
  assert.deepEqual(sorted.map(P.baseName), ["ep1.mp4", "ep2.mp4", "Ep10.mp4"]);
});
test("multi-drop queue: exactly the dropped videos, natural order", () => {
  const dropped = ["D:\\a\\part10.mp4", "D:\\a\\part2.mp4", "D:\\a\\part1.mp4",
                   "D:\\a\\cover.jpg"];
  assert.deepEqual(P.sortPaths(dropped).map(P.baseName),
                   ["part1.mp4", "part2.mp4", "part10.mp4"]);
  // single video stays single — no folder collection
  assert.deepEqual(P.sortPaths(["D:\\a\\only.mp4"]), ["D:\\a\\only.mp4"]);
});
