import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { generateFrames, type LessonFrame, type LessonMode } from "./engine";

interface Lesson {
  subject: string;
  icon: string;
  title: string;
  description: string;
  fields: string[];
  defaults: string[];
  tip: string;
  legends: string[];
}

const lessons: Lesson[] = [
  {
    subject: "Computer science",
    icon: "⇅",
    title: "Bubble sort",
    description: "Compare neighbors and move larger values to the right.",
    fields: ["Numbers · 2–12 integers from 1 to 99"],
    defaults: ["42, 75, 28, 60, 18, 88, 52, 34"],
    tip: "Try an already sorted list. The early exit reduces the best case to O(n). Reverse order takes O(n²).",
    legends: ["Unsorted", "Comparing", "Sorted"],
  },
  {
    subject: "Computer science",
    icon: "⌕",
    title: "Binary search",
    description: "Find a target by halving a sorted list. Indices start at zero.",
    fields: ["Numbers · 2–12 integers from 1 to 99", "Target · 1–99"],
    defaults: ["8, 14, 23, 31, 45, 56, 69, 81, 94", "69"],
    tip: "Each miss eliminates at least half the remaining candidates. Search takes O(log n) after sorting.",
    legends: ["In range", "Middle", "Found"],
  },
  {
    subject: "Physics",
    icon: "↗",
    title: "Projectile motion",
    description: "Follow a launch over level ground without air resistance.",
    fields: ["Launch speed · 1–100 m/s", "Angle · 1–89 degrees"],
    defaults: ["24", "38"],
    tip: "Try complementary angles such as 30° and 60°. They give the same range but different flight times. The plot rescales to fit.",
    legends: ["Trajectory", "Position"],
  },
  {
    subject: "Math & art",
    icon: "✳",
    title: "Rose curves",
    description: "Draw a flower by turning an angle into a signed radius.",
    fields: ["Frequency k · 1–9"],
    defaults: ["5"],
    tip: "Odd k produces k petals. Even k produces 2k petals. A negative radius plots the point in the opposite direction.",
    legends: ["Curve", "Drawing point"],
  },
];

const colors = ["#a599ff", "#ffac73", "#56e1bf"];
const playbackSpeeds = [0.5, 1, 2, 4];
const lessonModes = [0, 1, 2, 3] as const;

function LessonCanvas({
  mode,
  frame,
  target,
}: {
  mode: LessonMode;
  frame: LessonFrame;
  target: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx = context;

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 720, 290);
    ctx.textAlign = "center";

    function label(x: number, y: number, value: string | number, color = "white") {
      ctx.fillStyle = color;
      ctx.font = "bold 22px monospace";
      ctx.fillText(String(value), x, y);
    }

    if (frame.kind === "bars") {
      const width = 650 / frame.a.length;
      frame.a.forEach((value, index) => {
        const x = 35 + width * (index + 0.5);
        const height = mode === 1 ? 65 : 25 + (175 * value) / Math.max(...frame.a);
        const y = (mode === 1 ? 164 : 244) - height;
        ctx.fillStyle =
          frame.found === index
            ? "#56e1bf"
            : frame.active.includes(index)
              ? "#ffac73"
              : index < frame.lo || index > frame.hi
                ? mode === 1
                  ? "#414862"
                  : "#56e1bf"
                : "#a599ff";
        ctx.beginPath();
        ctx.roundRect(x - width * 0.4, y, width * 0.8, height, 8);
        ctx.fill();
        label(x, mode === 1 ? y + 40 : y - 13, value);
        label(x, 274, index, "#9faacd");
      });
      if (mode === 1) label(360, 55, "Target = " + target, "#ffac73");
      return;
    }

    let x = 0;
    let y = 0;
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#a599ff";
    ctx.beginPath();
    if (frame.kind === "projectile") {
      for (let i = 0; i <= 200 * frame.f; i++) {
        const progress = i / 200;
        x = 40 + 640 * progress;
        y = 250 - 820 * progress * (1 - progress);
        ctx.lineTo(x, y);
      }
    } else {
      for (let i = 0; i <= frame.d; i++) {
        const angle = (i * Math.PI) / 180;
        x = 360 + 128 * Math.cos(frame.k * angle) * Math.cos(angle);
        y = 145 - 128 * Math.cos(frame.k * angle) * Math.sin(angle);
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#ffac73";
    ctx.fill();
  }, [frame, mode, target]);

  return <canvas ref={canvasRef} width="1440" height="580" aria-label="Lesson animation" />;
}

