import { countToday, save } from "@/lib/messages";

export const runtime = "nodejs";

const HOUR = 3_600_000;
const PER_VISITOR = 5; // an hour
const PER_DAY = 200; // from everyone, so a bot can't fill the database
const recent = new Map<string, number[]>();

const fail = (error: string, status: number) => Response.json({ error }, { status });

function tooMany(who: string) {
  const now = Date.now();
  for (const [k, times] of recent) if (now - times[times.length - 1] > HOUR) recent.delete(k);
  const times = (recent.get(who) ?? []).filter((t) => now - t < HOUR);
  if (times.length >= PER_VISITOR) return true;
  recent.set(who, [...times, now]);
  return false;
}

export async function POST(req: Request) {
  // Requiring JSON means other websites can't post here from a plain form.
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail("Send JSON.", 415);
  if (Number(req.headers.get("content-length") ?? 0) > 30_000) return fail("That message is too long.", 413);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object") throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return fail("That message couldn’t be read.", 400);
  }

  const text = (k: string) => (typeof body[k] === "string" ? (body[k] as string).trim() : "");
  const name = text("name"), email = text("email"), message = text("message");

  // Hidden field: people leave it empty, bots fill it in. Pretend it worked.
  if (text("website")) return Response.json({ ok: true });

  if (!name || name.length > 100) return fail("Please add your name, up to 100 characters.", 400);
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please check your email address.", 400);
  if (!message || message.length > 5000) return fail("Please write a message, up to 5,000 characters.", 400);

  const who = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  try {
    if (tooMany(who) || (await countToday()) >= PER_DAY) return fail("Too many messages for now. Please email me instead.", 429);
    await save({ name, email, message });
  } catch (e) {
    console.error("Could not save a contact message:", e);
    return fail("Your message wasn’t saved. Please email me instead.", 500);
  }
  return Response.json({ ok: true });
}
