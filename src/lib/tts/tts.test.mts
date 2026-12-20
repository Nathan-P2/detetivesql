import assert from "node:assert/strict";
import { test } from "node:test";
import { CAST, NARRATOR_VOICE } from "@/lib/campaign/cast";
import { MOODS } from "@/lib/campaign/types";
import { escapeXml, normalizeSpeechText } from "./normalize";
import { PROSODY_BOUNDS, parseMood, resolveProsody } from "./prosody";
import { ELEVENLABS_CAST, resolveElevenLabsConfig } from "./elevenlabs-cast";
import { GEMINI_CAST, buildGeminiPrompt, pcmToWav, type SpeakerId } from "./gemini-cast";

test("normalizeSpeechText handles abbreviations and ordinals", () => {
  assert.equal(normalizeSpeechText("Detetive da S.Q.L., ramal de V.K."), "Detetive da Ésse Quê Éle, ramal de Vê Ká");
  assert.equal(normalizeSpeechText("Doca 3, vol. 21."), "Doca 3, volume 21.");
  assert.equal(normalizeSpeechText("Comissário da 4ª Delegacia."), "Comissário da quarta Delegacia.");
  assert.equal(normalizeSpeechText("Do 1º ao 10º andar, da 1ª à 10ª sala."), "Do primeiro ao décimo andar, da primeira à décima sala.");
});

test("normalizeSpeechText handles uppercase SQL keywords without altering lowercase text", () => {
  assert.equal(
    normalizeSpeechText("Use LEFT JOIN, INNER JOIN ou JOIN com GROUP BY e ORDER BY."),
    "Use léft djóin, íner djóin ou djóin com grúp bái e órder bái."
  );
  assert.equal(
    normalizeSpeechText("Filtre com SELECT, WHERE, IS NOT NULL, IS NULL, NULL, SUM e COUNT."),
    "Filtre com seléct, uér, ís nót nul, ís nul, nul, sâm e cáunt."
  );
  assert.equal(
    normalizeSpeechText("Ele sumiu na esquina, mas SUM traz a soma."),
    "Ele sumiu na esquina, mas sâm traz a soma."
  );
});

test("normalizeSpeechText formats 24h times in natural pt-BR", () => {
  assert.equal(normalizeSpeechText("Ligação às 02:17."), "Ligação às duas e dezessete.");
  assert.equal(normalizeSpeechText("Entrada às 22:05."), "Entrada às vinte e duas e cinco.");
  assert.equal(normalizeSpeechText("Fechou às 23:00."), "Fechou às vinte e três horas.");
  assert.equal(normalizeSpeechText("Tocou às 00:15 e às 12:30."), "Tocou às meia-noite e quinze e às meio-dia e trinta.");
  assert.equal(normalizeSpeechText("00:00, 01:00 e 12:00."), "meia-noite, uma hora e meio-dia.");
});

test("normalizeSpeechText spells out leading-zero codes without affecting times or normal numbers", () => {
  assert.equal(normalizeSpeechText("Ramal 0413 às 02:22, crachá 417."), "Ramal zero, quatro, um, três às duas e vinte e dois, crachá 417.");
  assert.equal(normalizeSpeechText("Código 00195."), "Código zero, zero, um, nove, cinco.");
});

test("normalizeSpeechText strips markdown and control chars while preserving natural punctuation", () => {
  assert.equal(
    normalizeSpeechText("  *Escuta*\x07: `calma`... sério?! Sim — e agora; pronto, fim.  "),
    "Escuta: calma... sério?! Sim — e agora; pronto, fim."
  );
  assert.equal(normalizeSpeechText("   \x00\x1F  "), "");
});

test("escapeXml escapes &, <, and > for SSML safety", () => {
  assert.equal(escapeXml("A & B < C > D"), "A &amp; B &lt; C &gt; D");
  assert.equal(escapeXml("Nada a escapar, né?"), "Nada a escapar, né?");
});

test("cast voices avoid silent-fallback Thalita and extreme pitch/rate shifts", () => {
  const allowedVoices = new Set([
    "pt-BR-AntonioNeural",
    "pt-BR-FranciscaNeural",
    "pt-PT-DuarteNeural",
  ]);
  const allVoices = [
    ["narra", NARRATOR_VOICE] as const,
    ...Object.entries(CAST).map(([id, member]) => [id, member.voice] as const),
  ];

  for (const [id, voice] of allVoices) {
    assert.ok(!voice.id.includes("Thalita"), `${id} must not use broken Thalita voice`);
    assert.ok(allowedVoices.has(voice.id), `${id} uses unexpected voice ${voice.id}`);

    const pitch = Number.parseInt(voice.pitch, 10);
    const rate = Number.parseInt(voice.rate, 10);
    assert.ok(Math.abs(pitch) <= 6, `${id} base pitch ${voice.pitch} exceeds ±6Hz`);
    assert.ok(Math.abs(rate) <= 8, `${id} base rate ${voice.rate} exceeds ±8%`);
  }
  assert.equal(CAST.vance.voice.id, "pt-PT-DuarteNeural");
});