function App() {
  const [mode, setMode] = useState<LessonMode>(0);
  const [inputs, setInputs] = useState(() => lessons.map((lesson) => [...lesson.defaults]));
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [draft, setDraft] = useState<string[]>([]);
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lesson = lessons[mode];
  const values = inputs[mode];
  const frames = useMemo(() => generateFrames(mode, values), [mode, values]);
  const frame = frames[index];

  useEffect(() => {
    if (!playing) return;
    if (index >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => setIndex((current) => current + 1),
      (mode < 2 ? 1400 : 450) / speed,
    );
    return () => window.clearTimeout(timer);
  }, [frames.length, index, mode, playing, speed]);

  function selectLesson(nextMode: LessonMode) {
    setPlaying(false);
    setIndex(0);
    setMode(nextMode);
  }

  function goTo(nextIndex: number) {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(nextIndex, frames.length - 1)));
  }

  function openInputs() {
    setPlaying(false);
    setError("");
    setDraft([...values]);
    dialogRef.current?.showModal();
  }

  function submitInputs(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextValues = draft.map((value) => value.trim());
    const list = nextValues[0].split(",").map((value) => value.trim());
    const invalidLength =
      mode < 2 ? list.length < 2 || list.length > 12 : list.length !== 1;
    const invalidValue = [...list, ...nextValues.slice(1)].some(
      (value, valueIndex) =>
        !/^\d+$/.test(value) ||
        Number(value) < 1 ||
        Number(value) > (mode === 3 ? 9 : mode === 2 ? (valueIndex ? 89 : 100) : 99),
    );

    if (invalidLength || invalidValue) {
      setError("Use whole numbers in the ranges shown. Separate list items with commas.");
      return;
    }

    setInputs((current) =>
      current.map((valuesForLesson, lessonIndex) =>
        lessonIndex === mode ? nextValues : valuesForLesson,
      ),
    );
    setIndex(0);
    dialogRef.current?.close();
  }

  return (
    <>
      <header>
        <svg
          width="39"
          height="39"
          viewBox="-21 -21 42 42"
          fill="none"
          stroke="#6654dc"
          strokeWidth="2.6"
          aria-hidden="true"
        >
          <ellipse rx="20" ry="9" transform="rotate(-40)" />
          <ellipse rx="20" ry="9" transform="rotate(40)" />
          <circle r="3" fill="#6654dc" />
        </svg>
        Orbit<small>STEAM LAB</small>
      </header>
      <main>
        <nav aria-label="Lessons">
          {lessonModes.map((lessonIndex) => {
            const item = lessons[lessonIndex];
            const showSubject =
              lessonIndex === 0 || item.subject !== lessons[lessonIndex - 1].subject;
            return (
              <div key={item.title}>
                {showSubject && <small>{item.subject.toUpperCase()}</small>}
                <button
                  type="button"
                  className={lessonIndex === mode ? "on" : ""}
                  aria-current={lessonIndex === mode ? "page" : undefined}
                  onClick={() => selectLesson(lessonIndex)}
                >
                  <span>{item.icon}</span>
                  {item.title}
                </button>
              </div>
            );
          })}
        </nav>
        <section>
          <div className="row">
            <div>
              <small>{lesson.subject.toUpperCase()}</small>
              <h1>{lesson.title}</h1>
            </div>
            <button type="button" id="edit" onClick={openInputs}>
              ⚙ Inputs
            </button>
          </div>
          <p>{lesson.description}</p>
          <article>
            <div id="stage">
              <LessonCanvas mode={mode} frame={frame} target={values[1] ?? ""} />
              <div id="key">
                {lesson.legends.map((legend, legendIndex) => (
                  <span key={legend}>
                    <b style={{ color: colors[legendIndex] }}>●</b> {legend}
                  </span>
                ))}
              </div>
            </div>
            <footer>
              <button type="button" aria-label="Restart" onClick={() => goTo(0)}>
                ↺
              </button>
              <button
                type="button"
                aria-label="Previous step"
                disabled={index === 0}
                onClick={() => goTo(index - 1)}
              >
                ◀
              </button>
              <button
                type="button"
                className="primary"
                id="play"
                aria-label={playing ? "Pause" : "Play"}
                onClick={() => {
                  if (playing) setPlaying(false);
                  else {
                    if (index === frames.length - 1) setIndex(0);
                    setPlaying(true);
                  }
                }}
              >
                {playing ? "Ⅱ" : "▶"}
              </button>
              <button
                type="button"
                aria-label="Next step"
                disabled={index === frames.length - 1}
                onClick={() => goTo(index + 1)}
              >
                ▶
              </button>
              <input
                type="range"
                min="0"
                max={frames.length - 1}
                step="1"
                aria-label="Step"
                value={index}
                onChange={(event) => goTo(Number(event.target.value))}
              />
              <span id="count">
                {index + 1} / {frames.length}
              </span>
              <select
                aria-label="Playback speed"
                value={speed}
                onChange={(event) => setSpeed(Number(event.target.value))}
              >
                {playbackSpeeds.map((playbackSpeed) => (
                  <option key={playbackSpeed} value={playbackSpeed}>
                    {playbackSpeed}×
                  </option>
                ))}
              </select>
            </footer>
          </article>
          <aside aria-live="polite">
            <small>STEP {index + 1}</small>
            <h2>{frame.title}</h2>
            <p>{frame.why}</p>
            <p id="tip">{lesson.tip}</p>
          </aside>
        </section>
      </main>
      <dialog ref={dialogRef}>
        <form onSubmit={submitInputs}>
          <h2>Customize animation</h2>
          <div id="fields">
            {lesson.fields.map((field, fieldIndex) => (
              <label key={field}>
                {field}
                <input
                  required
                  value={draft[fieldIndex] ?? ""}
                  onChange={(event) =>
                    setDraft((current) =>
                      current.map((value, index) =>
                        index === fieldIndex ? event.target.value : value,
                      ),
                    )
                  }
                />
              </label>
            ))}
          </div>
          <p id="error" role="alert">
            {error}
          </p>
          <div className="row">
            <button type="button" onClick={() => dialogRef.current?.close()}>
              Cancel
            </button>
            <button className="primary">Generate animation</button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export default App;
