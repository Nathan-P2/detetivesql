// Plays the whole campaign through the real engine: every mission must be solvable, with one answer only.
import assert from "node:assert/strict";
import { test } from "node:test";
import initSqlJs from "sql.js";
import { adviceFor, fillArchive, isAccepted, isBreakthrough, printsAnswer, runQuery } from "@/lib/sql/engine";
import { CODE, SECRET_ACCOUNT } from "./archive";
import { CHAPTERS, MISSIONS } from "./chapters";
import { MANUAL } from "./manual";
import { NEW_SAVE, PERKS, RANKS, confrontXp, missionXp, owesPerk, rankOf, starsFor, xpOf, type Save } from "./progress";
import { readScript } from "./screenplay";
import { peopleMet, placeBefore, scriptsOf, stageAt } from "./stage";

const SQL = await initSqlJs();
const archives = CHAPTERS.map((chapter) => {
  const db = new SQL.Database();
  fillArchive(db, chapter.number);
  return db;
});
const ask = (chapter: number, sql: string) => {
  const result = runQuery(archives[chapter - 1], sql);
  assert.equal(result.error, undefined, `${result.error?.raw}\n${sql}`);
  return result;
};
const rows = (chapter: number, sql: string) => ask(chapter, sql).prints.at(-1)!.rows;

test("every scene is a readable screenplay", () => {
  for (const chapter of CHAPTERS) {
    for (const step of chapter.steps) {
      for (const script of scriptsOf(step)) {
        for (const beat of readScript(script)) {
          if ("options" in beat) {
            assert.equal(new Set(beat.options.map((o) => o.trait)).size, 3, `${step.id}: one option per trait`);
          } else if ("text" in beat) {
            assert.ok(beat.text.length <= 240, `${step.id}: line too long: ${beat.text}`);
          }
        }
      }
    }
  }
});

test("whoever speaks is on stage, and never twice", () => {
  for (const chapter of CHAPTERS) {
    chapter.steps.forEach((step, index) => {
      for (const script of scriptsOf(step)) {
        const beats = readScript(script);
        beats.forEach((beat, at) => {
          const { place, left, right } = stageAt(beats, at, placeBefore(chapter, index));
          assert.ok(place);
          if (left && right) assert.notEqual(left.who, right.who, `${step.id}: ${left.who} twice`);
          if ("who" in beat && beat.who !== "narra" && !beat.via) {
            assert.ok([left, right].some((actor) => actor?.who === beat.who), `${step.id}: ${beat.who} speaks off stage`);
          }
        });
      }
    });
  }
  assert.deepEqual(peopleMet(CHAPTERS, {}, 1), []);
  assert.ok(peopleMet(CHAPTERS, { 1: 99 }, 1).includes("iris"));
  assert.ok(!peopleMet(CHAPTERS, { 1: 99 }, 1).includes("vitor"));
});

for (const chapter of CHAPTERS) {
  test(`chapter ${chapter.number} can be solved`, () => {
    const solved = new Set(MISSIONS.filter((m) => Number(m.id[0]) < chapter.number).map((m) => m.id));
    for (const step of chapter.steps) {
      if (step.kind === "mission") {
        const result = ask(chapter.number, step.hints[2]);
        assert.ok(printsAnswer(result, step.answer), `${step.id}: the last hint must print the answer`);
        if (result.prints.at(-1)!.total <= 12) assert.ok(isBreakthrough(result, step.answer), `${step.id}: bell`);
        const skeleton = runQuery(archives[chapter.number - 1], step.hints[1]);
        const said = skeleton.error?.message ?? adviceFor(step.hints[1], skeleton);
        assert.match(said ?? "", /lacunas/, `${step.id}: the second hint is a skeleton to fill in`);
        if (step.teaches) {
          const lesson = ask(chapter.number, MANUAL[step.teaches].example);
          assert.ok(lesson.prints[0].total > 0, `${step.id}: empty lesson`);
          assert.ok(!isBreakthrough(lesson, step.answer), `${step.id}: the lesson gives the answer away`);
        }
        solved.add(step.id);
      }
      const proofs =
        step.kind === "confront" ? step.lies.map((l) => l.proofs) : step.kind === "accuse" ? step.slots.map((s) => s.proofs) : [];
      for (const list of proofs) {
        assert.ok(list.length > 0);
        for (const id of list) assert.ok(solved.has(id), `${step.id} asks for ${id} too early`);
      }
    }
  });
}

