import { z } from "zod";
import {
  checkAnswer,
  checkToken,
  cleanPseudo,
  computeScore,
  finishRun,
  MIN_SECONDS,
  readFinish,
  startRun,
} from "@/lib/escape-server";
import { addScore, getTopScores } from "@/lib/escape-scores";

// Vérifications du Cyber Escape Challenge (côté serveur) : réponses, jeton de la console,
// chronomètre signé, score et classement.
const LevelEnum = z.enum(["debutant", "normal", "avance"]);

const Body = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("answer"),
    enigma: z.enum(["forensics", "crypto", "web"]),
    answer: z.string().max(200),
    /** Jeton de partie : envoyé avec la réponse de l'énigme 3 pour figer le chronomètre. */
    run: z.string().max(1000).optional(),
  }),
  z.object({
    kind: z.literal("token"),
    token: z.string().max(2000),
    level: LevelEnum,
  }),
  z.object({ kind: z.literal("start"), level: LevelEnum }),
  z.object({ kind: z.literal("top"), level: LevelEnum }),
  z.object({
    kind: z.literal("score"),
    finish: z.string().max(1000),
    pseudo: z.string().max(60),
    hints: z.number().int().min(0).max(200),
    errors: z.number().int().min(0).max(200),
    answers: z.object({ forensics: z.string().max(200), crypto: z.string().max(200), web: z.string().max(200) }),
  }),
]);

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "Requête invalide" }, 400);

  const body = parsed.data;
  switch (body.kind) {
    case "answer": {
      const ok = checkAnswer(body.enigma, body.answer);
      const fin = ok && body.enigma === "web" && body.run ? finishRun(body.run) : null;
      return json(fin ? { ok, ...fin } : { ok });
    }
    case "token":
      return json(checkToken(body.token, body.level));
    case "start":
      return json(startRun(body.level));
    case "top":
      return json({ scores: await getTopScores(body.level) });
    case "score": {
      const fin = readFinish(body.finish);
      if (!fin) return json({ ok: false, reason: "run" });
      const seconds = Math.round((fin.end - fin.start) / 1000);
      if (seconds < MIN_SECONDS[fin.level]) return json({ ok: false, reason: "tooFast" });
      const all = (["forensics", "crypto", "web"] as const).every((id) => checkAnswer(id, body.answers[id]));
      if (!all) return json({ ok: false, reason: "answers" });
      const pseudo = cleanPseudo(body.pseudo);
      if (!pseudo) return json({ ok: false, reason: "pseudo" });
      const score = computeScore(fin.level, seconds, body.hints, body.errors);
      const res = await addScore({ run_id: fin.id, pseudo, level: fin.level, score, seconds, hints: body.hints, errors: body.errors });
      return json(res.ok ? { ok: true, score, seconds, rank: res.rank } : { ok: false, reason: res.reason });
    }
  }
}
