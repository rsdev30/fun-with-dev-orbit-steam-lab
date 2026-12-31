export type LessonMode = 0 | 1 | 2 | 3;

interface FrameBase {
  title: string;
  why: string;
}

export interface BarsFrame extends FrameBase {
  kind: "bars";
  a: number[];
  lo: number;
  hi: number;
  active: number[];
  found: number;
}

export interface ProjectileFrame extends FrameBase {
  kind: "projectile";
  f: number;
}

export interface RoseFrame extends FrameBase {
  kind: "rose";
  k: number;
  d: number;
}

export type LessonFrame = BarsFrame | ProjectileFrame | RoseFrame;

export function generateFrames(
  mode: LessonMode,
  values: readonly string[],
): LessonFrame[] {
  const frames: LessonFrame[] = [];
  const a = values[0].split(",").map(Number);
  const n = a.length;
  const target = Number(values[1]);

  function bars(
    title: string,
    why: string,
    lo: number,
    hi: number,
    active: number[] = [],
    found = -1,
  ): void {
    frames.push({
      kind: "bars",
      title,
      why,
      a: a.slice(),
      lo,
      hi,
      active,
      found,
    });
  }

  if (mode === 0) {
    let comparisons = 0;
    let swaps = 0;
    for (let end = n - 1; end > 0; end--) {
      let changed = false;
      for (let j = 0; j < end; j++) {
        const x = a[j];
        const y = a[j + 1];
        comparisons++;
        bars(
          "Compare " + x + " and " + y,
          x > y
            ? x + " is larger, so these neighbors need to swap."
            : x + " ≤ " + y + ". Keep this pair in order.",
          0,
          end,
          [j, j + 1],
        );
        if (x > y) {
          changed = true;
          swaps++;
          a[j] = y;
          a[j + 1] = x;
          bars(
            "Swap the pair",
            x + " moves one place right. " + y + " moves left.",
            0,
            end,
            [j, j + 1],
          );
        }
      }
      if (!changed) break;
      bars(
        a[end] + " is in place",
        "The largest remaining value reached the end of this pass.",
        0,
        end - 1,
      );
    }
    bars(
      "Sorted in ascending order",
      comparisons +
        " comparisons and " +
        swaps +
        " swaps. No more pairs are out of order.",
      0,
      -1,
    );
  } else if (mode === 1) {
    a.sort((x, y) => x - y);
    let low = 0;
    let high = n - 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const value = a[middle];
      if (value === target) {
        bars(
          "Found " + target + " at index " + middle,
          "The middle value matches the target in the sorted list.",
          low,
          high,
          [],
          middle,
        );
        break;
      }
      bars(
        "Check index " + middle,
        value +
          (value < target ? " < " : " > ") +
          target +
          ". Discard index " +
          middle +
          " and everything to its " +
          (value < target ? "left." : "right."),
        low,
        high,
        [middle],
      );
      if (value < target) low = middle + 1;
      else high = middle - 1;
    }
    if (low > high) bars(target + " is absent", "The search interval is empty.", low, high);
  } else if (mode === 2) {
    const speed = a[0];
    const angle = (target * Math.PI) / 180;
    const vx = speed * Math.cos(angle);
    const vy = speed * Math.sin(angle);
    const duration = (2 * vy) / 9.81;
    for (let i = 0; i <= 20; i++) {
      const time = (i * duration) / 20;
      const x = vx * time;
      const y = Math.max(0, vy * time - 4.905 * time * time);
      frames.push({
        kind: "projectile",
        title:
          ["Launch", "Peak", "Landing"][i / 10] ||
          (i < 10 ? "Rising" : "Falling"),
        why:
          "At " +
          time.toFixed(3) +
          " s, horizontal distance is " +
          x.toFixed(3) +
          " m and height is " +
          y.toFixed(3) +
          " m. Vertical velocity is " +
          (vy - 9.81 * time).toFixed(2) +
          " m/s. Gravity reduces it by 9.81 m/s each second.",
        f: i / 20,
      });
    }
  } else {
    const frequency = a[0];
    for (let degree = 0; degree <= (frequency % 2 ? 180 : 360); degree += 5) {
      frames.push({
        kind: "rose",
        title: "Angle " + degree + "°",
        why:
          "r = cos(" +
          frequency +
          " × " +
          degree +
          "°) = " +
          Math.cos((frequency * degree * Math.PI) / 180).toFixed(3) +
          ". Rotate by 5° per step and connect the points.",
        k: frequency,
        d: degree,
      });
    }
  }
  return frames;
}
