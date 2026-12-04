import { z } from "zod";
import { checkAnswer, checkToken } from "@/lib/escape-server";

// Vérification des grandes énigmes du Cyber Escape Challenge (côté serveur).
const Body = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("answer"),
    enigma: z.enum(["forensics", "crypto", "web"]),
    answer: z.string().max(200),
  }),
  z.object({
    kind: z.literal("token"),
    token: z.string().max(2000),
    level: z.enum(["debutant", "normal", "avance"]),
  }),
]);

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "Requête invalide" }, 400);

  const body = parsed.data;
  if (body.kind === "answer") return json({ ok: checkAnswer(body.enigma, body.answer) });
  return json(checkToken(body.token, body.level));
}
