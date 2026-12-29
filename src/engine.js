function generateFrames(m, values) {
  const frames = [];
  let a = values[0].split(",").map(Number),
    n = a.length,
    t = +values[1];
  function add(title, why, data) {
    frames.push({ title, why, ...data });
  }
  function bars(title, why, lo, hi, active = [], found = -1) {
    add(title, why, { a: a.slice(), lo, hi, active, found });
  }
  if (!m) {
    let comparisons = 0,
      swaps = 0;
    for (let end = n - 1; end > 0; end--) {
      let changed = false;
      for (let j = 0; j < end; j++) {
        let x = a[j],
          y = a[j + 1];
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
  } else if (m === 1) {
    a.sort((x, y) => x - y);
    let l = 0,
      h = n - 1;
    while (l <= h) {
      let j = Math.floor((l + h) / 2),
        x = a[j];
      if (x === t) {
        bars(
          "Found " + t + " at index " + j,
          "The middle value matches the target in the sorted list.",
          l,
          h,
          [],
          j,
        );
        break;
      }
      bars(
        "Check index " + j,
        x +
          (x < t ? " < " : " > ") +
          t +
          ". Discard index " +
          j +
          " and everything to its " +
          (x < t ? "left." : "right."),
        l,
        h,
        [j],
      );
      if (x < t) l = j + 1;
      else h = j - 1;
    }
    if (l > h) bars(t + " is absent", "The search interval is empty.", l, h);
  } else if (m === 2) {
    let vx = a[0] * Math.cos((t * Math.PI) / 180),
      vy = a[0] * Math.sin((t * Math.PI) / 180),
      duration = (2 * vy) / 9.81;
    for (let i = 0; i <= 20; i++) {
      let time = (i * duration) / 20,
        x = vx * time,
        y = Math.max(0, vy * time - 4.905 * time * time);
      add(
        ["Launch", "Peak", "Landing"][i / 10] ||
          (i < 10 ? "Rising" : "Falling"),
        "At " +
          time.toFixed(3) +
          " s, horizontal distance is " +
          x.toFixed(3) +
          " m and height is " +
          y.toFixed(3) +
          " m. Vertical velocity is " +
          (vy - 9.81 * time).toFixed(2) +
          " m/s. Gravity reduces it by 9.81 m/s each second.",
        { f: i / 20 },
      );
    }
  } else {
    let k = a[0];
    for (let d = 0; d <= (k % 2 ? 180 : 360); d += 5)
      add(
        "Angle " + d + "°",
        "r = cos(" +
          k +
          " × " +
          d +
          "°) = " +
          Math.cos((k * d * Math.PI) / 180).toFixed(3) +
          ". Rotate by 5° per step and connect the points.",
        { k, d },
      );
  }
  return frames;
}
if (typeof module !== "undefined") module.exports = generateFrames;
