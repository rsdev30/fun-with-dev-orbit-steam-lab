const test = require("node:test");
const assert = require("node:assert/strict");
const generate = require("../src/engine");
test("sort preserves duplicates and prior snapshots", () => {
  const frames = generate(0, ["4,2,2,1"]);
  assert.deepEqual(frames[0].a, [4, 2, 2, 1]);
  assert.deepEqual(frames.at(-1).a, [1, 2, 2, 4]);
});
test("search reports sorted index or missing target", () => {
  assert.equal(generate(1, ["9,3,7", "9"]).at(-1).found, 2);
  assert.match(generate(1, ["9,3,7", "4"]).at(-1).title, /absent/);
});
test("flight passes through peak and lands", () => {
  const frames = generate(2, ["24", "38"]);
  assert.equal(frames[10].title, "Peak");
  assert.match(frames.at(-1).why, /height is 0.000 m/);
});
test("rose period depends on parity", () => {
  assert.equal(generate(3, ["5"]).at(-1).d, 180);
  assert.equal(generate(3, ["4"]).at(-1).d, 360);
});
