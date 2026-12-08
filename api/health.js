export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).end(JSON.stringify({ ok: false, error: "Method not allowed" }));
    return;
  }
  const configured = Boolean(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  res.status(configured ? 200 : 503).end(JSON.stringify({
    ok: configured,
    service: "vault-city-api",
    database: configured ? "configured" : "not_configured"
  }));
}
