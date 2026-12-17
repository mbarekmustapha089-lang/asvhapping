import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "asv_admin_session";
const MAX_AGE = 8 * 60 * 60;

function sign(value, secret) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function validSession(event, secret) {
  const cookieHeader = event.headers.cookie || event.headers.Cookie || "";
  const token = cookieHeader.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.exp > Date.now() && data.sub === "asv-admin";
  } catch {
    return false;
  }
}

function response(statusCode, body, cookie = "") {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Set-Cookie": cookie || `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
    },
    body: JSON.stringify(body)
  };
}

export async function handler(event) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || !password) {
    return response(503, { ok: false, error: "Admin-Zugang ist noch nicht serverseitig eingerichtet. Bitte Netlify-Umgebungsvariablen ADMIN_PASSWORD und ADMIN_SESSION_SECRET setzen." });
  }

  if (event.httpMethod === "GET") {
    return response(200, { authenticated: validSession(event, secret) }, "");
  }

  if (event.httpMethod !== "POST") {
    return response(405, { ok: false, error: "Method not allowed" });
  }

  let body;
  try { body = JSON.parse(event.body || "{}"); } catch { return response(400, { ok: false, error: "Ungültige Anfrage." }); }

  if (body.action === "logout") {
    return response(200, { ok: true }, `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);
  }

  if (body.action !== "login" || typeof body.password !== "string") {
    return response(400, { ok: false, error: "Ungültige Anfrage." });
  }

  const supplied = Buffer.from(body.password);
  const expected = Buffer.from(password);
  const matches = supplied.length === expected.length && timingSafeEqual(supplied, expected);
  if (!matches) return response(401, { ok: false, error: "Passwort ist falsch." });

  const payload = Buffer.from(JSON.stringify({ sub: "asv-admin", exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  const token = `${payload}.${sign(payload, secret)}`;
  return response(200, { ok: true }, `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`);
}