test("each question has a single answer", () => {
  const only = (id: string) => {
    const mission = MISSIONS.find((m) => m.id === id)!;
    const found = rows(Number(id[0]), mission.hints[2]);
    assert.equal(found.length, 1, `${id}: ${JSON.stringify(found)}`);
  };
  for (const id of ["2.1", "2.3", "3.1", "3.3", "4.1", "4.3", "5.1", "5.2", "5.3", "6.1", "6.2", "8.2", "8.3"]) only(id);

  const answers = (id: string) => MISSIONS.find((m) => m.id === id)!;
  assert.equal(rows(1, answers("1.1").hints[2])[0][2], "Cine Eldorado");
  assert.equal(
    rows(1, `SELECT * FROM depoimentos WHERE texto LIKE '%escada de serviço%' AND ocorrencia = ${CODE.theft}`).length,
    1
  );
  // 2.2: at 22:42 badge 417 is in the vault and in exactly one other room.
  assert.deepEqual(
    rows(2, "SELECT setor FROM acessos WHERE cracha = 417 AND data = '1954-11-14' AND '22:42' BETWEEN entrada AND saida ORDER BY 1"),
    [["Sala de Monitoramento"], ["Sala do Cofre"]]
  );
  // 3.2: only one item turns up in both places.
  assert.deepEqual(
    rows(3, `SELECT item FROM provas WHERE ocorrencia = ${CODE.theft} AND local IN ('Sala do Cofre', 'Escada de Serviço') GROUP BY item HAVING COUNT(DISTINCT local) = 2`),
    [["Fio de seda vermelha"]]
  );
  const payroll = rows(4, answers("4.2").hints[2]);
  assert.deepEqual(payroll[0], ["Arthur Vance", 480_000]);
  assert.ok(payroll.some((r) => r[0] === "Otávio Mendes" && r[1] === 90_000));
  // 6.3: one single call at 22:53.
  assert.equal(rows(6, "SELECT * FROM telefonemas WHERE data = '1954-11-14' AND hora = '22:53' AND de_numero = '2210'").length, 1);
  // 7.1: thirteen gaps, seven of them with Íris's key, and the story says so.
  assert.equal(rows(7, answers("7.1").hints[2]).length, 13);
  assert.equal(rows(8, answers("7.1").hints[2]).length, 13);
  assert.equal(rows(7, "SELECT * FROM remocoes WHERE chave = 'Íris Fontoura'").length, 7);
  // 7.3: Rangel worked the seven nights, nobody else did.
  const crew = rows(7, answers("7.3").hints[2]);
  assert.deepEqual(crew[0], ["Augusto Rangel", 7]);
  assert.ok(Number(crew[1][1]) < 7, JSON.stringify(crew[1]));
  // 8.1: one call from the workshop to the basement that night.
  assert.deepEqual(rows(8, "SELECT hora FROM telefonemas WHERE de_numero = '4471' AND para_numero = '0413'"), [["02:22"]]);
});

test("the numbers quoted in the story match the archive", () => {
  assert.equal(SECRET_ACCOUNT, 187_400);
  assert.deepEqual(
    rows(4, "SELECT COUNT(*), SUM(valor) FROM transacoes WHERE destino = 'Conta 1138'"),
    [[14, SECRET_ACCOUNT]]
  );
  // The clock is only on the books after Vitor's death, and a plain JOIN never shows it.
  assert.equal(rows(6, "SELECT * FROM cargas WHERE volume = 217 AND doca = 3").length, 0);
  assert.equal(rows(8, "SELECT * FROM cargas JOIN navios ON navios.id = navio_id WHERE volume = 217 AND cargas.doca = 3").length, 0);
  // Nothing is missing from the sequence that the carbon copies do not explain.
  assert.equal(rows(6, "SELECT * FROM ocorrencias WHERE resumo LIKE '%Nassau%' OR resumo LIKE '%Barão%'").length, 0);
});

test("the archive cannot be changed and mistakes are explained", () => {
  const db = archives[0];
  const before = rows(1, "SELECT COUNT(*) FROM pessoas");
  const attack = runQuery(db, "SELECT 1; DELETE FROM pessoas;");
  assert.equal(attack.tampered, true);
  assert.deepEqual(rows(1, "SELECT COUNT(*) FROM pessoas"), before);
  assert.match(runQuery(db, "SELECT * FROM gaveta").error!.message, /"gaveta"/);
  assert.match(runQuery(db, "SELECT nome FROM pessoas WHERE nome = Clara").error!.message, /'Clara'/);
  assert.match(runQuery(db, "SELECT p.sapato FROM pessoas p").error!.message, /"p\.sapato"/);
  assert.match(runQuery(db, "SELECT nome, FROM pessoas").error!.message, /FROM/);
  assert.match(runQuery(db, "SELECT nome FROM pessoas WHERE COUNT(*) > 2").error!.message, /HAVING/);
});

test("answers are forgiving about form, not about content", () => {
  assert.ok(isAccepted(" clara   salles. ", ["Clara Salles"]));
  assert.ok(isAccepted("R$ 187.400", ["187400"]));
  assert.ok(isAccepted("4a delegacia", ["4ª Delegacia"]));
  assert.ok(!isAccepted("Clara", ["Clara Salles"]));
  assert.ok(!isAccepted("", [""]));
});

test("progression: stars, experience and ranks", () => {
  assert.equal(starsFor({ hints: 0, misses: 0 }, []), 3);
  assert.equal(starsFor({ hints: 1, misses: 1 }, []), 1);
  assert.equal(starsFor({ hints: 1, misses: 1 }, ["caderno", "sangue"]), 3);
  assert.equal(starsFor({ hints: 3, misses: 9 }, []), 1);
  assert.equal(owesPerk(NEW_SAVE), false);

  const played = (stars: number, misses: number): Save => ({
    ...NEW_SAVE,
    missions: Object.fromEntries(MISSIONS.map((m) => [m.id, { hints: 0, misses: 0, stars }])),
    confronts: Object.fromEntries(
      CHAPTERS.flatMap((c) => c.steps)
        .filter((s) => s.kind === "confront" || s.kind === "accuse")
        .map((s) => [s.id, { misses, best: misses }])
    ),
  });
  assert.equal(xpOf(played(3, 0)), 24 * missionXp(3) + 5 * confrontXp("2.x", 0) + confrontXp("8.y", 0));
  // Someone who plays with a few stumbles still reaches the last rank before the finale.
  assert.equal(rankOf(played(2, 1)).index, RANKS.length - 1);
  // One skill for each promotion, and always at least one left to choose from.
  assert.ok(Object.keys(PERKS).length > RANKS.length - 1);
});
