// Real serverless form submission endpoint for /login (Private Access) & /contact (Desk)
// Supports Resend (RESEND_API_KEY) OR Supabase (SUPABASE_URL + SUPABASE_SECRET_KEY + SUPABASE_INBOX_TABLE).
// Never fakes success: returns 503 { configured: false } if no backend provider is configured.

const ALLOWED_ORIGINS = new Set([
  "https://tovenza.in",
  "https://www.tovenza.in",
  "https://tovenza.vercel.app"
]);

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const rateBuckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const prev = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX) { rateBuckets.set(ip, prev); return false; }
  prev.push(now);
  rateBuckets.set(ip, prev);
  if (rateBuckets.size > 500) {
    for (const [k, arr] of rateBuckets) {
      if (!arr.some((t) => now - t < RATE_WINDOW_MS)) rateBuckets.delete(k);
    }
  }
  return true;
}

function originAllowed(val, deploymentHost) {
  if (!val) return false;
  try {
    const o = new URL(val).origin;
    return ALLOWED_ORIGINS.has(o) || (deploymentHost && o === deploymentHost);
  } catch {
    return false;
  }
}

function cleanText(val, max) {
  if (typeof val !== "string") return "";
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 16384) throw new Error("TOO_LARGE");
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { ok: false, error: "Method not allowed." });
  }

  const deploymentHost = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null;
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  if ((origin && !originAllowed(origin, deploymentHost)) || (!origin && referer && !originAllowed(referer, deploymentHost))) {
    return sendJson(res, 403, { ok: false, error: "Origin not permitted." });
  }

  const ct = String(req.headers["content-type"] || "").toLowerCase();
  if (!ct.includes("application/json")) {
    return sendJson(res, 415, { ok: false, error: "Expected JSON payload." });
  }

  const ip = String(req.headers["cf-connecting-ip"] || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  if (!checkRateLimit(ip)) {
    res.setHeader("Retry-After", "600");
    return sendJson(res, 429, { ok: false, error: "Too many requests. Please wait a few minutes or email support@tovenza.in." });
  }

  let data;
  try {
    data = await readBody(req);
  } catch (err) {
    return sendJson(res, err?.message === "TOO_LARGE" ? 413 : 400, { ok: false, error: "Invalid request payload." });
  }

  // Honeypot spam trap (silently accept bots without emailing/storing)
  if (cleanText(data.website, 120)) {
    return sendJson(res, 200, { ok: true, mode: "accepted" });
  }

  const kind = data.kind === "access" ? "access" : "contact";
  const name = cleanText(data.name, 100);
  const email = cleanText(data.email, 254).toLowerCase();
  const topic = cleanText(data.topic, 100) || (kind === "access" ? "Private Access" : "General Enquiry");
  const message = cleanText(data.message, 1500);

  if (!name || !EMAIL_RE.test(email) || (kind === "contact" && !message)) {
    return sendJson(res, 400, { ok: false, error: "Please provide a valid name, email, and message." });
  }

  // 1. Preferred provider: Resend (instant email to support@tovenza.in)
  if (process.env.RESEND_API_KEY) {
    const from = process.env.RESEND_FROM || "TOVENZA Desk <onboarding@resend.dev>";
    const to = process.env.RESEND_TO || "support@tovenza.in";
    const subject = kind === "access"
      ? `TOVENZA Private Access Request — ${name}`
      : `TOVENZA Desk [${topic}] — ${name}`;
    const text = [
      `Type: ${kind === "access" ? "Private Access Request" : "Contact Enquiry"}`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Topic / Interest: ${topic}`,
      message ? `\nMessage:\n${message}` : ""
    ].filter(Boolean).join("\n");

    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ from, to: [to], reply_to: email, subject, text }),
        signal: AbortSignal.timeout(8000)
      });
      if (!r.ok) return sendJson(res, 502, { ok: false, error: "Email delivery failed. Please email support@tovenza.in directly." });
      return sendJson(res, 200, { ok: true, mode: "email" });
    } catch {
      return sendJson(res, 502, { ok: false, error: "Unable to reach email service. Please email support@tovenza.in directly." });
    }
  }

  // 2. Optional provider: Supabase REST insert (only when SUPABASE_INBOX_TABLE is explicitly configured)
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY && process.env.SUPABASE_INBOX_TABLE) {
    const table = process.env.SUPABASE_INBOX_TABLE.replace(/[^a-zA-Z0-9_]/g, "");
    try {
      const r = await fetch(`${new URL(process.env.SUPABASE_URL).origin}/rest/v1/${table}`, {
        method: "POST",
        headers: {
          apikey: process.env.SUPABASE_SECRET_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({ kind, name, email, topic, message: message || null }),
        signal: AbortSignal.timeout(8000)
      });
      if (!r.ok) return sendJson(res, 502, { ok: false, error: "Could not save request right now. Please email support@tovenza.in directly." });
      return sendJson(res, 200, { ok: true, mode: "stored" });
    } catch {
      return sendJson(res, 502, { ok: false, error: "Unable to reach database. Please email support@tovenza.in directly." });
    }
  }

  // Honest fallback when no provider env var is configured yet
  return sendJson(res, 503, {
    ok: false,
    configured: false,
    error: "Direct submission is not enabled yet. Opening your email client instead."
  });
}
