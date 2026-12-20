import type { ReactNode } from "react";
import type { CastId } from "@/lib/campaign/cast";

type Part = ReactNode | ((faceClip: string) => ReactNode);

export interface Puppet {
  skin: string;
  shade: string;
  line: string;
  iris: string;
  brow: string;
  browWidth?: number;
  head: string;
  /** Left x, right x and y; false when hair or hat cover them. */
  ears?: [number, number, number] | false;
  eyeY?: number;
  eyeGap?: number;
  mouthY?: number;
  nose?: string;
  lips?: string;
  blush?: string;
  lashes?: boolean;
  /** Behind the body, over the body, on the skin, over the face. */
  back?: Part;
  body: Part;
  skinDetail?: Part;
  front?: Part;
}

export const Star = ({ x, y }: { x: number; y: number }) => (
  <polygon
    points={Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 12 : 27;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ")}
    fill="#e8a94b"
    stroke="#8a5a1c"
    strokeWidth="2.500"
    strokeLinejoin="round"
  />
);

/** Neck and the shadow the chin throws on it. */
const Neck = ({ skin, shade, w = 34 }: { skin: string; shade: string; w?: number }) => (
  <>
    <path d={`M${200 - w} 230 L${200 - w - 2} 330 Q200 372 ${200 + w + 2} 330 L${200 + w} 230Z`} fill={skin} />
    <path d={`M${200 - w} 252 Q200 292 ${200 + w} 250 L${200 + w + 2} 330 Q214 352 206 356 Q212 300 ${200 - w} 268Z`} fill={shade} />
  </>
);

/** The line of light on the shoulder, in the colour of the chapter. */
const Rim = ({ d }: { d: string }) => (
  <path d={d} fill="none" stroke="var(--luz)" strokeWidth="4" strokeLinecap="round" opacity=".7" />
);

export const PUPPETS: Record<Exclude<CastId, "voce">, Puppet> = {
  iris: {
    skin: "#dcaa88",
    shade: "#a9735a",
    line: "#7c4a38",
    iris: "#5b6f62",
    brow: "#8d8a88",
    browWidth: 5,
    head: "M140 150 C138 106 164 84 200 84 C236 84 262 106 260 150 C262 194 250 224 226 244 C212 254 188 254 174 244 C150 224 138 194 140 150Z",
    mouthY: 226,
    lips: "#a34f47",
    blush: "#d97a5f",
    back: (
      <>
        <circle cx="206" cy="52" r="34" fill="#8f8d8d" />
        <path d="M180 34 Q206 18 232 36 M176 52 Q206 34 238 54 M184 70 Q206 54 232 72" fill="none" stroke="#6d6b6d" strokeWidth="4" strokeLinecap="round" />
        <path d="M126 178 C116 108 150 66 200 66 C250 66 284 108 274 178 Q268 206 258 206 L142 206 Q132 206 126 178Z" fill="#8f8d8d" />
        <path d="M150 18 L262 82" stroke="#e8a94b" strokeWidth="8" strokeLinecap="round" />
        <path d="M150 18 L160 24" stroke="#d6453d" strokeWidth="8" strokeLinecap="round" />
      </>
    ),
    body: (
      <>
        <Neck skin="#dcaa88" shade="#a9735a" w={30} />
        <path d="M44 520 C46 412 78 360 150 336 L200 392 L250 336 C322 360 354 412 356 520Z" fill="#2c5150" />
        <path d="M200 392 L250 336 C322 360 354 412 356 520 L214 520Z" fill="#1c3837" />
        <path d="M152 334 L200 398 L248 334 L262 350 L226 520 L174 520 L138 350Z" fill="#e9dcc3" />
        <path d="M200 398 L248 334 L262 350 L226 520 L204 520Z" fill="#b9a98c" />
        <path d="M152 334 L138 350 L160 396 L200 398Z M248 334 L262 350 L240 396 L200 398Z" fill="#f6ecd7" />
        <circle cx="200" cy="402" r="9" fill="#d6453d" stroke="#e8a94b" strokeWidth="3" />
        <g fill="#163130"><circle cx="152" cy="446" r="5" /><circle cx="158" cy="486" r="5" /></g>
        <Rim d="M46 506 C50 414 82 364 146 340" />
      </>
    ),
    skinDetail: (
      <path d="M146 196 q-8 -3 -10 -9 M150 203 q-8 1 -13 -3 M176 214 Q170 222 173 232 M226 214 Q232 222 229 232" fill="none" stroke="#a9735a" strokeWidth="2.600" strokeLinecap="round" />
    ),
    front: (
      <>
        <path d="M138 158 C136 112 158 90 196 88 C176 104 160 124 152 160 Q146 170 138 158Z" fill="#a5a3a2" />
        <path d="M262 158 C264 112 242 88 196 88 C226 100 244 124 250 160 Q256 168 262 158Z" fill="#767476" />
        <g fill="rgba(255,244,214,.12)" stroke="#e8a94b" strokeWidth="3.600">
          <circle cx="169" cy="174" r="23" />
          <circle cx="231" cy="174" r="23" />
          <path d="M192 170 Q200 164 208 170 M146 170 L136 166 M254 170 L264 166" fill="none" />
        </g>
        <path d="M156 160 L166 188" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".5" />
        <path d="M136 168 C124 230 128 290 160 340 M264 168 C276 230 272 290 240 340" fill="none" stroke="#e8a94b" strokeWidth="1.800" strokeDasharray="3 4" />
      </>
    ),
  },

  rangel: {
    skin: "#cc8f6e",
    shade: "#8c5541",
    line: "#64382b",
    iris: "#3e3128",
    brow: "#3b2f2c",
    browWidth: 11,
    head: "M124 152 C120 98 154 72 200 72 C246 72 280 98 276 152 C282 204 278 240 250 262 C230 278 170 278 150 262 C122 240 118 204 124 152Z",
    ears: [122, 278, 182],
    eyeGap: 34,
    mouthY: 240,
    blush: "#c4553f",
    nose: "M198 176 C190 192 178 204 182 212 C188 220 212 220 218 212 C221 206 214 200 210 196",
    back: <path d="M116 168 C108 92 148 56 204 56 C258 56 292 92 284 168Z" fill="#332a2a" />,
    body: (
      <>
        <Neck skin="#cc8f6e" shade="#8c5541" w={50} />
        <path d="M6 520 C10 404 54 348 140 322 L200 360 L260 322 C346 348 390 404 394 520Z" fill="#ddd3c0" />
        <path d="M204 360 L260 322 C346 348 390 404 394 520 L212 520Z" fill="#a79c8a" />
        <path d="M138 318 L200 372 L262 318 L276 342 L230 400 L200 372 L170 400 L124 342Z" fill="#f2e8d4" />
        <path d="M200 372 L262 318 L276 342 L230 400Z" fill="#c4b8a3" />
        <path d="M186 372 L214 372 L222 396 L214 412 L240 520 L166 520 L188 412 L178 396Z" fill="#7c2420" />
        <path d="M200 372 L214 372 L222 396 L214 412 L240 520 L204 520Z" fill="#541613" />
        <path d="M84 346 L112 520 M316 346 L288 520" stroke="#3a2a22" strokeWidth="18" />
        <Star x={132} y={424} />
        <Rim d="M10 500 C18 406 60 352 132 326" />
      </>
    ),
    skinDetail: (
      <>
        <path d="M150 262 Q200 296 250 262" fill="none" stroke="#8c5541" strokeWidth="4" strokeLinecap="round" />
        <path d="M148 196 Q156 202 168 200 M232 200 Q244 202 252 196" fill="none" stroke="#8c5541" strokeWidth="3.500" strokeLinecap="round" />
      </>
    ),
    front: (
      <>
        <path d="M120 156 C118 96 152 64 206 64 C252 64 282 94 280 156 C272 130 258 110 232 102 C196 92 150 104 136 124 C128 134 124 144 120 156Z" fill="#453a39" />
        <path d="M120 156 C120 140 126 128 136 120 L140 160 Q128 168 120 156Z M280 156 C280 140 274 128 264 120 L262 160 Q272 168 280 156Z" fill="#a39a94" />
        <path d="M150 88 Q190 74 238 84" fill="none" stroke="#7a6c69" strokeWidth="4" strokeLinecap="round" />
        <path d="M200 214 C180 206 152 216 140 244 C160 236 178 244 200 232 C222 244 240 236 260 244 C248 216 220 206 200 214Z" fill="#4a3d3a" />
        <path d="M200 214 C220 206 248 216 260 244 C240 236 222 244 200 232Z" fill="#2c2322" />
        <g className="rig-cigar">
          <path d="M222 246 L276 260" stroke="#6b3d22" strokeWidth="13" strokeLinecap="round" />
          <path d="M238 250 L244 252" stroke="#e8a94b" strokeWidth="14" />
          <path d="M276 260 L283 262" stroke="#ff6a3a" strokeWidth="12" strokeLinecap="round" className="rig-ember" />
        </g>
        <g fill="none" stroke="#efe7d6" strokeWidth="6" strokeLinecap="round" className="rig-smoke">
          <path d="M288 250 q14 -22 0 -44 t4 -46" />
          <path d="M294 252 q18 -26 6 -50 t8 -52" />
        </g>
      </>
    ),
  },

  clara: {
    skin: "#a8694a",
    shade: "#6f3f2d",
    line: "#4b271c",
    iris: "#4a2c19",
    brow: "#2a1915",
    head: "M142 150 C140 108 164 84 200 84 C236 84 260 108 258 150 C260 190 244 222 220 244 C210 254 190 254 180 244 C156 222 140 190 142 150Z",
    ears: false,
    mouthY: 224,
    lips: "#b8372f",
    blush: "#c4553f",
    lashes: true,
    back: (
      <>
        <path d="M112 196 C96 110 140 72 200 72 C260 72 304 110 288 196 C296 226 282 252 262 254 C244 262 156 262 138 254 C118 252 104 226 112 196Z" fill="#2a1a18" />
        <g fill="#2a1a18"><circle cx="118" cy="160" r="24" /><circle cx="114" cy="204" r="25" /><circle cx="134" cy="240" r="22" /><circle cx="282" cy="160" r="24" /><circle cx="286" cy="204" r="25" /><circle cx="266" cy="240" r="22" /></g>
      </>
    ),
    body: (
      <>
        <Neck skin="#a8694a" shade="#6f3f2d" w={28} />
        <path d="M50 520 C54 416 86 366 152 342 L248 342 C314 366 346 416 350 520Z" fill="#d79a3e" />
        <path d="M212 342 L248 342 C314 366 346 416 350 520 L220 520Z" fill="#9b6621" />
        <path d="M160 300 Q200 322 240 300 L248 350 Q200 380 152 350Z" fill="#e7b25c" />
        <path d="M204 314 Q224 312 240 300 L248 350 Q226 364 206 366Z" fill="#a8722a" />
        <path d="M50 520 C54 416 86 366 146 344 L170 520Z" fill="#33414a" />
        <path d="M350 520 C346 416 314 366 254 344 L232 520Z" fill="#1f2930" />
        <path d="M146 344 L120 400 L150 412 L136 430 L170 520 M254 344 L280 400 L250 412 L264 430 L232 520" fill="none" stroke="#4b5c67" strokeWidth="4" strokeLinejoin="round" />
        <path d="M152 352 L188 470 M248 352 L212 470" stroke="#5a3a24" strokeWidth="7" />
        <g>
          <rect x="152" y="462" width="96" height="62" rx="8" fill="#20242a" stroke="#8c98a3" strokeWidth="3" />
          <rect x="166" y="452" width="26" height="14" rx="3" fill="#8c98a3" />
          <circle cx="200" cy="496" r="22" fill="#11151a" stroke="#8c98a3" strokeWidth="4" />
          <circle cx="194" cy="490" r="6" fill="#5fa39b" opacity=".8" />
        </g>
        <Rim d="M54 504 C60 418 92 370 144 348" />
      </>
    ),
    front: (
      <>
        <path d="M136 156 C130 112 158 86 206 86 C246 86 268 110 264 154 C252 140 250 126 240 118 C214 132 176 130 158 120 C150 132 148 146 136 156Z" fill="#3a2522" />
        <g fill="#3a2522"><circle cx="138" cy="138" r="15" /><circle cx="156" cy="116" r="16" /><circle cx="186" cy="108" r="17" /><circle cx="262" cy="140" r="14" /></g>
        <path d="M122 110 C118 66 172 34 232 42 C282 48 300 82 284 102 C258 88 196 82 122 110Z" fill="#c43d34" />
        <path d="M206 40 C268 38 302 76 284 102 C270 94 250 90 230 88 C246 74 236 52 206 40Z" fill="#8a231d" />
        <path d="M122 110 C180 80 254 84 284 102" fill="none" stroke="#8a231d" strokeWidth="9" strokeLinecap="round" />
        <path d="M206 44 q2 -14 12 -18" stroke="#8a231d" strokeWidth="6" strokeLinecap="round" fill="none" />
        <g transform="rotate(-12 150 74)">
          <rect x="128" y="50" width="46" height="34" rx="2" fill="#efe6d0" />
          <path d="M134 60 h34 M134 68 h26 M134 76 h30" stroke="#8a7d66" strokeWidth="3" />
        </g>
        <g fill="#e8a94b"><circle cx="140" cy="214" r="6" /><circle cx="260" cy="214" r="6" /></g>
      </>
    ),
  },

  bruno: {
    skin: "#b97c5a",
    shade: "#754833",
    line: "#4e2d20",
    iris: "#2f2a26",
    brow: "#1d1716",
    browWidth: 9,
    head: "M136 140 C136 96 160 76 200 76 C240 76 264 96 264 140 L264 204 C262 234 244 256 224 264 C212 268 188 268 176 264 C156 256 138 234 136 204Z",
    ears: [132, 268, 180],
    mouthY: 236,
    nose: "M200 174 L196 188 L204 196 L188 210 C190 218 210 219 214 210",
    back: <path d="M130 150 C126 96 156 64 200 64 C244 64 274 96 270 150Z" fill="#1d1716" />,
    body: (
      <>
        <Neck skin="#b97c5a" shade="#754833" w={46} />
        <path d="M18 520 C22 408 60 352 146 326 L254 326 C340 352 378 408 382 520Z" fill="#232a31" />
        <path d="M212 326 L254 326 C340 352 378 408 382 520 L220 520Z" fill="#151a1f" />
        <path d="M150 296 Q200 322 250 296 L256 346 Q200 376 144 346Z" fill="#313a43" />
        <path d="M206 314 Q230 310 250 296 L256 346 Q230 360 206 362Z" fill="#1b2127" />
        <path d="M146 326 L122 396 L156 410 L140 428 L196 520 M254 326 L278 396 L244 410 L260 428 L204 520" fill="none" stroke="#3c4751" strokeWidth="4.500" strokeLinejoin="round" />
        <g transform="rotate(-3 116 452)">
          <path d="M100 340 L104 424 M140 336 L132 424" stroke="#d6453d" strokeWidth="5" />
          <rect x="82" y="422" width="70" height="46" rx="4" fill="#efe6d0" />
          <text x="117" y="455" textAnchor="middle" fontFamily="var(--face-archivo)" fontWeight="800" fontSize="27" fill="#231d14">417</text>
        </g>
        <Rim d="M22 502 C28 410 66 356 140 330" />
      </>
    ),
    skinDetail: (clip) => (
      <>
        <g clipPath={clip}>
          <path d="M130 206 C150 216 164 214 178 212 Q200 204 222 212 C238 214 252 214 272 204 L272 280 L130 280Z" fill="#2c1d18" opacity=".38" />
        </g>
        <path d="M150 146 L162 176 L158 190" fill="none" stroke="#e3b394" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    front: (
      <>
        <path d="M134 148 C128 92 158 62 204 62 C250 62 272 94 266 148 L258 122 C250 108 238 104 220 104 L168 106 C152 108 144 118 140 130Z" fill="#2a2221" />
        <path d="M160 84 L178 78 M190 76 L210 76" stroke="#5d504d" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },

  vance: {
    skin: "#e6bd9c",
    shade: "#b07d62",
    line: "#82523d",
    iris: "#4f7076",
    brow: "#9a7a52",
    browWidth: 4.5,
    head: "M146 140 C144 94 166 68 200 68 C234 68 256 94 254 140 C256 196 242 232 220 254 C210 264 190 264 180 254 C158 232 144 196 146 140Z",
    ears: [142, 258, 176],
    eyeGap: 27,
    eyeY: 170,
    mouthY: 234,
    blush: "#dd8f78",
    nose: "M199 172 C197 190 188 206 190 211 C194 216 206 216 210 210",
    back: <path d="M138 152 C130 90 158 50 204 52 C250 54 272 92 262 152Z" fill="#c9a56b" />,
    body: (
      <>
        <Neck skin="#e6bd9c" shade="#b07d62" w={28} />
        <path d="M62 520 C66 414 92 366 156 340 L244 340 C308 366 334 414 338 520Z" fill="#3b1f2b" />
        <path d="M212 340 L244 340 C308 366 334 414 338 520 L218 520Z" fill="#241119" />
        <path d="M158 322 L200 376 L242 322 L252 344 L222 520 L178 520 L148 344Z" fill="#f4ebda" />
        <path d="M200 376 L242 322 L252 344 L222 520 L202 520Z" fill="#c2b59e" />
        <path d="M150 340 L120 392 L148 408 L178 520 M250 340 L280 392 L252 408 L222 520" fill="#54303f" stroke="#54303f" strokeWidth="4" strokeLinejoin="round" />
        <path d="M200 366 L158 344 Q152 366 158 388Z M200 366 L242 344 Q248 366 242 388Z" fill="#5fa39b" />
        <path d="M200 366 L242 344 Q248 366 242 388Z" fill="#37746d" />
        <rect x="190" y="354" width="20" height="24" rx="5" fill="#2c5f59" />
        <g fill="#3b1f2b"><circle cx="200" cy="412" r="4" /><circle cx="200" cy="446" r="4" /><circle cx="200" cy="480" r="4" /></g>
        <path d="M104 430 L138 424 L134 448 L112 452Z" fill="#efe6d0" />
        <Rim d="M66 504 C72 416 98 370 148 346" />
      </>
    ),
    skinDetail: (
      <path d="M178 218 Q172 230 176 242 M222 218 Q228 230 224 242" fill="none" stroke="#b07d62" strokeWidth="2.600" strokeLinecap="round" />
    ),
    front: (
      <>
        <path d="M140 146 C130 92 160 54 206 56 C248 58 268 96 260 146 C258 120 250 100 232 92 C214 108 176 110 158 98 C148 110 144 126 140 146Z" fill="#dcb97d" />
        <path d="M232 92 C214 108 176 110 158 98 C180 84 214 82 232 92Z" fill="#b08a50" />
        <path d="M164 72 Q200 56 236 78" fill="none" stroke="#f0d6a2" strokeWidth="4" strokeLinecap="round" />
        <path d="M200 221 L178 225 Q172 226 168 222 M200 221 L222 225 Q228 226 232 222" fill="none" stroke="#9a7a52" strokeWidth="4.500" strokeLinecap="round" />
      </>
    ),
  },

  helena: {
    skin: "#e0ad8c",
    shade: "#a56d57",
    line: "#7a4536",
    iris: "#3f6b4f",
    brow: "#221718",
    browWidth: 4.5,
    head: "M144 150 C142 106 166 82 200 82 C234 82 258 106 256 150 C256 192 242 222 218 246 C209 254 191 254 182 246 C158 222 144 192 144 150Z",
    ears: false,
    mouthY: 226,
    lips: "#c2262c",
    blush: "#d97a5f",
    lashes: true,
    back: (
      <path d="M118 190 C100 108 144 62 204 62 C262 62 302 108 284 188 C276 214 298 238 288 274 C280 306 244 306 238 280 L162 280 C150 308 112 302 110 270 C106 238 124 220 118 190Z" fill="#1e1416" />
    ),
    body: (
      <>
        <Neck skin="#e0ad8c" shade="#a56d57" w={26} />
        <path d="M58 520 C62 420 92 372 146 350 Q200 398 254 350 C308 372 338 420 342 520Z" fill="#b3262b" />
        <path d="M146 350 Q200 398 254 350 L240 332 Q200 362 160 332Z" fill="#e0ad8c" />
        <path d="M206 378 Q232 372 254 350 L240 332 Q224 346 206 350Z" fill="#a56d57" />
        <path d="M206 384 Q232 374 254 350 C308 372 338 420 342 520 L214 520Z" fill="#731417" />
        <path d="M126 360 L148 452 M274 360 L252 452" stroke="#e9dcc3" strokeWidth="14" />
        <path d="M128 446 L272 446 L286 520 L114 520Z" fill="#e9dcc3" />
        <path d="M206 446 L272 446 L286 520 L210 520Z" fill="#b9a98c" />
        <g><circle cx="158" cy="484" r="8" fill="#c43d34" /><circle cx="178" cy="500" r="5" fill="#5fa39b" /><circle cx="238" cy="478" r="7" fill="#e8a94b" /><path d="M214 498 q10 -8 22 2" stroke="#37746d" strokeWidth="6" fill="none" strokeLinecap="round" /></g>
        <Rim d="M62 506 C68 422 98 376 142 354" />
      </>
    ),
    skinDetail: <circle cx="226" cy="214" r="3" fill="#4d2a22" />,
    front: (
      <>
        <path d="M138 168 C124 104 158 70 208 72 C250 74 272 108 262 166 C254 150 252 132 240 118 C224 100 204 98 184 108 C160 120 158 148 138 168Z" fill="#2c1f21" />
        <path d="M138 168 C150 118 176 96 214 96 C184 112 168 130 160 158 C154 176 142 182 138 168Z" fill="#3d2c2e" />
        <path d="M150 100 C172 78 214 74 240 92 M132 200 C120 220 132 236 124 258 M276 198 C290 220 274 240 284 262" fill="none" stroke="#574144" strokeWidth="4" strokeLinecap="round" />
        <path d="M134 118 C154 84 204 64 254 86 L262 100 C214 78 164 96 142 132Z" fill="#c43d34" />
        <path d="M138 122 l-24 -12 l2 22Z M138 124 l-18 22 l22 2Z" fill="#8a231d" />
        <g fill="#e8a94b"><circle cx="142" cy="212" r="5.500" /><circle cx="259" cy="212" r="5.500" /></g>
      </>
    ),
  },

  otavio: {
    skin: "#d7a181",
    shade: "#99654e",
    line: "#6e4131",
    iris: "#4a5a66",
    brow: "#eee6d6",
    browWidth: 8,
    head: "M138 142 C134 86 164 56 200 56 C236 56 266 86 262 142 C264 190 254 226 226 248 C212 258 188 258 174 248 C146 226 136 190 138 142Z",
    ears: [134, 266, 176],
    mouthY: 226,
    blush: "#c9664f",
    back: (
      <path d="M122 186 C108 160 116 130 134 118 L266 118 C284 130 292 160 278 186 C276 206 262 212 254 202 L146 202 C138 212 124 206 122 186Z" fill="#e3dac8" />
    ),
    body: (
      <>
        <Neck skin="#d7a181" shade="#99654e" w={36} />
        <path d="M36 520 C40 412 76 360 148 334 L252 334 C324 360 360 412 364 520Z" fill="#23442f" />
        <path d="M212 334 L252 334 C324 360 360 412 364 520 L220 520Z" fill="#142a1d" />
        <path d="M150 326 Q200 398 250 326 L244 400 Q200 440 156 400Z" fill="#8a2f2a" />
        <path d="M204 366 Q230 352 250 326 L244 400 Q224 420 206 422Z" fill="#591915" />
        <path d="M172 372 q10 10 4 22 M196 384 q8 12 0 26 M226 370 q-8 12 0 22" stroke="#e8a94b" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M148 334 C112 372 110 430 176 520 L150 520 C92 450 92 380 132 340Z M252 334 C288 372 290 430 224 520 L250 520 C308 450 308 380 268 340Z" fill="#0f1a14" />
        <g>
          <path d="M318 520 L318 452" stroke="#4a2c1a" strokeWidth="13" />
          <circle cx="318" cy="442" r="20" fill="#e8a94b" />
          <path d="M304 438 q12 -14 26 -4" stroke="#fff3d4" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
        <Rim d="M40 504 C46 414 82 364 142 340" />
      </>
    ),
    skinDetail: (
      <path d="M156 104 Q200 92 244 104 M164 120 Q200 110 238 120 M148 198 Q156 206 166 206" fill="none" stroke="#99654e" strokeWidth="2.800" strokeLinecap="round" />
    ),
    front: (
      <>
        <path d="M158 92 Q172 72 198 68" fill="none" stroke="#fff3df" strokeWidth="7" strokeLinecap="round" opacity=".5" />
        <path d="M138 194 C150 212 166 214 178 218 Q200 208 222 218 C234 214 250 212 262 194 C264 236 244 272 202 300 C156 272 136 236 138 194Z M182 226 Q200 244 218 226 Q200 216 182 226Z" fill="#eee6d6" fillRule="evenodd" />
        <path d="M222 218 C234 214 250 212 262 194 C264 236 244 272 202 300 C212 268 214 250 212 236 Q220 232 218 226Z" fill="#bfb4a0" />
        <path d="M160 238 q6 18 18 28 M184 252 q4 18 14 30" stroke="#cfc5b1" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="231" cy="172" r="21" fill="rgba(255,244,214,.16)" stroke="#e8a94b" strokeWidth="4" />
        <path d="M250 182 C268 226 262 290 244 350" fill="none" stroke="#e8a94b" strokeWidth="2" />
      </>
    ),
  },

  vitor: {
    skin: "#e7bea2",
    shade: "#ae7a63",
    line: "#82503d",
    iris: "#5a7a4c",
    brow: "#8a3e22",
    browWidth: 5,
    head: "M148 146 C146 104 168 82 200 82 C232 82 254 104 252 146 C252 194 238 228 216 250 C208 258 192 258 184 250 C162 228 148 194 148 146Z",
    ears: [144, 256, 176],
    eyeGap: 27,
    mouthY: 230,
    blush: "#df8a6c",
    back: <path d="M140 156 C128 98 160 62 202 62 C246 62 270 98 260 156Z" fill="#8a3e22" />,
    body: (
      <>
        <Neck skin="#e7bea2" shade="#ae7a63" w={26} />
        <path d="M76 520 C78 424 104 374 158 346 L242 346 C296 374 322 424 324 520Z" fill="#d9d0bd" />
        <path d="M212 346 L242 346 C296 374 322 424 324 520 L218 520Z" fill="#a49a86" />
        <path d="M160 328 L200 372 L240 328 L252 352 L222 392 L200 372 L178 392 L148 352Z" fill="#f2e8d4" />
        <path d="M130 372 L156 352 L196 436 L196 520 L120 520Z" fill="#4c3a2a" />
        <path d="M270 372 L244 352 L204 436 L204 520 L280 520Z" fill="#32251a" />
        <path d="M196 372 L206 372 L212 388 L204 430 L198 430 L190 388Z" fill="#37746d" />
        <path d="M150 470 Q176 500 204 468" fill="none" stroke="#e8a94b" strokeWidth="4" strokeDasharray="5 4" />
        <circle cx="146" cy="472" r="13" fill="#e8a94b" stroke="#8a5a1c" strokeWidth="3" />
        <Rim d="M80 504 C84 426 110 378 150 354" />
      </>
    ),
    skinDetail: (
      <g fill="#b9714f" opacity=".7"><circle cx="164" cy="202" r="2.200" /><circle cx="172" cy="208" r="2" /><circle cx="158" cy="210" r="2" /><circle cx="226" cy="204" r="2" /><circle cx="236" cy="208" r="2" /></g>
    ),
    front: (
      <>
        <path d="M142 156 C132 100 160 64 206 66 C250 68 268 102 258 154 L248 128 C240 112 226 108 214 114 L208 102 L198 118 L184 104 L176 122 L162 116 L154 138Z" fill="#a84f2c" />
        <path d="M168 84 q12 -10 28 -8 M208 80 q16 2 24 14" stroke="#cf7446" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M140 132 Q200 106 260 132" fill="none" stroke="#2b2320" strokeWidth="8" />
        <g transform="rotate(-10 238 116)">
          <rect x="220" y="92" width="36" height="34" rx="6" fill="#2b2320" />
          <ellipse cx="238" cy="92" rx="18" ry="8" fill="#5fa39b" stroke="#8c98a3" strokeWidth="3.500" />
        </g>
      </>
    ),
  },

  silva: {
    skin: "#cf9a78",
    shade: "#875742",
    line: "#5d372a",
    iris: "#3b4d52",
    brow: "#4a4240",
    browWidth: 7,
    head: "M140 146 C138 104 162 84 200 84 C238 84 262 104 260 146 L258 200 C256 228 240 250 220 260 C210 264 190 264 180 260 C160 250 144 228 142 200Z",
    ears: [138, 262, 184],
    mouthY: 236,
    back: <path d="M134 178 L134 130 L266 130 L266 178Z" fill="#57504e" />,
    body: (
      <>
        <Neck skin="#cf9a78" shade="#875742" w={38} />
        <path d="M30 520 C34 408 72 356 150 326 L250 326 C328 356 366 408 370 520Z" fill="#4b4134" />
        <path d="M212 326 L250 326 C328 356 366 408 370 520 L220 520Z" fill="#2c251d" />
        <path d="M160 326 L200 372 L240 326 L248 350 L218 440 L182 440 L152 350Z" fill="#ded3bf" />
        <path d="M192 372 L208 372 L214 390 L206 446 L194 446 L186 390Z" fill="#2c5150" />
        <path d="M150 300 C126 316 110 346 116 372 L152 410 L200 520 L140 520 L96 420Z" fill="#6b5d49" />
        <path d="M250 300 C274 316 290 346 284 372 L248 410 L200 520 L260 520 L304 420Z" fill="#3a3126" />
        <path d="M150 300 C126 316 110 346 116 372 L162 346Z" fill="#82725a" />
        <path d="M250 300 C274 316 290 346 284 372 L238 346Z" fill="#4b4134" />
        <Rim d="M34 504 C40 410 78 360 116 344" />
      </>
    ),
    skinDetail: (clip) => (
      <>
        <g clipPath={clip}>
          <path d="M130 204 C152 218 166 216 180 214 Q200 206 220 214 C234 216 250 216 270 202 L270 280 L130 280Z" fill="#3a3432" opacity=".36" />
          <rect x="120" y="80" width="160" height="62" fill="#2a1c17" opacity=".5" />
        </g>
        <path d="M150 198 Q158 206 170 204 M230 204 Q242 206 250 198 M176 218 Q168 230 172 242 M224 218 Q232 230 228 242" fill="none" stroke="#875742" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    front: (
      <>
        <path d="M86 138 C120 118 280 118 314 138 C322 146 312 152 300 150 C250 138 150 138 100 150 C88 152 78 146 86 138Z" fill="#26221f" />
        <path d="M132 128 C130 78 140 46 168 42 C184 40 192 50 204 50 C216 50 226 40 240 42 C264 48 270 80 268 128 C230 118 170 118 132 128Z" fill="#383230" />
        <path d="M204 50 C216 50 226 40 240 42 C264 48 270 80 268 128 C250 122 230 121 212 120 C222 92 218 66 204 50Z" fill="#211d1b" />
        <path d="M133 108 C172 98 228 98 268 108 L268 128 C230 118 170 118 132 128Z" fill="#8a2f2a" />
        <path d="M140 96 C140 70 148 54 166 50" fill="none" stroke="var(--luz)" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      </>
    ),
  },
};
