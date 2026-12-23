"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { capturePostHogEvent, captureWaitlistCta } from "@/lib/posthog";
import {
  BALL_FLIGHT,
  QB,
  ROUTES,
  breakTime,
  idealRelease,
  isCompletion,
  judge,
  receiverAt,
  type ThrowCall,
  type Yards,
} from "@/lib/timing-drill";

type Phase = "ready" | "live" | "result" | "done";

const CALLS: Record<ThrowCall, { title: string; body: string }> = {
  dime: { title: "Dime", body: "Out of your hand before his break. That’s the throw." },
  caught: { title: "Complete", body: "He got it. A touch cleaner and he’s running after the catch." },
  early: { title: "Too early", body: "The ball beat him there. Let him get closer to the break." },
  late: { title: "Picked off", body: "You waited to see him open. By then the corner saw it too." },
  sack: { title: "Sacked", body: "The ball never came out. Trust the route and let it go." },
};

const VERDICTS = [
  "Every quarterback starts here. Run it back.",
  "You felt one. Now do it again on purpose.",
  "The timing is coming. Throw to the spot, not the man.",
  "That’s a good series. The misses are fractions of a second.",
  "One off perfect. You’re throwing guys open.",
  "Five for five. Come do it with a real ball.",
];

const lerp = (a: Yards, b: Yards, k: number): Yards => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
];

type Sim = {
  t: number;
  release: number | null;
  target: Yards | null;
  defender: Yards;
  call: ThrowCall | null;
};

const freshSim = (index: number): Sim => {
  const [start] = ROUTES[index].path;
  return {
    t: 0,
    release: null,
    target: null,
    defender: [start[0] + 5, start[1] - 1.2],
    call: null,
  };
};

