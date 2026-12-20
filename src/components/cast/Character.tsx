import { useId, type CSSProperties, type ReactNode } from "react";
import type { CastId } from "@/lib/campaign/cast";
import type { Look } from "@/lib/campaign/progress";
import type { Mood } from "@/lib/campaign/types";
import { playerPuppet } from "./player";
import { PUPPETS, type Puppet } from "./puppets";
import "./rig.css";

/** Brows are [dy, angle] for the left and the right one; a positive angle pushes the inner tip down. */
const FACE: Record<Mood, { brows: [number, number, number, number]; lid: number; mouth: string; tilt: number; dy: number }> = {
  neutro: { brows: [0, 0, 0, 0], lid: 1, mouth: "M-17 0 Q0 4 17 0", tilt: 0, dy: 0 },
  feliz: { brows: [-4, -5, -4, -5], lid: 0.82, mouth: "M-20 -4 Q0 15 20 -4", tilt: -2, dy: 0 },
  bravo: { brows: [6, 15, 6, 15], lid: 0.74, mouth: "M-17 5 Q0 -7 17 5", tilt: 1.5, dy: 3 },
  triste: { brows: [0, -15, 0, -15], lid: 0.72, mouth: "M-15 5 Q0 -5 15 5", tilt: 3, dy: 5 },
  surpreso: { brows: [-12, -4, -12, -4], lid: 1.24, mouth: "M-9 1 Q0 6 9 1", tilt: 0, dy: -5 },
  desconfiado: { brows: [5, 9, -9, -5], lid: 0.6, mouth: "M-16 3 Q2 4 17 -4", tilt: -3, dy: 0 },
  medo: { brows: [-7, -15, -7, -15], lid: 1.16, mouth: "M-15 3 Q-7 -3 0 2 Q8 6 15 1", tilt: 2, dy: 2 },
};

/** Heads are drawn small and then enlarged towards the shoulders: the expression is what matters. */
const HEAD = "translate(200 304) scale(1.14) translate(-200 -266)";

