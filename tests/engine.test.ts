import { describe, expect, it } from "vitest";
import { generateFrames } from "../src/engine";

describe("generateFrames", () => {
  it("sorts duplicates without mutating prior snapshots", () => {
    const frames = generateFrames(0, ["4,2,2,1"]);
    const first = frames[0];
    const last = frames.at(-1);

    expect(first?.kind).toBe("bars");
    expect(first?.kind === "bars" ? first.a : []).toEqual([4, 2, 2, 1]);
    expect(last?.kind === "bars" ? last.a : []).toEqual([1, 2, 2, 4]);
  });

  it("reports the sorted index or a missing binary-search target", () => {
    const found = generateFrames(1, ["9,3,7", "9"]).at(-1);
    const absent = generateFrames(1, ["9,3,7", "4"]).at(-1);

    expect(found?.kind === "bars" ? found.found : -1).toBe(2);
    expect(absent?.title).toMatch(/absent/);
  });

  it("shows projectile launch, peak, and landing", () => {
    const frames = generateFrames(2, ["24", "38"]);

    expect(frames[0]?.title).toBe("Launch");
    expect(frames[10]?.title).toBe("Peak");
    expect(frames.at(-1)?.title).toBe("Landing");
    expect(frames.at(-1)?.why).toMatch(/height is 0\.000 m/);
  });

  it("uses the expected rose-curve period for odd and even frequencies", () => {
    expect(generateFrames(3, ["5"]).at(-1)).toMatchObject({ kind: "rose", d: 180 });
    expect(generateFrames(3, ["4"]).at(-1)).toMatchObject({ kind: "rose", d: 360 });
  });
});
