import type { ReactNode } from "react";
import type { Look } from "@/lib/campaign/progress";
import { Star, type Puppet } from "./puppets";

export const SKINS = [
  { name: "muito clara", skin: "#f0cbb0", shade: "#b98a70", line: "#8a5844" },
  { name: "clara", skin: "#dda783", shade: "#a26c52", line: "#764534" },
  { name: "morena", skin: "#c08a63", shade: "#845338", line: "#5a3424" },
  { name: "negra", skin: "#94593d", shade: "#5f3524", line: "#40211a" },
  { name: "negra escura", skin: "#6a3d2b", shade: "#40231a", line: "#2a1410" },
];

export const TONES = [
  { name: "preto", base: "#231a1a", light: "#463737" },
  { name: "castanho", base: "#4a2c1e", light: "#744a33" },
  { name: "ruivo", base: "#8a3e22", light: "#bd6538" },
  { name: "loiro", base: "#b48a4a", light: "#dcb97d" },
  { name: "grisalho", base: "#7f7c7c", light: "#a9a6a4" },
];

type Tone = (typeof TONES)[number];

export const HAIRS: { name: string; ears: boolean; back: (t: Tone) => ReactNode; front: (t: Tone) => ReactNode }[] = [
  {
    name: "curto",
    ears: true,
    back: (t) => <path d="M134 158 C124 98 156 62 202 62 C250 62 276 98 266 158Z" fill={t.base} />,
    front: (t) => (
      <>
        <path d="M136 152 C128 98 156 66 206 66 C250 66 272 100 264 150 C260 130 254 118 242 112 C216 116 178 112 162 100 C150 114 142 130 136 152Z" fill={t.base} />
        <path d="M162 88 Q196 70 236 86" fill="none" stroke={t.light} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "ondulado",
    ears: false,
    back: (t) => (
      <path d="M116 190 C102 104 148 62 204 62 C262 62 300 104 284 190 C276 214 288 232 276 252 C262 268 244 258 240 244 L160 244 C154 260 134 266 124 250 C114 232 124 214 116 190Z" fill={t.base} />
    ),
    front: (t) => (
      <>
        <path d="M136 168 C122 104 160 70 208 72 C252 74 274 108 264 166 C256 148 252 130 238 118 C210 100 178 110 164 130 C154 146 148 160 136 168Z" fill={t.base} />
        <path d="M150 112 C172 82 214 78 242 98 M128 196 C120 212 130 226 124 242 M274 196 C282 212 272 226 278 242" fill="none" stroke={t.light} strokeWidth="4.500" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "liso comprido",
    ears: false,
    back: (t) => <path d="M118 300 C112 220 104 64 202 62 C300 64 290 220 284 300 C262 316 244 306 240 288 L160 288 C156 306 138 316 118 300Z" fill={t.base} />,
    front: (t) => (
      <>
        <path d="M134 210 C120 110 152 68 202 68 C252 68 282 110 268 210 C258 176 258 140 248 120 L152 120 C144 142 144 176 134 210Z" fill={t.base} />
        <path d="M152 120 L248 120 L246 132 L154 132Z" fill={t.light} opacity=".7" />
        <path d="M166 84 Q200 72 238 86" fill="none" stroke={t.light} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "crespo",
    ears: false,
    back: (t) => (
      <g fill={t.base}>
        <circle cx="200" cy="112" r="92" />
        <circle cx="122" cy="156" r="36" />
        <circle cx="278" cy="156" r="36" />
        <circle cx="132" cy="200" r="28" />
        <circle cx="268" cy="200" r="28" />
      </g>
    ),
    front: (t) => (
      <>
        <g fill={t.base}>
          <circle cx="150" cy="112" r="22" />
          <circle cx="180" cy="98" r="24" />
          <circle cx="214" cy="96" r="24" />
          <circle cx="246" cy="110" r="22" />
          <circle cx="138" cy="138" r="15" />
          <circle cx="262" cy="138" r="15" />
        </g>
        <g fill="none" stroke={t.light} strokeWidth="4" strokeLinecap="round">
          <path d="M142 64 q10 -10 22 -8 M190 42 q12 -6 24 0 M236 58 q12 4 16 14 M132 104 q4 -10 14 -12" />
        </g>
      </>
    ),
  },
  {
    name: "preso em coque",
    ears: true,
    back: (t) => (
      <>
        <circle cx="200" cy="48" r="30" fill={t.base} />
        <path d="M184 38 Q200 26 218 40" fill="none" stroke={t.light} strokeWidth="4" strokeLinecap="round" />
        <path d="M134 158 C124 100 156 64 202 64 C250 64 276 100 266 158Z" fill={t.base} />
      </>
    ),
    front: (t) => (
      <>
        <path d="M138 148 C134 100 162 70 200 70 C240 70 266 100 262 148 C252 116 232 98 200 96 C168 98 148 116 138 148Z" fill={t.base} />
        <path d="M152 110 Q170 84 196 78 M248 110 Q230 84 206 78" fill="none" stroke={t.light} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "raspado",
    ears: true,
    back: () => null,
    front: (t) => <path d="M140 138 C138 100 164 82 200 82 C236 82 262 100 260 138 C250 114 228 104 200 104 C172 104 150 114 140 138Z" fill={t.base} opacity=".55" />,
  },
];

const Coat = ({ stage }: { stage: number }) => {
  if (stage === 0) {
    return (
      <>
        <path d="M58 520 C62 416 92 366 152 340 L248 340 C308 366 338 416 342 520Z" fill="#d9d0bd" />
        <path d="M212 340 L248 340 C308 366 338 416 342 520 L218 520Z" fill="#a49a86" />
        <path d="M156 324 L200 374 L244 324 L258 348 L226 392 L200 374 L174 392 L142 348Z" fill="#f2e8d4" />
        <path d="M118 360 L140 520 M282 360 L260 520" stroke="#5a3a24" strokeWidth="15" />
      </>
    );
  }
  if (stage === 1) {
    return (
      <>
        <path d="M58 520 C62 416 92 366 152 340 L248 340 C308 366 338 416 342 520Z" fill="#d9d0bd" />
        <path d="M212 340 L248 340 C308 366 338 416 342 520 L218 520Z" fill="#a49a86" />
        <path d="M126 356 L154 346 L196 446 L196 520 L112 520Z" fill="#2c5150" />
        <path d="M274 356 L246 346 L204 446 L204 520 L288 520Z" fill="#1c3837" />
        <path d="M156 324 L200 374 L244 324 L258 348 L226 392 L200 374 L174 392 L142 348Z" fill="#f2e8d4" />
        <path d="M190 374 L210 374 L216 392 L207 446 L193 446 L184 392Z" fill="#8a2f2a" />
      </>
    );
  }
  return (
    <>
      <path d="M40 520 C44 410 80 358 152 330 L248 330 C320 358 356 410 360 520Z" fill="#8c744e" />
      <path d="M212 330 L248 330 C320 358 356 410 360 520 L220 520Z" fill="#5c4a2f" />
      <path d="M160 328 L200 374 L240 328 L248 352 L218 440 L182 440 L152 352Z" fill="#f2e8d4" />
      <path d="M192 374 L208 374 L214 392 L206 446 L194 446 L186 392Z" fill={stage === 2 ? "#8a2f2a" : "#1c3837"} />
      <path d="M152 304 C128 318 112 348 118 374 L154 412 L200 520 L140 520 L98 422Z" fill="#a98f62" />
      <path d="M248 304 C272 318 288 348 282 374 L246 412 L200 520 L260 520 L302 422Z" fill="#6f5a3a" />
      {stage >= 3 && <Star x={128} y={428} />}
    </>
  );
};

const FEDORA = (
  <>
    <path d="M88 132 C122 112 278 112 312 132 C320 140 310 146 298 144 C250 132 150 132 102 144 C90 146 80 140 88 132Z" fill="#4a3d28" />
    <path d="M134 122 C132 72 142 40 170 36 C186 34 194 44 204 44 C216 44 226 34 240 36 C264 42 268 74 266 122 C230 112 170 112 134 122Z" fill="#8c744e" />
    <path d="M204 44 C216 44 226 34 240 36 C264 42 268 74 266 122 C250 116 230 115 212 114 C222 86 218 60 204 44Z" fill="#5c4a2f" />
    <path d="M135 102 C174 92 226 92 266 102 L266 122 C230 112 170 112 134 122Z" fill="#2a1f17" />
  </>
);

/** The detective the player built, dressed for the rank: shirt, vest, trench coat, badge and hat. */
export function playerPuppet(look: Look = { skin: 1, hair: 0, tone: 0 }, stage = 0): Puppet {
  const skin = SKINS[look.skin] ?? SKINS[1];
  const tone = TONES[look.tone] ?? TONES[0];
  const hair = HAIRS[look.hair] ?? HAIRS[0];
  return {
    ...skin,
    iris: "#4a3524",
    brow: tone.base,
    browWidth: 6,
    head: "M142 148 C140 106 164 84 200 84 C236 84 260 106 258 148 C260 194 246 226 222 248 C211 257 189 257 178 248 C154 226 140 194 142 148Z",
    ears: hair.ears ? [139, 261, 178] : false,
    back: hair.back(tone),
    body: (
      <>
        <path d="M170 230 L168 330 Q200 372 232 330 L230 230Z" fill={skin.skin} />
        <path d="M170 252 Q200 292 230 250 L232 330 Q214 352 206 356 Q212 300 170 268Z" fill={skin.shade} />
        <Coat stage={stage} />
        <path d="M62 504 C70 416 100 370 146 346" fill="none" stroke="var(--luz)" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      </>
    ),
    front: (
      <>
        {hair.front(tone)}
        {stage >= 3 && FEDORA}
      </>
    ),
  };
}
