import { createHash, timingSafeEqual } from "crypto";

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

export async function POST(request) {
  const username = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!username || !passwordHash) {
    return Response.json({ ok: false, error: "admin_not_configured" }, { status: 503 });
  }
  let body;
  try { body = await request.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const givenHash = sha256(String(body.password || ""));
  const a = Buffer.from(givenHash);
  const b = Buffer.from(passwordHash.toLowerCase());
  const passwordOk = a.length === b.length && timingSafeEqual(a, b);
  if (String(body.username || "") !== username || !passwordOk) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const token = sha256(`${username}:${passwordHash.toLowerCase()}`);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": `mk_admin=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800${secure}` }
  });
}