test("resolveProsody clamps pitch, rate, and volume strictly across all moods and characters", () => {
  const allVoices = [NARRATOR_VOICE, ...Object.values(CAST).map((m) => m.voice)];

  for (const voice of allVoices) {
    for (const mood of MOODS) {
      const resolved = resolveProsody(voice, mood);
      const pitch = Number.parseInt(resolved.pitch, 10);
      const rate = Number.parseInt(resolved.rate, 10);
      const volume = Number.parseInt(resolved.volume, 10);

      assert.equal(resolved.voiceId, voice.id);
      assert.equal(resolved.mood, mood);
      assert.match(resolved.pitch, /^[+-]\d+Hz$/);
      assert.match(resolved.rate, /^[+-]\d+%$/);
      assert.match(resolved.volume, /^[+-]\d+%$/);

      assert.ok(
        pitch >= PROSODY_BOUNDS.pitchHz.min && pitch <= PROSODY_BOUNDS.pitchHz.max,
        `pitch ${resolved.pitch} out of bounds for ${voice.id}/${mood}`
      );
      assert.ok(
        rate >= PROSODY_BOUNDS.ratePct.min && rate <= PROSODY_BOUNDS.ratePct.max,
        `rate ${resolved.rate} out of bounds for ${voice.id}/${mood}`
      );
      assert.ok(
        volume >= PROSODY_BOUNDS.volumePct.min && volume <= PROSODY_BOUNDS.volumePct.max,
        `volume ${resolved.volume} out of bounds for ${voice.id}/${mood}`
      );
    }
  }

  // Extreme synthetic inputs must still clamp strictly.
  const high = resolveProsody({ id: "pt-BR-AntonioNeural", pitch: "+40Hz", rate: "+50%" }, "surpreso");
  assert.equal(high.pitch, "+8Hz");
  assert.equal(high.rate, "+12%");

  const low = resolveProsody({ id: "pt-BR-AntonioNeural", pitch: "-40Hz", rate: "-50%" }, "medo");
  assert.equal(low.pitch, "-8Hz");
  assert.equal(low.rate, "-14%");

  // Unknown mood falls back to neutro.
  assert.equal(parseMood("desconhecido"), "neutro");
  assert.equal(resolveProsody(NARRATOR_VOICE, "invalido").mood, "neutro");
});

test("GEMINI_CAST assigns 11 unique prebuilt voices and builds acting prompts", () => {
  const speakers: SpeakerId[] = ["narra", ...(Object.keys(CAST) as (keyof typeof CAST)[])];
  const voices = new Set<string>();
  for (const s of speakers) {
    const profile = GEMINI_CAST[s];
    assert.ok(profile, `missing Gemini profile for ${s}`);
    assert.ok(profile.voiceName.length > 0);
    assert.ok(profile.direction.length > 20);
    voices.add(profile.voiceName);
  }
  assert.equal(voices.size, speakers.length, "every speaker should have a distinct Gemini voice");

  const prompt = buildGeminiPrompt("rangel", "Feche a porta.", "bravo", "tel");
  assert.match(prompt, /português brasileiro/i);
  assert.match(prompt, /telefone/i);
  assert.match(prompt, /"Feche a porta\."/);
});

test("pcmToWav wraps raw 24kHz mono 16-bit PCM with a valid RIFF/WAVE header", () => {
  const pcm = Buffer.alloc(4800, 0x12);
  const wav = pcmToWav(pcm, 24000, 1, 16);
  assert.equal(wav.length, 44 + pcm.length);
  assert.equal(wav.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(wav.subarray(8, 12).toString("ascii"), "WAVE");
  assert.equal(wav.readUInt32LE(24), 24000);
  assert.equal(wav.readUInt32LE(40), pcm.length);
});

test("ELEVENLABS_CAST assigns 11 unique voices and clamps mood settings", () => {
  const speakers: SpeakerId[] = ["narra", ...(Object.keys(CAST) as (keyof typeof CAST)[])];
  const ids = new Set<string>();
  for (const s of speakers) {
    const cfg = resolveElevenLabsConfig(s, "bravo");
    assert.ok(cfg.voiceId.length > 5, `missing ElevenLabs voiceId for ${s}`);
    assert.ok(cfg.settings.stability >= 0.2 && cfg.settings.stability <= 0.85);
    assert.ok(cfg.settings.speed >= 0.8 && cfg.settings.speed <= 1.15);
    ids.add(ELEVENLABS_CAST[s].voiceId);
  }
  assert.equal(ids.size, speakers.length, "every speaker should have a distinct ElevenLabs voice");
  assert.equal(resolveElevenLabsConfig("silva", "neutro", "nota").v3Tag, "[whispers]");
});
