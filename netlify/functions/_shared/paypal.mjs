import { connectLambda, getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual } from "node:crypto";

export function connectStore(event) {
  connectLambda(event);
  // Strong consistency requires Netlify's uncached edge endpoint, which is
  // not present in every Functions runtime. Use the supported default mode.
  return getStore({ name: "asv-happing-shop", region: "eu-central-1" });
}
export function json(statusCode, body) {
  return { statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(body) };
}
export function readBody(event) {
  try { return JSON.parse(event.body || "{}"); } catch { return null; }
}
export function isAdmin(event) {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_sECRET;
  if (!secret) return false;
  const header = event.headers.cookie || event.headers.Cookie || "";
  const token = header.split(";").map(v => v.trim()).find(v => v.startsWith("asv_admin_session="))?.slice("asv_admin_session=".length);
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const a = Buffer.from(signature), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a,b)) return false;
  try { const data=JSON.parse(Buffer.from(payload,"base64url").toString("utf8")); return data.sub==="asv-admin" && data.exp>Date.now(); } catch { return false; }
}
export async function paypalToken() {
  const id=process.env.PAYPAL_CLIENT_ID, secret=process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new Error("PayPal Live credentials are missing in Netlify environment variables.");
  const auth=Buffer.from(id+":"+secret).toString("base64");
  const response=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+auth,"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
  const data=await response.json();
  if (!response.ok || !data.access_token) throw new Error(data.error_description || "Could not authenticate with PayPal.");
  return data.access_token;
}
