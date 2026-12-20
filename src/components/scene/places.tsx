import type { ReactNode } from "react";
import type { PlaceId } from "@/lib/campaign/types";

export interface Place {
  name: string;
  /** Colour of the lamp: it also draws the line of light on every shoulder. */
  light: string;
  rain?: "out" | "in";
  draw: (id: string) => ReactNode;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** A fixed scramble, so the server and the browser draw the same lit windows. */
// Rounded: Node and the browser disagree on the last digits of a sine, and React compares both.
const scatter = (i: number, seed = 1) => +((+Math.sin(i * 127.1 + seed * 311.7).toFixed(9) * 43758.5453) % 1).toFixed(3);
const chance = (i: number, seed: number, odds: number) => Math.abs(scatter(i, seed)) < odds;

const Bricks = ({ id, line, w = 64, h = 26 }: { id: string; line: string; w?: number; h?: number }) => (
  <pattern id={id} width={w} height={h * 2} patternUnits="userSpaceOnUse">
    <path d={`M0 0H${w} M0 ${h}H${w} M${w / 4} 0V${h} M${(w * 3) / 4} ${h}V${h * 2}`} stroke={line} strokeWidth="2.5" fill="none" />
  </pattern>
);

const Glow = ({ id, color = "var(--luz)", from = 0.5 }: { id: string; color?: string; from?: number }) => (
  <radialGradient id={id}>
    <stop offset="0" stopColor={color} stopOpacity={from} />
    <stop offset="1" stopColor={color} stopOpacity="0" />
  </radialGradient>
);

const Beam = ({ id, from = 0.42 }: { id: string; from?: number }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor="var(--luz)" stopOpacity={from} />
    <stop offset="1" stopColor="var(--luz)" stopOpacity="0" />
  </linearGradient>
);

const Fade = ({ id, top, bottom }: { id: string; top: string; bottom: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={top} />
    <stop offset="1" stopColor={bottom} />
  </linearGradient>
);

/** A ceiling lamp on a wire, with its cone of light; it swings from the top. */
const Lamp = ({ id, x, y, spread = 300, reach = 560, shade = "#20292b" }: { id: string; x: number; y: number; spread?: number; reach?: number; shade?: string }) => (
  <g className="scene-swing" style={{ transformOrigin: `${x}px 0px` }}>
    <path d={`M${x} 0V${y}`} stroke="#05080a" strokeWidth="5" />
    <path className="scene-flicker" d={`M${x - 52} ${y + 40} L${x - spread} ${y + reach} H${x + spread} L${x + 52} ${y + 40}Z`} fill={`url(#${id}beam)`} />
    <path d={`M${x - 64} ${y + 44} Q${x - 50} ${y - 6} ${x - 14} ${y - 8} H${x + 14} Q${x + 50} ${y - 6} ${x + 64} ${y + 44}Z`} fill={shade} />
    <path d={`M${x + 6} ${y - 8} H${x + 14} Q${x + 50} ${y - 6} ${x + 64} ${y + 44} H${x + 20}Z`} fill="#0b1011" />
    <ellipse cx={x} cy={y + 46} rx="34" ry="9" fill="#fff2cf" />
  </g>
);

/** A street lamp; the halo breathes. */
const StreetLamp = ({ id, x, y, h }: { id: string; x: number; y: number; h: number }) => (
  <g>
    <circle className="scene-flicker" cx={x} cy={y} r="190" fill={`url(#${id}glow)`} />
    <path d={`M${x - 5} ${y + 26} h10 V${y + h} h-10Z`} fill="#070b0d" />
    <path d={`M${x - 20} ${y + h} h40 l-6 -34 h-28Z`} fill="#070b0d" />
    <path d={`M${x - 24} ${y + 24} L${x - 15} ${y - 22} H${x + 15} L${x + 24} ${y + 24}Z`} fill="#ffe9b8" />
    <path d={`M${x - 24} ${y - 22} H${x + 24} L${x} ${y - 46}Z M${x - 28} ${y + 24} h56 v8 h-56Z`} fill="#070b0d" />
  </g>
);

const Crate = ({ x, y, s, tone = 0 }: { x: number; y: number; s: number; tone?: number }) => {
  const [face, side, line] = [
    ["#5f4328", "#3a2817", "#2a1c10"],
    ["#6d5030", "#43301c", "#2e2011"],
    ["#4d3822", "#2f2213", "#20160c"],
  ][tone % 3];
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} fill={face} />
      <path d={`M${x + s * 0.62} ${y} H${x + s} V${y + s} H${x + s * 0.5}Z`} fill={side} />
      <path d={`M${x + 8} ${y + 8} H${x + s - 8} V${y + s - 8} H${x + 8}Z M${x + 8} ${y + 8} L${x + s - 8} ${y + s - 8}`} fill="none" stroke={line} strokeWidth="7" />
    </g>
  );
};

const Windows = ({ x, y, cols, rows, w, h, gx, gy, odds, seed, lit = "#e2b565", dark = "#0d171a" }: {
  x: number; y: number; cols: number; rows: number; w: number; h: number; gx: number; gy: number; odds: number; seed: number; lit?: string; dark?: string;
}) => (
  <>
    {range(cols * rows).map((i) => (
      <rect
        key={i}
        x={x + (i % cols) * gx}
        y={y + Math.floor(i / cols) * gy}
        width={w}
        height={h}
        fill={chance(i + 1, seed, odds) ? lit : dark}
      />
    ))}
  </>
);

const Clock = ({ x, y, r, hour, minute, face = "#efe6d0", rim = "#8a5a1c", run }: {
  x: number; y: number; r: number; hour: number; minute: number; face?: string; rim?: string; run?: number;
}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={face} stroke={rim} strokeWidth={r * 0.18} />
    <path d={`M0 0 V${-r * 0.5}`} transform={`rotate(${hour * 30 + minute / 2})`} stroke="#1a1410" strokeWidth={r * 0.13} strokeLinecap="round" />
    <g style={run ? { animationDuration: `${run}s` } : undefined} className={run ? "scene-hand" : undefined}>
      <path d={`M0 0 V${-r * 0.72}`} transform={`rotate(${minute * 6})`} stroke="#1a1410" strokeWidth={r * 0.09} strokeLinecap="round" />
    </g>
  </g>
);

