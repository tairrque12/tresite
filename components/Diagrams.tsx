import type { ReactNode } from "react";

/** Chalkboard diagrams for the playbook rows. Drawn, not decorative: each one
 *  shows the thing being coached. Lines use pathLength=1 so CSS can draw them. */
function Board({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 420 200" className="play-svg" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

const O = ({ x, y, on = false }: { x: number; y: number; on?: boolean }) => (
  <circle cx={x} cy={y} r="11" className={on ? "o on" : "o"} />
);
const X = ({ x, y }: { x: number; y: number }) => (
  <path className="x" d={`M${x - 9} ${y - 9}l18 18m0-18l-18 18`} />
);
const Run = ({ d }: { d: string }) => (
  <path className="run" pathLength={1} d={d} />
);

export function DropBackDiagram() {
  return (
    <Board label="Diagram: five-step drop from under center, then a throw past two defenders">
      <path className="los" d="M170 10V190" />
      {[52, 76, 124, 148].map((y) => (
        <O key={y} x={156} y={y} />
      ))}
      <O x={156} y={100} />
      {[134, 116, 98, 80, 62].map((x, i) => (
        <ellipse key={x} className="step" cx={x} cy={i % 2 ? 108 : 92} rx="8" ry="4" />
      ))}
      <O x={34} y={100} on />
      <X x={236} y={76} />
      <X x={262} y={132} />
      <Run d="M50 92C130 20 290 6 382 52" />
      <path className="tip" d="M368 36l16 17-23 4" />
    </Board>
  );
}

export function RouteTreeDiagram() {
  return (
    <Board label="Diagram: the route tree with slant, out, curl, corner, post, and go">
      <path className="los" d="M40 10V190" />
      <O x={40} y={110} on />
      <Run d="M54 110H396" />
      <Run d="M120 110L196 178" />
      <Run d="M190 110H200V36" />
      <Run d="M250 110H262L236 138" />
      <Run d="M300 110L372 40" />
      <Run d="M300 110L372 180" />
      <g className="tag">
        <text x="200" y="192">Slant</text>
        <text x="184" y="26">Out</text>
        <text x="212" y="154">Curl</text>
        <text x="352" y="30">Corner</text>
        <text x="378" y="194">Post</text>
        <text x="384" y="98">Go</text>
      </g>
    </Board>
  );
}

export function HuddleDiagram() {
  const others = Array.from({ length: 10 }, (_, i) => {
    const a = ((i * 27 - 122 + 90) * Math.PI) / 180;
    return [210 + Math.cos(a) * 104, 92 - Math.sin(a) * -74] as const;
  });
  return (
    <Board label="Diagram: ten teammates in a huddle around the player making the call">
      {others.map(([x, y], i) => (
        <g key={i}>
          <path
            className="call"
            d={`M${210 + (x - 210) * 0.3} ${92 + (y - 92) * 0.3}L${210 + (x - 210) * 0.76} ${92 + (y - 92) * 0.76}`}
          />
          <O x={x} y={y} />
        </g>
      ))}
      <O x={210} y={92} on />
    </Board>
  );
}

export function CharacterDiagram() {
  return (
    <Board label="Diagram: one player at the center with rings growing outward">
      {[34, 58, 84].map((r) => (
        <circle key={r} className="run" pathLength={1} cx="210" cy="100" r={r} />
      ))}
      <O x={210} y={100} on />
      <g className="tag">
        <text x="306" y="60">Accountability</text>
        <text x="306" y="106">Discipline</text>
        <text x="306" y="152">Faith</text>
      </g>
      <path className="lead" d="M298 56L276 62M298 102H270M298 148L240 114" />
    </Board>
  );
}