function draw(canvas: HTMLCanvasElement, index: number, sim: Sim) {
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  if (!W || !H) return;
  if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Wide boards run left to right, tall boards run bottom to top.
  const wide = W > H;
  const along = wide ? W : H;
  const across = wide ? H : W;
  const s = Math.min(along / 35, across / 28);
  const los = wide ? along * 0.27 : 8.5 * s;
  const mid = (across - 23 * s) / 2;
  const at = ([d, l]: Yards): [number, number] =>
    wide ? [los + d * s, mid + l * s] : [mid + l * s, H - los - d * s];

  ctx.fillStyle = "#0a6b3b";
  ctx.fillRect(0, 0, W, H);

  // Mowed five-yard strips and yard lines.
  const first = -Math.ceil(los / s / 5) * 5;
  const last = (along - los) / s;
  for (let d = first; d <= last; d += 5) {
    const [x, y] = at([d, 0]);
    if ((d / 5) % 2) {
      ctx.fillStyle = "#0b7541";
      if (wide) ctx.fillRect(x, 0, 5 * s, H);
      else ctx.fillRect(0, y - 5 * s, W, 5 * s);
    }
  }
  for (let d = first; d <= last; d += 5) {
    const [x, y] = at([d, 0]);
    ctx.fillStyle = d === 0 ? "#fff" : "rgba(255,255,255,.34)";
    const w = d === 0 ? 4 : 2;
    if (wide) ctx.fillRect(x - w / 2, 0, w, H);
    else ctx.fillRect(0, y - w / 2, W, w);
  }

  const route = ROUTES[index];
  const [start, cut, end] = route.path.map(at);
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.moveTo(...start);
  ctx.lineTo(...cut);
  ctx.lineTo(...end);
  ctx.stroke();
  ctx.setLineDash([]);
  const a = Math.atan2(end[1] - cut[1], end[0] - cut[0]);
  ctx.beginPath();
  for (const turn of [2.5, -2.5]) {
    ctx.moveTo(...end);
    ctx.lineTo(end[0] + 13 * Math.cos(a + turn), end[1] + 13 * Math.sin(a + turn));
  }
  ctx.stroke();

  const r = Math.max(10, s * 0.85);
  const player = (p: Yards, label: string) => {
    const [x, y] = at(p);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.fillStyle = "#0a0b0a";
    ctx.font = `700 ${r * 0.95}px ${getComputedStyle(canvas).fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y + r * 0.08);
  };

  const defender = () => {
    const [dx, dy] = at(sim.defender);
    ctx.strokeStyle = "#0a0b0a";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(dx - r * 0.7, dy - r * 0.7);
    ctx.lineTo(dx + r * 0.7, dy + r * 0.7);
    ctx.moveTo(dx + r * 0.7, dy - r * 0.7);
    ctx.lineTo(dx - r * 0.7, dy + r * 0.7);
    ctx.stroke();
    ctx.lineCap = "butt";
  };

  if (sim.target) {
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(...at(sim.target), r * 1.7, 0, Math.PI * 2);
    ctx.stroke();
  }

  // On a pick the corner ends up in front of the receiver.
  const picked = sim.call === "late";
  if (!picked) defender();
  player(QB, "QB");
  player(receiverAt(route, sim.t), "WR");
  if (picked) defender();

  const flight =
    sim.release === null ? 0 : Math.min(1, (sim.t - sim.release) / BALL_FLIGHT);
  const from: Yards = [QB[0] + 1.1, QB[1] + 1.1];
  const ground = at(sim.target ? lerp(from, sim.target, flight) : from);
  const next = at(sim.target ?? [10, 10]);
  const origin = at(from);
  const lift = Math.sin(Math.PI * flight);
  if (lift > 0.02) {
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.beginPath();
    ctx.ellipse(ground[0], ground[1], r * 0.6, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(ground[0], ground[1] - lift * s * 3);
  ctx.rotate(Math.atan2(next[1] - origin[1], next[0] - origin[0]));
  ctx.scale(1 + lift * 0.45, 1 + lift * 0.45);
  ctx.fillStyle = "#8a4a22";
  ctx.beginPath();
  ctx.moveTo(-r * 0.85, 0);
  ctx.quadraticCurveTo(0, -r * 0.85, r * 0.85, 0);
  ctx.quadraticCurveTo(0, r * 0.85, -r * 0.85, 0);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.32, 0);
  ctx.lineTo(r * 0.32, 0);
  ctx.stroke();
  ctx.restore();
}

export function TimingDrill() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Sim>(freshSim(0));
  const frame = useRef(0);
  const started = useRef(false);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [calls, setCalls] = useState<ThrowCall[]>([]);
  const [offBy, setOffBy] = useState<number | null>(null);

  const route = ROUTES[index];
  const lastCall = calls[calls.length - 1];
  const completions = calls.filter(isCompletion).length;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const paint = () => draw(canvas, index, sim.current);
    paint();
    document.fonts?.ready.then(paint);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [index]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const snap = useCallback(() => {
    if (!started.current) {
      started.current = true;
      capturePostHogEvent("timing_drill_started");
    }
    const play = ROUTES[index];
    const tb = breakTime(play);
    const whistle = tb + 1.15;
    const state = (sim.current = freshSim(index));
    let previous = performance.now();
    setPhase("live");

    const finish = (call: ThrowCall) => {
      setCalls((list) => [...list, call]);
      setOffBy(state.release === null ? null : state.release - idealRelease(play));
      setPhase("result");
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      state.t += dt;

      // The corner plays the stem, reacts late to the break, then closes.
      const receiver = receiverAt(play, state.t);
      const reacted = state.t > tb + 0.3;
      const jump = state.call === "late" && state.target;
      const goal: Yards = jump
        ? state.target!
        : reacted
          ? receiver
          : [Math.max(state.defender[0], receiver[0] + 2.6), play.path[0][1] - 1.2];
      const gap = Math.hypot(goal[0] - state.defender[0], goal[1] - state.defender[1]);
      const reach = (jump ? 11 : 5.4) * dt;
      if (gap > 0.01)
        state.defender = lerp(state.defender, goal, Math.min(1, reach / gap));

      if (canvasRef.current) draw(canvasRef.current, index, state);

      if (state.release !== null && state.t >= state.release + BALL_FLIGHT)
        return finish(state.call!);
      if (state.release === null && state.t >= whistle) return finish("sack");
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [index]);

  const throwBall = useCallback(() => {
    const state = sim.current;
    if (state.release !== null) return;
    const play = ROUTES[index];
    state.release = state.t;
    state.call = judge(play, state.t);
    state.target = receiverAt(
      play,
      // An early ball still goes to the spot, he just isn't there yet.
      state.call === "early"
        ? idealRelease(play) + BALL_FLIGHT
        : state.t + BALL_FLIGHT
    );
  }, [index]);

  const goTo = (next: number) => {
    sim.current = freshSim(next);
    setIndex(next);
    setPhase("ready");
    if (next === index && canvasRef.current)
      draw(canvasRef.current, next, sim.current);
  };

  const act = () => {
    if (phase === "ready") snap();
    else if (phase === "live") throwBall();
    else if (phase === "result") {
      if (index < ROUTES.length - 1) goTo(index + 1);
      else {
        capturePostHogEvent("timing_drill_completed", { completions });
        setPhase("done");
      }
    } else {
      setCalls([]);
      goTo(0);
    }
  };

  const label = {
    ready: "Snap it",
    live: "Throw",
    result: index < ROUTES.length - 1 ? "Next play" : "See your line",
    done: "Run it back",
  }[phase];

  let title: string = route.name;
  let body: string = route.tip;
  if (phase === "result" && lastCall) {
    title = CALLS[lastCall].title;
    body = CALLS[lastCall].body;
  } else if (phase === "done") {
    title = `${completions} for ${ROUTES.length}`;
    body = VERDICTS[completions];
  }

  return (
    <section className="drill" id="drill" aria-labelledby="drill-heading">
      <div className="ss-wrap">
        <div className="drill-head">
          <h2 id="drill-heading" className="ss-display">
            Throw it before he’s open
          </h2>
          <p>
            Most young quarterbacks wait until they see it. Snap the ball,
            watch the route, and let it go just before the break. Five plays.
          </p>
        </div>

        <div className="drill-board">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Field diagram: receiver running a ${route.name.toLowerCase()} route against one defender`}
            onPointerDown={() => phase === "live" && throwBall()}
          />
          <div className="drill-side">
            <ol className="drill-pips" aria-label={`${completions} completions so far`}>
              {ROUTES.map((r, i) => (
                <li
                  key={r.name}
                  data-state={
                    calls[i]
                      ? isCompletion(calls[i])
                        ? "hit"
                        : "miss"
                      : i === index
                        ? "now"
                        : undefined
                  }
                >
                  {r.name}
                </li>
              ))}
            </ol>
            <div className="drill-call" aria-live="polite">
              <h3>{title}</h3>
              <p>{body}</p>
              {phase === "result" && offBy !== null ? (
                <p className="drill-off">
                  {Math.abs(offBy) < 0.05
                    ? "Right on time"
                    : `${Math.abs(offBy).toFixed(2)} seconds ${offBy < 0 ? "early" : "late"}`}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              className="ss-btn drill-go"
              // Press, not release: timing is the whole drill.
              onPointerDown={(event) => {
                if (phase === "live" && event.button === 0) throwBall();
              }}
              onKeyDown={(event) => {
                if (phase === "live" && (event.key === " " || event.key === "Enter")) {
                  event.preventDefault();
                  throwBall();
                }
              }}
              onClick={act}
            >
              {label}
            </button>
            {phase === "done" ? (
              <Link
                className="drill-link"
                href="/#waitlist"
                onClick={() => captureWaitlistCta("drill")}
              >
                Do it on a real field
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
