const $ = (s) => document.querySelector(s),
  ctx = $("canvas").getContext("2d");
ctx.scale(2, 2);
const lessons = [
  [
    "Computer science",
    "⇅",
    "Bubble sort",
    "Compare neighbors and move larger values to the right.",
    ["Numbers · 2–12 integers from 1 to 99"],
    ["42, 75, 28, 60, 18, 88, 52, 34"],
    "Try an already sorted list. The early exit reduces the best case to O(n). Reverse order takes O(n²).",
  ],
  [
    "Computer science",
    "⌕",
    "Binary search",
    "Find a target by halving a sorted list. Indices start at zero.",
    ["Numbers · 2–12 integers from 1 to 99", "Target · 1–99"],
    ["8, 14, 23, 31, 45, 56, 69, 81, 94", "69"],
    "Each miss eliminates at least half the remaining candidates. Search takes O(log n) after sorting.",
  ],
  [
    "Physics",
    "↗",
    "Projectile motion",
    "Follow a launch over level ground without air resistance.",
    ["Launch speed · 1–100 m/s", "Angle · 1–89 degrees"],
    ["24", "38"],
    "Try complementary angles such as 30° and 60°. They give the same range but different flight times. The plot rescales to fit.",
  ],
  [
    "Math & art",
    "✳",
    "Rose curves",
    "Draw a flower by turning an angle into a signed radius.",
    ["Frequency k · 1–9"],
    ["5"],
    "Odd k produces k petals. Even k produces 2k petals. A negative radius plots the point in the opposite direction.",
  ],
];
let mode, frames, index, timer;
const mint = "#56e1bf",
  orange = "#ffac73",
  purple = "#a599ff";
lessons.forEach(([group, icon, name], i) => {
  if (!i || group !== lessons[i - 1][0])
    $("#menu").insertAdjacentHTML(
      "beforeend",
      "<small>" + group.toUpperCase() + "</small>",
    );
  let b = document.createElement("button");
  b.innerHTML = "<span>" + icon + "</span>" + name;
  b.onclick = () => generate(i);
  $("#menu").append(b);
});
function generate(m) {
  stop();
  mode = m;
  index = 0;
  frames = [];
  let [group, , name, desc, , values, tip] = lessons[m];
  $("#subject").textContent = group.toUpperCase();
  $("#title").textContent = name;
  $("#intro").textContent = desc;
  $("#tip").textContent = tip;
  document
    .querySelectorAll("nav button")
    .forEach((b, i) => b.classList.toggle("on", i === m));
  let legends = [
    ["Unsorted", "Comparing", "Sorted"],
    ["In range", "Middle", "Found"],
    ["Trajectory", "Position"],
    ["Curve", "Drawing point"],
  ][m];
  $("#key").innerHTML = legends
    .map(
      (x, i) =>
        '<span><b style="color:' +
        [purple, orange, mint][i] +
        '">●</b> ' +
        x +
        "</span>",
    )
    .join("");
  frames = generateFrames(m, values);
  $("#seek").max = frames.length - 1;
  draw();
}
function draw() {
  let s = frames[index],
    last = index === frames.length - 1;
  if (last) stop();
  $("#prev").disabled = !index;
  $("#next").disabled = last;
  $("#count").textContent = index + 1 + " / " + frames.length;
  $("#seek").value = index;
  $("#step").textContent = "STEP " + (index + 1);
  $("#action").textContent = s.title;
  $("#why").textContent = s.why;
  let c = ctx;
  c.clearRect(0, 0, 720, 290);
  c.textAlign = "center";
  function label(x, y, v, color = "white") {
    c.fillStyle = color;
    c.font = "bold 22px monospace";
    c.fillText(v, x, y);
  }
  if (mode < 2) {
    let w = 650 / s.a.length;
    s.a.forEach((v, i) => {
      let x = 35 + w * (i + 0.5),
        h = mode ? 65 : 25 + (175 * v) / Math.max(...s.a),
        y = (mode ? 164 : 244) - h;
      c.fillStyle =
        s.found === i
          ? mint
          : s.active.includes(i)
            ? orange
            : i < s.lo || i > s.hi
              ? mode
                ? "#414862"
                : mint
              : purple;
      c.beginPath();
      c.roundRect(x - w * 0.4, y, w * 0.8, h, 8);
      c.fill();
      label(x, mode ? y + 40 : y - 13, v, mode ? "#fff" : "white");
      label(x, 274, i, "#9faacd");
    });
    if (mode) label(360, 55, "Target = " + lessons[1][5][1], orange);
  } else {
    let x, y;
    c.lineWidth = 4;
    c.strokeStyle = purple;
    c.beginPath();
    for (let i = 0; i <= (mode === 2 ? 200 * s.f : s.d); i++) {
      if (mode === 2) {
        let u = i / 200;
        x = 40 + 640 * u;
        y = 250 - 820 * u * (1 - u);
      } else {
        let r = (i * Math.PI) / 180;
        x = 360 + 128 * Math.cos(s.k * r) * Math.cos(r);
        y = 145 - 128 * Math.cos(s.k * r) * Math.sin(r);
      }
      c.lineTo(x, y);
    }
    c.stroke();
    c.beginPath();
    c.arc(x, y, 10, 0, Math.PI * 2);
    c.fillStyle = orange;
    c.fill();
  }
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("#play").textContent = "▶";
  $("#play").ariaLabel = "Play";
}
function go(i) {
  stop();
  index = i;
  draw();
}
$("#play").onclick = () => {
  if (timer) return stop();
  if (index === frames.length - 1) go(0);
  $("#play").textContent = "Ⅱ";
  $("#play").ariaLabel = "Pause";
  timer = setInterval(
    () => {
      index++;
      draw();
    },
    (mode < 2 ? 1400 : 450) / parseFloat($("#speed").value),
  );
};
$("#speed").onchange = () => {
  if (timer) {
    stop();
    $("#play").click();
  }
};
$("#prev").onclick = () => go(index - 1);
$("#next").onclick = () => go(index + 1);
$("#reset").onclick = () => go(0);
$("#seek").oninput = (e) => go(+e.target.value);
$("#edit").onclick = () => {
  stop();
  $("#error").textContent = "";
  $("#fields").innerHTML = lessons[mode][4]
    .map((x) => "<label>" + x + "<input required></label>")
    .join("");
  document
    .querySelectorAll("label input")
    .forEach((e, i) => (e.value = lessons[mode][5][i]));
  $("dialog").showModal();
};
$("#cancel").onclick = () => $("dialog").close();
$("form").onsubmit = (e) => {
  e.preventDefault();
  let v = Array.from(document.querySelectorAll("label input"), (x) =>
      x.value.trim(),
    ),
    a = v[0].split(",").map((x) => x.trim());
  if (
    (mode < 2 ? a.length < 2 || a.length > 12 : a.length !== 1) ||
    [...a, ...v.slice(1)].some(
      (x, i) =>
        !/^\d+$/.test(x) ||
        +x < 1 ||
        +x > (mode === 3 ? 9 : mode === 2 ? (i ? 89 : 100) : 99),
    )
  )
    return ($("#error").textContent =
      "Use whole numbers in the ranges shown. Separate list items with commas.");
  lessons[mode][5] = v;
  $("dialog").close();
  generate(mode);
};
generate(0);