/** The machine on the wall of the basement: valves, reels and the paper that never ends. */
const Matilde = () => (
  <g>
    <path d="M560 212 q0 -26 26 -26 H1014 q26 0 26 26 V664 H560Z" fill="#2d4745" />
    <path d="M860 186 H1014 q26 0 26 26 V664 H820Z" fill="#1f3332" />
    <path d="M560 664 H1040 V690 H560Z" fill="#141f1f" />
    <rect x="590" y="214" width="420" height="126" rx="10" fill="#132122" />
    {[664, 936].map((x) => (
      <g key={x} transform={`translate(${x} 277)`}>
        <circle r="50" fill="#0b1415" />
        <g className="scene-reel">
          <circle r="42" fill="#8f9c97" />
          <path d="M0 0 m0 -33 a11 11 0 1 0 .1 0Z M28.600 16.500 m0 -11 a11 11 0 1 0 .1 0Z M-28.600 16.500 m0 -11 a11 11 0 1 0 .1 0Z" fill="#132122" />
          <circle r="9" fill="#132122" />
        </g>
      </g>
    ))}
    <path d="M664 319 Q800 342 936 319" fill="none" stroke="#5d4a36" strokeWidth="5" />
    <rect x="752" y="240" width="96" height="44" rx="4" fill="#e8a94b" />
    <text x="800" y="269" textAnchor="middle" fontSize="20" fontWeight="800" fontFamily="var(--face-archivo)" fill="#231d14">MATILDE</text>
    <rect x="590" y="358" width="420" height="132" rx="10" fill="#0c1516" />
    {range(36).map((i) => {
      const x = 614 + (i % 12) * 34;
      const y = 384 + Math.floor(i / 12) * 40;
      return (
        <g key={i}>
          <rect x={x - 9} y={y - 14} width="18" height="27" rx="8" fill="#3b2a18" />
          <rect
            className="scene-valve"
            style={{ animationDelay: `${(Math.abs(scatter(i, 5)) * -4).toFixed(2)}s` }}
            x={x - 5.500} y={y - 10} width="11" height="19" rx="5.500" fill={i % 7 === 3 ? "#ff7a4a" : "#ffcf7a"}
          />
        </g>
      );
    })}
    <rect x="590" y="508" width="420" height="132" rx="10" fill="#24393a" />
    <path d="M830 508 H1000 q10 0 10 10 V630 q0 10 -10 10 H800Z" fill="#1a2b2b" />
    {[626, 676].map((x, i) => (
      <g key={x} transform={`translate(${x} 552)`}>
        <circle r="20" fill="#efe6d0" />
        <path className="scene-needle" style={{ animationDelay: `${i * -1.3}s` }} d="M0 4 V-14" stroke="#d6453d" strokeWidth="3.500" strokeLinecap="round" />
      </g>
    ))}
    <g fill="#8f9c97"><circle cx="626" cy="604" r="10" /><circle cx="660" cy="604" r="10" /><circle cx="694" cy="604" r="10" /></g>
    <path d="M738 552 H972 V566 H738Z" fill="#0b1112" />
    <path d="M752 560 H958 V632 L966 664 Q850 690 744 664 L752 632Z" fill="#efe6d0" />
    <path d="M862 560 H958 V632 L966 664 Q910 677 858 678Z" fill="#cfc4a8" />
    <path d="M768 584 h112 M768 600 h150 M768 616 h84 M768 632 h126" stroke="#8a7d66" strokeWidth="4" />
  </g>
);

