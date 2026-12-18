import { json } from "./_shared/paypal.mjs";

export async function handler(event) {
  if (event.httpMethod !== "GET") return json(405, { error: "Method not allowed" });
  const clientId = process.env.PAYPAL_CLIENT_ID;
  if (!clientId) return json(503, { error: "PayPal is not configured for card payments yet." });
  return json(200, { clientId });
}
