import { createHash } from "crypto";

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

export async function GET(request) {
  const username = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!username || !passwordHash) return Response.json({ ok: false }, { status: 503 });
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/mk_admin=([a-f0-9]+)/);
  const expected = sha256(`${username}:${passwordHash.toLowerCase()}`);
  if (match && match[1] === expected) return Response.json({ ok: true });
  return Response.json({ ok: false }, { status: 401 });
}