function Eye({ x, y, iris, flip, lashes }: { x: number; y: number; iris: string; flip?: boolean; lashes?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1.16 : 1.16} 1.16)`}>
      <g className="rig-lid">
        <g className="rig-blink">
          <path d="M-14 1 Q-7 -8 2 -8.5 Q10 -7.5 14 0 Q7 6.5 -1 6.5 Q-10 6 -14 1Z" fill="#f4ead9" />
          <circle cx="1" cy="-1" r="6" fill={iris} />
          <circle cx="1" cy="-1" r="3" fill="#120d0b" />
          <circle cx={flip ? 3 : -1} cy="-3.4" r="1.7" fill="#fff" />
          <path d="M-15 2 Q-7 -10.5 2 -10.5 Q11 -9.5 15 0" fill="none" stroke="#1a110e" strokeWidth={lashes ? 4.4 : 3.4} strokeLinecap="round" />
          {lashes && <path d="M-14 0 L-20 -5 M-11 -4.500 L-16 -10" stroke="#1a110e" strokeWidth="2.6" strokeLinecap="round" />}
        </g>
      </g>
    </g>
  );
}

export interface CharacterProps {
  who: CastId;
  mood?: Mood;
  speaking?: boolean;
  /** The player's own face and how far the career has gone. */
  look?: Look;
  stage?: number;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

export function Character({ who, mood = "neutro", speaking, look, stage = 0, className, style, title }: CharacterProps) {
  const id = useId();
  const p: Puppet = who === "voce" ? playerPuppet(look, stage) : PUPPETS[who];
  const face = FACE[mood];
  const [ldy, lrot, rdy, rrot] = face.brows;
  const eyeY = p.eyeY ?? 172;
  const gap = p.eyeGap ?? 31;
  const mouthY = p.mouthY ?? 228;
  const hidden = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  const part = (node?: ReactNode | ((clip: string) => ReactNode)) => (typeof node === "function" ? node(`url(#${id}face)`) : node);

  return (
    <svg
      viewBox="0 0 400 520"
      className={`rig ${speaking ? "rig-speaking" : ""} ${className ?? ""}`}
      style={{ "--lid": face.lid, "--beat": `${(who.charCodeAt(0) % 7) * -0.7}s`, ...style } as CSSProperties}
      preserveAspectRatio="xMidYMax slice"
      {...hidden}
    >
      <defs>
        <clipPath id={`${id}face`}>
          <path d={p.head} />
        </clipPath>
      </defs>
      <g className="rig-breathe">
        <g transform={HEAD}>
          <g className="rig-head" style={{ transform: `translateY(${face.dy}px) rotate(${face.tilt}deg)` }}>
            {part(p.back)}
          </g>
        </g>
        {part(p.body)}
        <g transform={HEAD}>
        <g className="rig-head" style={{ transform: `translateY(${face.dy}px) rotate(${face.tilt}deg)` }}>
          {p.ears !== false && (
            <g fill={p.skin}>
              <ellipse cx={p.ears?.[0] ?? 137} cy={p.ears?.[2] ?? 178} rx="11" ry="18" />
              <ellipse cx={p.ears?.[1] ?? 263} cy={p.ears?.[2] ?? 178} rx="11" ry="18" fill={p.shade} />
            </g>
          )}
          <path d={p.head} fill={p.skin} />
          <g clipPath={`url(#${id}face)`}>
            {/* The lamp is on the left: the right third of every face stays in the dark. */}
            <path d="M222 60 C214 120 232 150 226 178 C222 204 236 214 226 240 C222 256 206 270 204 290 L300 290 L300 60Z" fill={p.shade} />
            <path d={`M140 ${eyeY - 12} Q168 ${eyeY - 26} 196 ${eyeY - 8} L196 ${eyeY + 4} Q168 ${eyeY - 10} 144 ${eyeY + 4}Z`} fill={p.shade} opacity=".55" />
            {p.blush && <ellipse cx="160" cy={eyeY + 32} rx="20" ry="12" fill={p.blush} opacity=".35" />}
            <path d="M120 100 C122 190 138 236 176 262" fill="none" stroke="var(--luz)" strokeWidth="9" opacity=".3" />
          </g>
          {part(p.skinDetail)}
          <path
            d={p.nose ?? `M199 ${eyeY + 4} C195 ${eyeY + 20} 187 ${eyeY + 32} 189 ${eyeY + 37} C193 ${eyeY + 43} 205 ${eyeY + 43} 211 ${eyeY + 37}`}
            fill="none"
            stroke={p.line}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Eye x={200 - gap} y={eyeY} iris={p.iris} lashes={p.lashes} />
          <Eye x={200 + gap} y={eyeY} iris={p.iris} lashes={p.lashes} flip />
          <g fill="none" stroke={p.brow} strokeWidth={p.browWidth ?? 6} strokeLinecap="round">
            <path
              className="rig-brow"
              style={{ transform: `translateY(${ldy}px) rotate(${lrot}deg)`, transformOrigin: `${200 - gap}px ${eyeY - 20}px` }}
              d={`M${200 - gap - 17} ${eyeY - 17} Q${200 - gap - 4} ${eyeY - 27} ${200 - gap + 17} ${eyeY - 19}`}
            />
            <path
              className="rig-brow"
              style={{ transform: `translateY(${rdy}px) rotate(${-rrot}deg)`, transformOrigin: `${200 + gap}px ${eyeY - 20}px` }}
              d={`M${200 + gap + 17} ${eyeY - 17} Q${200 + gap + 4} ${eyeY - 27} ${200 + gap - 17} ${eyeY - 19}`}
            />
          </g>
          <g transform={`translate(200 ${mouthY})`}>
            <path className="rig-rest" d={face.mouth} fill="none" stroke={p.lips ?? p.line} strokeWidth={p.lips ? 6.5 : 4} strokeLinecap="round" />
            <path className="rig-small" d="M-11 -2 Q0 -6 11 -2 Q8 8 0 8 Q-8 8 -11 -2Z" fill="#3a1512" stroke={p.lips ?? p.line} strokeWidth={p.lips ? 4.5 : 2.6} strokeLinejoin="round" />
            <g className="rig-wide">
              <path d="M-16 -4 Q0 -8 16 -4 Q13 14 0 14 Q-13 14 -16 -4Z" fill="#3a1512" stroke={p.lips ?? p.line} strokeWidth={p.lips ? 4.5 : 2.6} strokeLinejoin="round" />
              <path d="M-12 -3.500 Q0 -6.500 12 -3.500 L11 0 Q0 -2 -11 0Z" fill="#f4ead9" />
            </g>
          </g>
          {part(p.front)}
        </g>
        </g>
      </g>
    </svg>
  );
}