export const SCENERY: Record<PlaceId, Place> = {
  porao: {
    name: "Porão da S.Q.L.",
    light: "#f0b45a",
    draw: (id) => (
      <>
        <defs>
          <Bricks id={`${id}bricks`} line="#223130" />
          <Beam id={`${id}beam`} />
          <Glow id={`${id}glow`} from={0.34} />
          <Fade id={`${id}wall`} top="#131d1f" bottom="#1b2829" />
        </defs>
        <path d="M0 0H1600V900H0Z" fill={`url(#${id}wall)`} />
        <path d="M0 0H1600V700H0Z" fill={`url(#${id}bricks)`} />
        <path d="M0 60 H1600 V84 H0Z M0 96 H1600 V106 H0Z" fill="#0c1315" />
        {/* Shelves: thirty four years of other people's trouble. */}
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            {range(6).map((i) => {
              const w = 62 + Math.abs(scatter(i + row * 7, 3)) * 16;
              const h = 70 + Math.abs(scatter(i + row * 5, 9)) * 26;
              const x = 14 + i * 84;
              const y = 268 + row * 132;
              const tone = ["#8a6a43", "#6e5437", "#4f5f5a", "#9b7746", "#5d4630"][(i * 3 + row * 2) % 5];
              return (
                <g key={i}>
                  <rect x={x} y={y - h} width={w} height={h} fill={tone} />
                  <rect x={x + w * 0.6} y={y - h} width={w * 0.4} height={h} fill="#000" opacity=".28" />
                  <rect x={x + 12} y={y - h + 18} width={w * 0.5} height="20" fill="#e0d5ba" opacity=".8" />
                </g>
              );
            })}
            <path d={`M0 ${268 + row * 132} H520 v14 H0Z`} fill="#33261b" />
          </g>
        ))}
        <path d="M506 150 H526 V700 H506Z" fill="#2a1f16" />
        <Matilde />
        {/* The stairs. The third step is the one that is not there. */}
        <path d="M1600 96 H1430 V330 H1600Z" fill="#d9a957" opacity=".5" />
        <path d="M1464 120 H1600 V330 H1464Z" fill="#ffdf9e" opacity=".55" />
        {range(6).map((i) =>
          i === 2 ? (
            <path key={i} d="M1400 478 h24 l-8 18 h-16Z M1552 478 h48 v18 h-34Z" fill="#4a3826" />
          ) : (
            <g key={i}>
              <path d={`M${1400 - i * 34} ${330 + i * 74} H1600 V${348 + i * 74} H${1400 - i * 34}Z`} fill="#5d4630" />
              <path d={`M${1400 - i * 34} ${348 + i * 74} H1600 V${360 + i * 74} H${1400 - i * 34}Z`} fill="#2a1f16" />
            </g>
          )
        )}
        <path d="M1398 250 L1196 700 h22 L1420 250Z" fill="#33261b" />
        {/* The telephone nobody calls. */}
        <g transform="translate(1126 372)">
          <rect x="-34" y="-52" width="68" height="104" rx="10" fill="#06090a" />
          <circle cy="10" r="24" fill="#1d2729" />
          {range(8).map((i) => (
            <circle key={i} cx={+(15 * Math.cos(i * 0.7)).toFixed(1)} cy={+(10 + 15 * Math.sin(i * 0.7)).toFixed(1)} r="3.400" fill="#8f9c97" />
          ))}
          <path d="M-42 -62 q42 -24 84 0 l-4 18 h-18 l-4 -10 h-32 l-4 10 h-18Z" fill="#12191b" />
          <path d="M-20 52 q-18 44 4 72 t-4 60" fill="none" stroke="#06090a" strokeWidth="5" />
        </g>
        <path d="M0 700H1600V900H0Z" fill="#0e1618" />
        <path d="M0 700H1600V708H0Z" fill="#283637" />
        <ellipse cx="560" cy="790" rx="520" ry="90" fill={`url(#${id}glow)`} />
        <Lamp id={id} x={548} y={150} spread={330} reach={620} />
        {/* The leak, right beside the lamp. */}
        <path className="scene-drip" d="M452 112 q-7 13 0 18 q7 -5 0 -18Z" fill="#a9cfd0" />
        <ellipse cx="452" cy="760" rx="70" ry="13" fill="#24393c" />
        <ellipse className="scene-ripple" cx="452" cy="760" rx="46" ry="8" fill="none" stroke="#8fb9bb" strokeWidth="2.500" />
      </>
    ),
  },

  gabinete: {
    name: "Gabinete do comissário",
    light: "#e8a94b",
    rain: "out",
    draw: (id) => (
      <>
        <defs>
          <Beam id={`${id}beam`} from={0.3} />
          <Glow id={`${id}glow`} from={0.5} />
          <Fade id={`${id}sky`} top="#1d3a44" bottom="#3b6468" />
        </defs>
        <path d="M0 0H1600V900H0Z" fill="#1f2c27" />
        <path d="M900 0H1600V900H700Z" fill="#17211d" />
        <path d="M0 520H1600V900H0Z" fill="#33211a" />
        <path d="M0 512H1600V530H0Z" fill="#4a3022" />
        {range(14).map((i) => (
          <rect key={i} x={20 + i * 116} y="556" width="88" height="130" fill="none" stroke="#24160f" strokeWidth="6" />
        ))}
        <rect x="548" y="90" width="504" height="390" fill="#4a3022" />
        <rect x="570" y="112" width="460" height="346" fill={`url(#${id}sky)`} />
        <path d="M570 458 V330 H620 V290 H680 V350 H720 V250 H790 V330 H840 V210 h12 v-40 h10 v40 h12 V320 H930 V280 H990 V360 H1030 V458Z" fill="#142a30" />
        <Windows x={630} y={306} cols={9} rows={5} w={9} h={13} gx={42} gy={28} odds={0.4} seed={4} dark="#142a30" />
        <path d="M792 112 h16 v346 h-16Z" fill="#4a3022" />
        {range(15).map((i) => (
          <path key={i} d={`M562 ${112 + i * 24} H1038 l-6 12 H568Z`} fill={i < 6 ? "#b79a6c" : "#8f7750"} opacity={i < 6 ? 0.95 : 0.42} />
        ))}
        <path d="M600 112 V480 M1000 112 V480" stroke="#d8c08f" strokeWidth="3" opacity=".6" />
        {/* Light through the blinds, thrown on the wall. */}
        {range(7).map((i) => (
          <path key={i} d={`M1100 ${150 + i * 46} L1560 ${90 + i * 46} v20 L1100 ${168 + i * 46}Z`} fill="var(--luz)" opacity=".1" />
        ))}
        {/* Thirty years of framed handshakes. */}
        <g>
          <rect x="196" y="128" width="208" height="256" fill="#b0853f" />
          <rect x="216" y="148" width="168" height="216" fill="#2b2118" />
          <path d="M236 364 c4 -70 34 -84 64 -86 c30 2 60 16 64 86Z" fill="#b7a98c" />
          <path d="M300 178 c30 0 40 22 38 50 c-2 30 -18 50 -38 50 s-36 -20 -38 -50 c-2 -28 8 -50 38 -50Z" fill="#c08a63" />
          <path d="M262 214 c-4 -36 14 -50 38 -50 s42 14 38 50 c-10 -18 -66 -18 -76 0Z" fill="#2a1f19" />
          <path d="M280 240 q20 -10 40 0 q-20 12 -40 0Z" fill="#2a1f19" />
        </g>
        <g fill="#b0853f"><rect x="66" y="170" width="92" height="72" /><rect x="66" y="270" width="92" height="72" /></g>
        <g fill="#3b4a44"><rect x="76" y="180" width="72" height="52" /><rect x="76" y="280" width="72" height="52" /></g>
        <path d="M88 232 q10 -30 22 -8 q12 -24 26 8Z M88 332 q18 -34 48 0Z" fill="#cdbb96" />
        <g>
          <rect x="1180" y="250" width="190" height="450" fill="#3d4a47" />
          <path d="M1300 250 H1370 V700 H1280Z" fill="#2a3431" />
          {range(4).map((i) => (
            <g key={i}>
              <rect x="1192" y={264 + i * 108} width="166" height="94" fill="none" stroke="#1b2321" strokeWidth="6" />
              <rect x="1246" y={296 + i * 108} width="58" height="22" fill="#e0d5ba" />
              <rect x="1250" y={328 + i * 108} width="50" height="9" rx="4" fill="#8f9c97" />
            </g>
          ))}
          <path d="M1198 250 v-36 h120 v36Z M1214 214 v-22 h116 v22Z" fill="#8a6a43" />
          <path d="M1330 226 q30 -66 14 -92 q30 18 18 70 q30 -30 38 -18 q-12 40 -46 50 l-4 14 h-22Z" fill="#35543f" />
        </g>
        <path d="M0 692 H1600 V900 H0Z" fill="#5a3722" />
        <path d="M0 692 H1600 V710 H0Z" fill="#7a4d30" />
        <path d="M960 710 H1600 V900 H860Z" fill="#3e2617" />
        <circle className="scene-flicker" cx="1040" cy="610" r="280" fill={`url(#${id}glow)`} />
        <path d="M1034 606 h12 V690 h-12Z M996 690 h88 v12 h-88Z" fill="#b0853f" />
        <path d="M960 608 q0 -44 80 -44 t80 44Z" fill="#2f6b4f" />
        <path d="M1050 564 q70 4 70 44 h-60Z" fill="#1e4935" />
        <g transform="translate(560 686)">
          <path d="M-60 6 h120 l-14 -44 h-92Z" fill="#0b0f10" />
          <path d="M-70 -44 q70 -34 140 0 l-6 20 h-26 l-6 -12 h-64 l-6 12 h-26Z" fill="#151b1d" />
          <circle cy="-16" r="17" fill="#2b3638" />
        </g>
        <path d="M690 692 l10 -42 h130 l10 42Z M716 650 v-16 h96 v16Z" fill="#e0d5ba" />
        <path d="M776 650 h54 l10 42 h-70Z M776 634 h36 v16 h-36Z" fill="#b9a98c" />
      </>
    ),
  },

  galeria: {
    name: "Galeria Lumière",
    light: "#f3dfae",
    draw: (id) => (
      <>
        <defs>
          <Beam id={`${id}beam`} from={0.36} />
          <Glow id={`${id}glow`} from={0.6} />
          <Fade id={`${id}floor`} top="#6f6a5c" bottom="#2b2c29" />
        </defs>
        <path d="M0 0H1600V900H0Z" fill="#2a3f3d" />
        <path d="M940 0H1600V900H760Z" fill="#1f302f" />
        <path d="M0 0 H1600 V44 H0Z" fill="#c9b98f" />
        <path d="M0 44 H1600 V58 H0Z" fill="#8a7a55" />
        <path d="M0 620 H1600 V650 H0Z" fill="#15211f" />
        {/* Paintings */}
        <g>
          <rect x="120" y="150" width="280" height="340" fill="#c79a4b" />
          <rect x="268" y="150" width="132" height="340" fill="#8f6a2c" />
          <rect x="146" y="176" width="228" height="288" fill="#39281f" />
          <path d="M170 464 c8 -90 46 -110 90 -112 c44 2 82 22 90 112Z" fill="#7c2420" />
          <path d="M260 220 c38 0 50 30 48 64 c-3 40 -24 68 -48 68 s-45 -28 -48 -68 c-2 -34 10 -64 48 -64Z" fill="#dda783" />
          <path d="M210 290 c-10 -66 16 -88 50 -88 s62 22 52 88 c-6 -34 -24 -46 -52 -46 s-44 12 -50 46Z" fill="#1f1512" />
        </g>
        <g>
          <rect x="1210" y="170" width="300" height="230" fill="#c79a4b" />
          <rect x="1380" y="170" width="130" height="230" fill="#8f6a2c" />
          <rect x="1234" y="194" width="252" height="182" fill="#24505a" />
          <circle cx="1400" cy="244" r="26" fill="#efe0b4" />
          <path d="M1234 376 V320 L1300 270 L1356 330 L1410 290 L1486 350 V376Z" fill="#12292e" />
          <path d="M1390 300 h22 M1380 314 h40 M1392 330 h18" stroke="#efe0b4" strokeWidth="5" opacity=".6" />
        </g>
        {/* The vault, open, with the print of the stone on the velvet. */}
        <circle cx="800" cy="390" r="236" fill="#8c8f86" />
        <path d="M800 154 a236 236 0 0 1 0 472 Z" fill="#5f635c" />
        {range(16).map((i) => (
          <circle key={i} cx={+(800 + 212 * Math.cos((i * Math.PI) / 8)).toFixed(1)} cy={+(390 + 212 * Math.sin((i * Math.PI) / 8)).toFixed(1)} r="10" fill="#3a3e39" />
        ))}
        <circle cx="800" cy="390" r="184" fill="#171d1c" />
        <path d="M800 206 a184 184 0 0 1 0 368 Z" fill="#0d1211" />
        <ellipse cx="800" cy="400" rx="150" ry="170" fill={`url(#${id}glow)`} />
        <path d="M740 214 h120 l70 330 H670Z" fill={`url(#${id}beam)`} className="scene-flicker" />
        <path d="M742 470 h116 l12 100 H730Z" fill="#b9a98c" />
        <path d="M806 470 h52 l12 100 h-58Z" fill="#857858" />
        <path d="M730 470 q0 -38 24 -38 h92 q24 0 24 38Z" fill="#a3282a" />
        <path d="M804 432 h42 q24 0 24 38 h-62Z" fill="#6f1519" />
        <ellipse cx="800" cy="440" rx="24" ry="8" fill="#4a0d10" />
        {/* The door of the vault, swung to the right. */}
        <path d="M1036 190 q96 34 96 200 t-96 200 q-30 -60 -30 -200 t30 -200Z" fill="#747a71" />
        <path d="M1066 206 q66 46 66 184 t-66 184 q34 -70 34 -184 t-34 -184Z" fill="#4d524b" />
        <g fill="#c9b98f"><rect x="986" y="286" width="36" height="20" rx="8" /><rect x="980" y="380" width="36" height="20" rx="8" /><rect x="986" y="474" width="36" height="20" rx="8" /></g>
        <circle cx="1066" cy="390" r="38" fill="none" stroke="#c9b98f" strokeWidth="10" />
        <path d="M1066 344 V436 M1026 390 H1106" stroke="#c9b98f" strokeWidth="9" strokeLinecap="round" />
        {/* Columns and floor */}
        {[462, 1150].map((x) => (
          <g key={x}>
            <path d={`M${x} 58 h74 V650 h-74Z`} fill="#d8ccaa" opacity=".92" />
            <path d={`M${x + 44} 58 h30 V650 h-30Z`} fill="#8f8669" />
            <path d={`M${x - 12} 58 h98 v26 h-98Z M${x - 12} 626 h98 v26 h-98Z`} fill="#b8ab85" />
          </g>
        ))}
        <path d="M0 650 H1600 V900 H0Z" fill={`url(#${id}floor)`} />
        {range(4).map((r) =>
          range(18).map((c) => {
            const y = [650, 690, 748, 826][r];
            const y2 = [690, 748, 826, 930][r];
            if ((r + c) % 2) return null;
            const at = (yy: number, i: number) => 800 + (i - 9) * (90 + (yy - 650) * 0.56);
            return <path key={`${r}${c}`} d={`M${at(y, c)} ${y} L${at(y, c + 1)} ${y} L${at(y2, c + 1)} ${y2} L${at(y2, c)} ${y2}Z`} fill="#1b1f1d" opacity=".62" />;
          })
        )}
        <ellipse cx="800" cy="720" rx="420" ry="60" fill={`url(#${id}glow)`} opacity=".5" />
      </>
    ),
  },

  atelie: {
    name: "Ateliê Vasconcelos",
    light: "#f0955c",
    rain: "out",
    draw: (id) => (
      <>
        <defs>
          <Beam id={`${id}beam`} />
          <Glow id={`${id}glow`} from={0.46} />
          <Fade id={`${id}sky`} top="#16323c" bottom="#4c7a7c" />
        </defs>
        <path d="M0 0H1600V900H0Z" fill="#3a2a20" />
        {/* An attic: the roof comes down on both sides. */}
        <path d="M0 0 H1600 V470 L1130 60 H470 L0 470Z" fill="#241811" />
        <path d="M470 60 L0 470 v34 L484 78Z M1130 60 L1600 470 v34 L1116 78Z" fill="#5c4029" />
        <path d="M520 74 H1080 L1180 400 H420Z" fill="#5c4029" />
        <path d="M544 96 H1056 L1142 378 H458Z" fill={`url(#${id}sky)`} />
        <path d="M458 378 L490 296 H560 V262 H612 V300 H664 V240 H700 V210 h10 v30 h30 V316 H806 V276 H884 V250 H930 V310 H1010 V284 H1058 V330 H1126 L1142 378Z" fill="#12292f" />
        <Windows x={566} y={276} cols={12} rows={4} w={8} h={11} gx={44} gy={25} odds={0.34} seed={8} dark="#12292f" />
        {[0.25, 0.5, 0.75].map((t) => (
          <path key={t} d={`M${544 + 512 * t - 5} 96 h10 L${458 + 684 * t + 6} 378 h-12Z`} fill="#5c4029" />
        ))}
        <path d="M502 232 H1098 l4 12 H498Z" fill="#5c4029" />
        {/* Shelves of pigment */}
        <path d="M70 560 H400 v14 H70Z M70 680 H400 v14 H70Z" fill="#6d4a2c" />
        {range(7).map((i) => (
          <g key={i}>
            <rect x={84 + i * 44} y={514 - (i % 3) * 8} width="30" height={46 + (i % 3) * 8} rx="4" fill={["#b3262b", "#37746d", "#e8a94b", "#24505a", "#d9d0bd", "#a84f2c", "#35543f"][i]} />
            <rect x={84 + i * 44 + 18} y={514 - (i % 3) * 8} width="12" height={46 + (i % 3) * 8} rx="3" fill="#000" opacity=".25" />
            <rect x={90 + i * 44} y={506 - (i % 3) * 8} width="18" height="9" fill="#d9d0bd" />
          </g>
        ))}
        {range(5).map((i) => (
          <path key={i} d={`M${92 + i * 58} 680 v-70 h44 v70Z`} fill={["#8a6a43", "#4f5f5a", "#9b7746", "#5d4630", "#7c2420"][i]} />
        ))}
        {/* Easel */}
        <path d="M548 400 L470 800 h18 L560 440Z M628 400 L706 800 h-18 L616 440Z M580 380 h16 V760 h-16Z" fill="#7a5533" />
        <rect x="478" y="420" width="222" height="260" fill="#e9dcc3" />
        <path d="M478 640 C520 560 560 620 600 540 C640 470 670 520 700 480 V680 H478Z" fill="#c97a4a" />
        <circle cx="560" cy="500" r="32" fill="#b3262b" />
        <path d="M478 420 h222 v260 h-60 L620 420Z" fill="#000" opacity=".16" />
        <path d="M462 680 h254 v14 H462Z" fill="#7a5533" />
        {/* The wooden saint on the bench, with the lamp on him */}
        <path d="M740 690 H1060 v18 H740Z M760 708 h18 V860 h-18Z M1022 708 h18 V860 h-18Z" fill="#6d4a2c" />
        <path d="M858 690 q-6 -120 18 -150 q-18 -10 -14 -40 q4 -28 28 -28 t28 28 q4 30 -14 40 q24 30 18 150Z" fill="#b9854f" />
        <path d="M894 472 q22 4 24 28 q4 30 -14 40 q24 30 18 150 h-30 q10 -130 2 -218Z" fill="#7c5430" />
        <circle cx="890" cy="494" r="44" fill="none" stroke="#e8a94b" strokeWidth="5" />
        <g stroke="#3a2a20" strokeWidth="4" strokeLinecap="round"><path d="M974 690 v-44 M986 690 v-58 M998 690 v-38" /></g>
        <path d="M964 690 h46 v-26 h-46Z" fill="#37746d" />
        {/* The red dress */}
        <path d="M1246 800 h12 V420 h-12Z M1206 800 h92 v12 h-92Z" fill="#5c4029" />
        <path d="M1216 440 q36 24 72 0 l16 84 q-8 30 8 62 q44 90 58 190 H1134 q14 -100 58 -190 q16 -32 8 -62Z" fill="#c22a2f" />
        <path d="M1262 452 q16 -2 26 -12 l16 84 q-8 30 8 62 q44 90 58 190 h-92 q6 -160 -16 -324Z" fill="#7c1519" />
        <circle cx="1252" cy="408" r="17" fill="#5c4029" />
        <g transform="translate(1440 470)">
          <rect x="-62" y="-60" width="130" height="168" fill="#b0853f" /><rect x="-48" y="-46" width="102" height="140" fill="#24505a" />
          <path d="M-48 94 V40 q50 -50 102 6 V94Z" fill="#d9d0bd" />
        </g>
        <path d="M0 800 H1600 V900 H0Z" fill="#2a1b12" />
        <path d="M0 800 H1600 V808 H0Z" fill="#5c4029" />
        <ellipse cx="880" cy="720" rx="420" ry="90" fill={`url(#${id}glow)`} />
        <Lamp id={id} x={890} y={196} spread={230} reach={520} shade="#37746d" />
      </>
    ),
  },

  clube: {
    name: "Clube Veludo",
    light: "#ff7a5c",
    draw: (id) => (
      <>
        <defs>
          <Beam id={`${id}beam`} from={0.5} />
          <Glow id={`${id}glow`} from={0.5} />
          <pattern id={`${id}folds`} width="92" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 0h34v10H0Z" fill="#7a1b20" /><path d="M34 0h30v10H34Z" fill="#5c1217" /><path d="M64 0h28v10H64Z" fill="#3d0b10" />
          </pattern>
        </defs>
        <path d="M0 0H1600V900H0Z" fill={`url(#${id}folds)`} />
        <path d="M0 0H1600V900H0Z" fill="#14060a" opacity=".42" />
        <path d="M0 0 H1600 V70 q-100 62 -200 0 t-200 0 t-200 0 t-200 0 t-200 0 t-200 0 t-200 0 t-200 0Z" fill="#8f2327" />
        <path d="M0 0 H1600 V34 H0Z" fill="#4a0f14" />
        {/* Neon */}
        <g className="scene-neon" fontFamily="var(--face-archivo)" fontWeight="600" textAnchor="middle">
          <text x="800" y="206" fontSize="96" fill="none" stroke="#ff5b45" strokeWidth="16" opacity=".22" letterSpacing="6">Veludo</text>
          <text x="800" y="206" fontSize="96" fill="none" stroke="#ffb7a3" strokeWidth="4" letterSpacing="6">Veludo</text>
          <path d="M590 238 H1010" stroke="#ff5b45" strokeWidth="5" />
        </g>
        {/* Stage, spot, pianist who is tired */}
        <path d="M720 0 H880 L1120 640 H480Z" fill={`url(#${id}beam)`} className="scene-flicker" />
        <path d="M330 632 H1270 L1330 700 H270Z" fill="#6d3f22" />
        <path d="M270 700 H1330 V760 H270Z" fill="#2b150c" />
        <ellipse cx="800" cy="650" rx="350" ry="34" fill={`url(#${id}glow)`} />
        <path d="M690 470 C760 430 940 420 1060 470 C1080 500 1060 520 1020 526 H690Z" fill="#0a0c0e" />
        <path d="M700 462 C790 330 960 320 1040 360 L1060 470 C940 424 770 430 700 462Z" fill="#14181b" />
        <path d="M716 458 C800 352 950 340 1030 374" fill="none" stroke="var(--luz)" strokeWidth="4" opacity=".8" />
        <path d="M662 506 h70 v20 h-70Z" fill="#efe6d0" />
        <path d="M674 506 v12 M686 506 v12 M698 506 v12 M710 506 v12 M722 506 v12" stroke="#0a0c0e" strokeWidth="4" />
        <path d="M700 526 l-8 118 h14 l10 -118Z M1010 526 l12 118 h14 l-8 -118Z M862 526 l-4 118 h12 l4 -118Z" fill="#0a0c0e" />
        <path d="M556 640 c-6 -100 20 -150 52 -160 c30 4 46 30 60 34 l30 -4 l2 14 l-40 10 c-12 0 -22 -6 -28 -12 l6 80 l34 44 h-24Z" fill="#101417" />
        <circle cx="606" cy="448" r="28" fill="#1c1512" />
        <path d="M576 438 q10 -30 36 -26 q26 2 22 30 q-30 -14 -58 -4Z" fill="#0a0c0e" />
        <path d="M580 600 h70 v12 h-70Z M590 612 h8 v34 h-8Z M632 612 h8 v34 h-8Z" fill="#0a0c0e" />
        {/* Double bass */}
        <path d="M1166 636 q-46 -10 -44 -64 q2 -34 24 -48 q-16 -14 -14 -42 q4 -34 34 -36 q30 2 34 36 q2 28 -14 42 q22 14 24 48 q2 54 -44 64Z" fill="#8a4a22" />
        <path d="M1170 446 q26 4 30 36 q2 28 -14 42 q22 14 24 48 q2 54 -44 64Z" fill="#55280f" />
        <path d="M1161 300 h10 V600 h-10Z M1152 292 h28 v22 h-28Z" fill="#241006" />
        {/* Tables in the dark, each with its own little lamp */}
        {[[200, 742], [1420, 752], [800, 806]].map(([x, y], i) => (
          <g key={x}>
            <circle cx={x} cy={y - 50} r="130" fill={`url(#${id}glow)`} />
            <ellipse cx={x} cy={y} rx="136" ry="26" fill="#1a0a0c" />
            <ellipse cx={x} cy={y - 8} rx="136" ry="24" fill={i === 2 ? "#33512f" : "#e0d5ba"} />
            <path d={`M${x - 32} ${y - 46} L${x - 18} ${y - 88} h36 L${x + 32} ${y - 46}Z`} fill="#ffd79a" />
            <path d={`M${x - 4} ${y - 46} h8 v34 h-8Z`} fill="#b0853f" />
            <path d={`M${x + 56} ${y - 16} l4 -32 h22 l4 32Z`} fill="#d9b06a" opacity=".85" />
          </g>
        ))}
        <path d="M0 830 H1600 V900 H0Z" fill="#12060a" />
        <g className="scene-fog" fill="#f3d8cc" opacity=".08">
          <ellipse cx="300" cy="330" rx="420" ry="46" /><ellipse cx="1000" cy="290" rx="500" ry="38" /><ellipse cx="1500" cy="380" rx="380" ry="50" />
        </g>
      </>
    ),
  },

  interrogatorio: {
    name: "Sala de interrogatório",
    light: "#f4ecc6",
    draw: (id) => (
      <>
        <defs>
          <Beam id={`${id}beam`} from={0.5} />
          <Glow id={`${id}glow`} from={0.42} />
          <Bricks id={`${id}tiles`} line="#2c3a36" w={72} h={36} />
        </defs>
        <path d="M0 0H1600V900H0Z" fill="#26302e" />
        <path d="M1000 0H1600V900H760Z" fill="#1c2423" />
        <path d="M0 430 H1600 V720 H0Z" fill="#35453f" />
        <path d="M0 430 H1600 V720 H0Z" fill={`url(#${id}tiles)`} />
        <path d="M0 420 H1600 V436 H0Z" fill="#151c1b" />
        {/* The mirror: somebody is always behind it. */}
        <rect x="470" y="120" width="660" height="280" fill="#0f1514" />
        <rect x="490" y="140" width="620" height="240" fill="#1c2a2a" />
        <path d="M490 380 L640 140 H730 L580 380Z M800 380 L950 140 H980 L830 380Z" fill="#2e4140" />
        <path d="M926 380 c2 -60 24 -78 54 -80 q-22 -10 -20 -42 q4 -34 36 -34 t36 34 q2 32 -20 42 c30 2 52 20 54 80Z" fill="#131c1c" />
        <path d="M942 250 q54 -18 108 0 l-12 -12 q-2 -34 -42 -34 t-42 34Z" fill="#131c1c" />
        <Clock x={268} y={220} r={56} hour={11} minute={20} rim="#0f1514" run={60} />
        <rect x="1290" y="150" width="190" height="570" fill="#3a4a46" />
        <rect x="1306" y="166" width="158" height="554" fill="#22302d" />
        <rect x="1336" y="210" width="98" height="130" fill="#e7dcae" opacity=".8" />
        <path d="M1352 210 v130 M1368 210 v130 M1384 210 v130 M1400 210 v130 M1416 210 v130" stroke="#22302d" strokeWidth="5" />
        <circle cx="1448" cy="470" r="10" fill="#c9b98f" />
        <path d="M0 720 H1600 V900 H0Z" fill="#161d1c" />
        <path d="M0 720 H1600 V728 H0Z" fill="#48584f" />
        <ellipse cx="800" cy="770" rx="560" ry="100" fill={`url(#${id}glow)`} />
        {/* Table, ashtray, two chairs */}
        <path d="M560 560 h14 v250 h-14Z M620 560 h14 v180 h-14Z M552 560 h90 v-120 h-90Z" fill="#0f1514" />
        <path d="M1030 560 h14 v250 h-14Z M966 560 h14 v180 h-14Z M958 560 h90 v-120 h-90Z" fill="#0f1514" />
        <path d="M520 640 H1080 L1140 700 H460Z" fill="#8a7a55" />
        <path d="M860 640 H1080 L1140 700 H880Z" fill="#6a5c3e" />
        <path d="M460 700 H1140 V724 H460Z" fill="#3a3120" />
        <path d="M492 724 h18 V880 h-18Z M1090 724 h18 V880 h-18Z" fill="#241e13" />
        <ellipse cx="840" cy="664" rx="40" ry="10" fill="#151c1b" />
        <path d="M846 660 l26 -14" stroke="#efe6d0" strokeWidth="6" strokeLinecap="round" />
        <circle className="rig-ember" cx="874" cy="645" r="4" fill="#ff6a3a" />
        <g className="rig-smoke" fill="none" stroke="#efe7d6" strokeWidth="5" strokeLinecap="round">
          <path d="M876 640 q16 -30 0 -62 t6 -66" />
        </g>
        <path d="M640 652 l96 -8 l14 34 l-100 8Z" fill="#efe6d0" />
        <path d="M664 660 l56 -5 M668 670 l62 -5" stroke="#8a7d66" strokeWidth="3" />
        <Lamp id={id} x={800} y={170} spread={380} reach={620} shade="#48584f" />
      </>
    ),
  },

  beco: {
    name: "Beco da oficina",
    light: "#f2bf6a",
    rain: "in",
    draw: (id) => (
      <>
        <defs>
          <Bricks id={`${id}bricks`} line="#1d2c30" />
          <Beam id={`${id}beam`} />
          <Glow id={`${id}glow`} from={0.5} />
          <Fade id={`${id}sky`} top="#0f252d" bottom="#2f575d" />
          <Fade id={`${id}ground`} top="#22383d" bottom="#0b1417" />
        </defs>
        <path d="M0 0H1600V900H0Z" fill={`url(#${id}sky)`} />
        <path d="M360 0 H1240 V640 H360Z" fill="#17272c" />
        <path d="M360 0 H1240 V640 H360Z" fill={`url(#${id}bricks)`} />
        <Windows x={430} y={40} cols={6} rows={2} w={58} h={84} gx={136} gy={126} odds={0.26} seed={12} lit="#d9a957" dark="#0c171b" />
        {/* Kael's window: forty clocks, each with its own opinion. */}
        <path d="M470 292 H1130 V640 H470Z" fill="#2b3f3b" />
        <path d="M456 286 H1144 l22 44 H434Z" fill="#37746d" />
        {range(8).map((i) => (
          <path key={i} d={`M${456 + i * 86} 286 h43 l${i * 5 - 17} 44 h-46Z`} fill="#e0d5ba" opacity=".85" />
        ))}
        <text x="800" y="276" textAnchor="middle" fontFamily="var(--face-archivo)" fontWeight="700" fontSize="38" letterSpacing="5" fill="#e8a94b">RELOJOARIA KAEL</text>
        <rect x="496" y="350" width="380" height="226" fill="#e7bd6f" />
        <rect x="700" y="350" width="176" height="226" fill="#c9974a" />
        <path d="M496 576 h380 v16 h-380Z M680 350 h10 v226 h-10Z" fill="#1c2b28" />
        {range(15).map((i) => (
          <Clock
            key={i}
            x={534 + (i % 5) * 76}
            y={390 + Math.floor(i / 5) * 72}
            r={[26, 19, 29, 21, 24][(i * 2) % 5]}
            hour={(i * 5) % 12}
            minute={(i * 17) % 60}
            rim={["#8a5a1c", "#3a2418", "#7c2420"][i % 3]}
            run={[8, 14, 22][i % 3]}
          />
        ))}
        <path d="M916 350 H1096 V640 H916Z" fill="#14201e" />
        <path d="M950 366 L1096 350 V640 L950 620Z" fill="#37746d" />
        <path d="M972 388 L1072 378 V520 L972 520Z" fill="#e7bd6f" />
        <path d="M916 640 L950 620 V366 L916 350Z" fill="#f4d28c" opacity=".7" />
        {/* The alley walls */}
        <path d="M0 0 H400 V620 L250 760 H0Z" fill="#0f1b1f" />
        <path d="M0 0 H400 V620 L250 760 H0Z" fill={`url(#${id}bricks)`} />
        <path d="M120 120 H330 v10 H120Z M120 250 H330 v10 H120Z M120 60 V260 M160 60 V250 M200 60 V250 M240 60 V250 M280 60 V250 M330 60 V260" stroke="#05090b" strokeWidth="7" fill="none" />
        <path d="M140 260 L310 480 M166 260 L336 480" stroke="#05090b" strokeWidth="8" />
        <path d="M1200 0 H1600 V760 H1350 L1200 620Z" fill="#0b1518" />
        {/* Booth 12 with the handset off the hook */}
        <g transform="translate(1262 300)">
          <path d="M0 0 H156 V440 H0Z" fill="#8f2327" />
          <path d="M100 0 H156 V440 H92Z" fill="#541216" />
          <path d="M-8 -28 H164 V6 H-8Z" fill="#6d1a1e" />
          <text x="78" y="-4" textAnchor="middle" fontFamily="var(--face-archivo)" fontWeight="800" fontSize="22" fill="#ffe9b8">TELEFONE 12</text>
          <rect x="18" y="26" width="120" height="330" fill="#f0cd86" />
          <rect x="84" y="26" width="54" height="330" fill="#cf9f4e" />
          <path d="M18 108 h120 M18 190 h120 M18 272 h120 M78 26 v330" stroke="#541216" strokeWidth="7" />
          <rect x="54" y="84" width="52" height="84" rx="6" fill="#11181a" />
          <g className="scene-dangle" style={{ transformOrigin: "80px 168px" }}>
            <path d="M80 168 q-10 50 4 92" fill="none" stroke="#11181a" strokeWidth="5" />
            <path d="M74 258 q22 -10 24 4 l-4 52 q-4 14 -24 6 l4 -14 q8 0 8 -6 l2 -24 q0 -6 -10 -4Z" fill="#11181a" />
          </g>
        </g>
        <path d="M0 640 H1600 V900 H0Z" fill={`url(#${id}ground)`} />
        {range(6).map((r) => (
          <path key={r} d={`M0 ${668 + r * 22 + r * r * 5} H1600`} stroke="#0b1417" strokeWidth={3 + r} opacity=".6" />
        ))}
        <path d="M520 640 H876 L960 900 H420Z" fill="#e7bd6f" opacity=".2" />
        <path d="M1290 742 H1400 L1430 900 H1280Z" fill="#c9423f" opacity=".2" />
        <ellipse cx="700" cy="760" rx="150" ry="16" fill="#e7bd6f" opacity=".24" />
        <StreetLamp id={id} x={420} y={250} h={440} />
      </>
    ),
  },

  doca: {
    name: "Doca 3",
    light: "#9ccfd6",
    rain: "in",
    draw: (id) => (
      <>
        <defs>
          <Glow id={`${id}glow`} from={0.42} />
          <Fade id={`${id}sky`} top="#0b1c24" bottom="#3a646c" />
          <Fade id={`${id}sea`} top="#1c3b43" bottom="#0a161b" />
          <linearGradient id={`${id}beam`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff2cf" stopOpacity=".5" /><stop offset="1" stopColor="#fff2cf" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 0H1600V900H0Z" fill={`url(#${id}sky)`} />
        <circle cx="1240" cy="150" r="200" fill={`url(#${id}glow)`} />
        <circle cx="1240" cy="150" r="50" fill="#dfe6d8" />
        <g fill="#14303a" opacity=".8"><ellipse cx="1180" cy="186" rx="240" ry="26" /><ellipse cx="1370" cy="120" rx="190" ry="17" /><ellipse cx="420" cy="110" rx="340" ry="24" /></g>
        {/* The lighthouse that names the street */}
        <g>
          <path className="scene-beam" d="M250 250 L1100 130 V330Z" fill={`url(#${id}beam)`} style={{ transformOrigin: "250px 250px" }} />
          <path d="M222 286 h56 l22 254 h-100Z" fill="#d9d0bd" />
          <path d="M254 286 h24 l22 254 h-44Z" fill="#8f8669" />
          <path d="M218 350 h64 l5 50 h-74Z M208 460 h86 l4 46 h-94Z" fill="#8f2327" />
          <path d="M226 226 h48 v60 h-48Z" fill="#ffe9b8" /><path d="M216 226 h68 l-34 -34Z M214 280 h72 v10 h-72Z" fill="#10191d" />
        </g>
        <path d="M0 540 q120 -40 260 -24 t240 24 V600 H0Z" fill="#12272e" />
        <path d="M0 560 H1600 V900 H0Z" fill={`url(#${id}sea)`} />
        {/* The Santa Aurélia, letting off steam */}
        <g className="scene-bob">
          <path d="M520 420 H1500 L1440 620 H600Z" fill="#15262c" />
          <path d="M1060 420 H1500 L1440 620 H1020Z" fill="#0c181c" />
          <path d="M538 470 H1486 l-6 20 H546Z" fill="#8f2327" />
          <text x="760" y="548" fontFamily="var(--face-archivo)" fontWeight="700" fontSize="42" letterSpacing="6" fill="#d9d0bd">SANTA AURÉLIA</text>
          <path d="M720 420 V330 H1180 V420Z" fill="#c9c0a8" /><path d="M980 330 H1180 V420 H960Z" fill="#8f8669" />
          <path d="M800 330 V260 H1080 V330Z" fill="#b7ad93" /><path d="M960 260 H1080 V330 H950Z" fill="#7d755b" />
          {range(9).map((i) => <circle key={i} cx={748 + i * 50} cy="376" r="12" fill={i % 4 === 2 ? "#26393d" : "#ffd98f"} />)}
          {range(5).map((i) => <rect key={i} x={818 + i * 52} y="282" width="34" height="26" fill={i === 3 ? "#26393d" : "#ffd98f"} />)}
          <path d="M886 260 l8 -110 h76 l8 110Z" fill="#8f2327" /><path d="M936 150 h34 l8 110 h-46Z" fill="#541216" /><path d="M893 168 h78 l2 26 h-82Z" fill="#10191d" />
          <path d="M620 420 V190 M620 200 L720 420 M620 200 L540 420 M1360 420 V210 M1360 220 L1260 420 M1360 220 L1440 420" stroke="#0c181c" strokeWidth="7" fill="none" />
          <g className="scene-steam" fill="#c8d6d4"><circle cx="930" cy="120" r="30" /><circle cx="960" cy="84" r="42" /><circle cx="1010" cy="40" r="56" /></g>
        </g>
        <g stroke="#9ccfd6" strokeWidth="4" strokeLinecap="round" opacity=".28" className="scene-waves">
          <path d="M560 644 h120 M760 664 h200 M1040 648 h150 M1260 668 h180 M180 640 h160 M60 668 h130 M420 672 h90" />
        </g>
        {/* Crane */}
        <path d="M96 700 V210 h26 V700Z M40 230 H470 v16 H40Z M110 130 L440 232 M110 130 L50 232 M96 210 L110 130 l12 80" fill="#070d10" stroke="#070d10" strokeWidth="8" />
        <path d="M420 246 V380" stroke="#070d10" strokeWidth="5" />
        <g className="scene-dangle" style={{ transformOrigin: "420px 246px" }}><path d="M420 246 V372" stroke="#070d10" strokeWidth="5" /><Crate x={376} y={372} s={88} tone={1} /></g>
        {/* Pier */}
        <path d="M0 700 H1600 V900 H0Z" fill="#3a2c20" />
        <path d="M0 700 H1600 V712 H0Z" fill="#6b5239" />
        {range(15).map((i) => <path key={i} d={`M${800 + (i - 7) * 92} 712 L${800 + (i - 7) * 190} 900`} stroke="#21170f" strokeWidth="6" />)}
        <Crate x={40} y={566} s={150} /><Crate x={196} y={596} s={120} tone={2} /><Crate x={80} y={440} s={126} tone={1} />
        <Crate x={1410} y={560} s={156} tone={2} /><Crate x={1290} y={600} s={114} tone={1} />
        <text x="1488" y="652" textAnchor="middle" fontFamily="var(--face-archivo)" fontWeight="800" fontSize="46" fill="#efe6d0" opacity=".75">D3</text>
        <path d="M700 712 h26 v-44 h14 v-18 h-54 v18 h14Z M1010 712 h26 v-44 h14 v-18 h-54 v18 h14Z" fill="#070d10" />
        <path d="M713 664 Q870 730 1023 664" fill="none" stroke="#8f7750" strokeWidth="7" />
        <g className="scene-fog" fill="#b9d3d3" opacity=".12"><ellipse cx="300" cy="640" rx="460" ry="40" /><ellipse cx="1100" cy="612" rx="560" ry="34" /></g>
      </>
    ),
  },

  hotel: {
    name: "Hotel Meridiano",
    light: "#ff8f73",
    draw: (id) => (
      <>
        <defs>
          <Glow id={`${id}glow`} from={0.55} />
          <Glow id={`${id}neon`} color="#ff5b45" from={0.5} />
          <Beam id={`${id}beam`} />
          <Fade id={`${id}sky`} top="#0c1c28" bottom="#3c5c66" />
          <Fade id={`${id}ground`} top="#2c3a40" bottom="#0c1317" />
        </defs>
        {/* Weeks later. It stopped raining. */}
        <path d="M0 0H1600V900H0Z" fill={`url(#${id}sky)`} />
        <g fill="#f4ecd2">
          {range(46).map((i) => (
            <circle key={i} cx={Math.abs(scatter(i, 21)) * 1600} cy={Math.abs(scatter(i, 33)) * 330} r={1.4 + Math.abs(scatter(i, 7)) * 1.8} className={i % 5 === 0 ? "scene-valve" : undefined} />
          ))}
        </g>
        <circle cx="300" cy="150" r="54" fill="#efe6d0" /><circle cx="322" cy="136" r="48" fill="#122733" />
        <path d="M0 640 V330 H120 V280 H230 V360 H320 V640Z M1280 640 V300 H1380 V240 H1480 V340 H1600 V640Z" fill="#14242b" />
        <Windows x={20} y={370} cols={4} rows={5} w={22} h={32} gx={72} gy={52} odds={0.36} seed={17} />
        <Windows x={1300} y={340} cols={4} rows={5} w={22} h={32} gx={74} gy={54} odds={0.36} seed={19} />
        <path d="M380 60 H1220 V640 H380Z" fill="#4a3a33" />
        <path d="M900 60 H1220 V640 H820Z" fill="#332723" />
        <path d="M360 40 H1240 V70 H360Z M380 230 H1220 v10 H380Z M380 402 H1220 v12 H380Z" fill="#6d5649" />
        {range(12).map((i) => {
          const x = 428 + (i % 6) * 130;
          const y = 92 + Math.floor(i / 6) * 162;
          const lit = [1, 3, 8, 10].includes(i);
          return (
            <g key={i}>
              <path d={`M${x} ${y} h74 v112 h-74Z`} fill={lit ? "#ffd98f" : "#17242a"} />
              <path d={`M${x + 34} ${y} h6 v112 h-6Z M${x} ${y + 52} h74 v6 h-74Z`} fill="#2b201c" />
              <path d={`M${x - 8} ${y + 112} h90 v10 h-90Z`} fill="#7d6456" />
            </g>
          );
        })}
        {/* The sign. The T has been about to die since 1949. */}
        <circle className="scene-flicker" cx="1130" cy="300" r="260" fill={`url(#${id}neon)`} />
        <path d="M1086 90 h92 V510 h-92Z" fill="#180d0d" /><path d="M1086 90 h92 V510 h-92Z" fill="none" stroke="#ff5b45" strokeWidth="5" />
        <g fontFamily="var(--face-archivo)" fontWeight="700" fontSize="72" textAnchor="middle" fill="#ffd0c2" stroke="#ff5b45" strokeWidth="3">
          {"HOTEL".split("").map((c, i) => (
            <text key={i} x="1132" y={164 + i * 80} className={c === "T" ? "scene-neon-bad" : "scene-neon"}>{c}</text>
          ))}
        </g>
        {/* Entrance */}
        <path d="M640 440 H960 V640 H640Z" fill="#231512" />
        <path d="M662 460 H794 V640 H662Z M806 460 H938 V640 H806Z" fill="#ffdf9e" />
        <path d="M728 460 H794 V640 H728Z M872 460 H938 V640 H872Z" fill="#dda955" />
        <path d="M600 420 H1000 l40 56 H560Z" fill="#8f2327" /><path d="M820 420 H1000 l40 56 H840Z" fill="#541216" />
        <text x="800" y="460" textAnchor="middle" fontFamily="var(--face-archivo)" fontWeight="700" fontSize="28" letterSpacing="4" fill="#ffe9b8">MERIDIANO</text>
        <path d="M0 640 H1600 V900 H0Z" fill={`url(#${id}ground)`} />
        <path d="M0 640 H1600 V664 H0Z" fill="#59686b" />
        <path d="M660 664 H940 L1060 900 H540Z" fill="#ffdf9e" opacity=".22" />
        <path d="M1086 680 h92 l30 220 h-140Z" fill="#ff5b45" opacity=".18" />
        <g fill="#7f9ca0" opacity=".3"><ellipse cx="360" cy="780" rx="150" ry="16" /><ellipse cx="1240" cy="820" rx="200" ry="18" /></g>
        <StreetLamp id={id} x={500} y={330} h={330} />
      </>
    ),
  },

  rua: {
    name: "Cidade Cinzenta",
    light: "#f2bf6a",
    rain: "in",
    draw: (id) => (
      <>
        <defs>
          <Glow id={`${id}glow`} from={0.5} />
          <Fade id={`${id}sky`} top="#0e2430" bottom="#4b7a7e" />
          <Fade id={`${id}ground`} top="#2b4449" bottom="#0c161a" />
          <linearGradient id={`${id}head`} x1="1" x2="0" y1="0" y2="0">
            <stop offset="0" stopColor="#fff2cf" stopOpacity=".62" /><stop offset="1" stopColor="#fff2cf" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 0H1600V900H0Z" fill={`url(#${id}sky)`} />
        <path d="M420 640 V300 H500 V250 H560 V320 H640 V210 H700 V170 h12 v-60 h10 v60 h12 V210 H790 V340 H860 V270 H940 V230 H1000 V330 H1080 V290 H1170 V640Z" fill="#274a52" />
        <path d="M380 640 V400 H470 V360 H560 V430 H650 V380 H760 V460 H850 V390 H960 V420 H1060 V370 H1140 V440 H1220 V640Z" fill="#1a363d" />
        <Windows x={490} y={400} cols={14} rows={6} w={11} h={16} gx={48} gy={36} odds={0.34} seed={3} dark="#1a363d" />
        {/* Left: the gallery. Right: the shops. */}
        <path d="M0 0 H430 V640 L330 700 H0Z" fill="#14262b" />
        <path d="M300 0 H430 V640 L330 700 H300Z" fill="#0d1b1f" />
        <Windows x={36} y={60} cols={3} rows={3} w={56} h={92} gx={88} gy={140} odds={0.4} seed={26} />
        <path d="M30 500 H280 V700 H30Z" fill="#e7bd6f" /><path d="M170 500 H280 V700 H150Z" fill="#b98643" />
        <path d="M16 470 H296 l24 44 H-8Z" fill="#8f2327" />
        <path d="M106 500 v200 M206 500 v200" stroke="#14262b" strokeWidth="9" />
        <path d="M1180 0 H1600 V700 H1270 L1180 640Z" fill="#101f24" />
        <path d="M1180 0 H1290 V700 H1270 L1180 640Z" fill="#1b3138" />
        <Windows x={1322} y={50} cols={3} rows={3} w={60} h={96} gx={94} gy={142} odds={0.45} seed={29} />
        <path d="M1310 490 H1590 V700 H1310Z" fill="#e7bd6f" /><path d="M1470 490 H1590 V700 H1440Z" fill="#b98643" />
        <path d="M1296 456 H1600 V506 H1276Z" fill="#37746d" />
        <text x="1450" y="492" textAnchor="middle" fontFamily="var(--face-archivo)" fontWeight="700" fontSize="30" letterSpacing="4" fill="#ffe9b8">CAFÉ</text>
        <path d="M0 640 H1600 V900 H0Z" fill={`url(#${id}ground)`} />
        <path d="M0 700 H330 L210 760 H0Z M1600 700 H1270 L1390 760 H1600Z" fill="#3d5a5f" />
        {/* A car that has been parked there for too long */}
        <path d="M486 690 L120 660 V800 L486 720Z" fill={`url(#${id}head)`} className="scene-flicker" />
        <g>
          <path d="M500 700 q4 -44 60 -50 l40 -4 q30 -62 90 -62 h90 q52 2 78 62 l40 8 q34 8 34 46 v28 H500Z" fill="#0b1316" />
          <path d="M616 644 q26 -42 70 -42 h30 v42Z M732 602 h44 q36 2 52 42 h-96Z" fill="#7fa7a8" />
          <path d="M506 690 h420" stroke="#4b6468" strokeWidth="5" />
          <circle cx="590" cy="730" r="36" fill="#05090b" /><circle cx="590" cy="730" r="17" fill="#8f9c97" />
          <circle cx="838" cy="730" r="36" fill="#05090b" /><circle cx="838" cy="730" r="17" fill="#8f9c97" />
          <circle cx="508" cy="692" r="13" fill="#fff2cf" /><rect x="918" y="684" width="12" height="20" rx="4" fill="#d6453d" />
        </g>
        <ellipse cx="714" cy="780" rx="250" ry="16" fill="#05090b" opacity=".5" />
        <path d="M40 760 H240 L300 900 H0Z M1340 760 H1580 L1600 900 H1280Z" fill="#e7bd6f" opacity=".2" />
        <StreetLamp id={id} x={1090} y={270} h={430} />
        <path d="M1074 760 h32 l20 140 h-72Z" fill="#ffe9b8" opacity=".2" />
      </>
    ),
  },
};
