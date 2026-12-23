/**
 * Timing drill model. Positions are in yards: [downfield, lateral], with the
 * line of scrimmage at 0 and the quarterback behind it. The whole point of the
 * drill is that the ball has to leave before the receiver breaks.
 */
export type Yards = readonly [number, number];

export type Route = {
  name: string;
  tip: string;
  /** Start, break point, direction after the break. */
  path: readonly [Yards, Yards, Yards];
  /** Curls sit down at the end instead of running on. */
  settles?: boolean;
};

export type ThrowCall = "early" | "caught" | "dime" | "late" | "sack";

export const QB: Yards = [-6, 0];
export const RUN_SPEED = 5;
export const BALL_FLIGHT = 0.8;
/** Seconds after the break when the window is widest. */
const WINDOW_AFTER_BREAK = 0.5;

export const ROUTES: readonly Route[] = [
  {
    name: "Curl",
    tip: "He runs twelve yards and turns back to you.",
    path: [[0, 15], [12, 15], [9.5, 12.5]],
    settles: true,
  },
  {
    name: "Out",
    tip: "Hard cut to the sideline at ten.",
    path: [[0, 12], [10, 12], [10.5, 24]],
  },
  {
    name: "Slant",
    tip: "Three steps and he’s across your face. This one is quick.",
    path: [[0, 17], [5, 17], [13, 6]],
  },
  {
    name: "Post",
    tip: "Twelve yards, then he bends for the goalposts.",
    path: [[0, 18], [12, 18], [24, 8]],
  },
  {
    name: "Corner",
    tip: "He sells the inside, then breaks for the pylon.",
    path: [[0, 12], [11, 12], [21, 23]],
  },
];

const dist = (a: Yards, b: Yards) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function breakTime(route: Route): number {
  return dist(route.path[0], route.path[1]) / RUN_SPEED;
}

export function idealRelease(route: Route): number {
  return breakTime(route) + WINDOW_AFTER_BREAK - BALL_FLIGHT;
}

export function receiverAt(route: Route, t: number): Yards {
  const [start, cut, end] = route.path;
  const tb = breakTime(route);
  const from = t <= tb ? start : cut;
  const to = t <= tb ? cut : end;
  const length = dist(from, to);
  let run = Math.max(0, t <= tb ? t : t - tb) * RUN_SPEED;
  if (t > tb && route.settles) run = Math.min(run, length);
  const k = run / length;
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
}

export function judge(route: Route, release: number | null): ThrowCall {
  if (release === null) return "sack";
  const off = release - idealRelease(route);
  if (off < -0.32) return "early";
  if (off > 0.34) return "late";
  return Math.abs(off) <= 0.14 ? "dime" : "caught";
}

export const isCompletion = (call: ThrowCall) =>
  call === "dime" || call === "caught";
