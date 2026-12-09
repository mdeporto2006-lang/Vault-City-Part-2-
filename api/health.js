export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).end(JSON.stringify({ ok: false, error: "Method not allowed" }));
    return;
  }

  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anon || !service) {
    res.status(503).end(JSON.stringify({
      ok: false, service: "vault-city-api", database: "not_configured"
    }));
    return;
  }

  try {
    const response = await fetch(url + "/rest/v1/stores?select=id&limit=1", {
      headers: { apikey: service, Authorization: `Bearer ${service}` }
    });

    if (!response.ok) {
      const raw = await response.text();
      let detail = {};
      try {
        const parsed = JSON.parse(raw);
        detail = {
          code: parsed.code || null,
          message: parsed.message || parsed.msg || null,
          hint: parsed.hint || null
        };
      } catch {
        detail = { message: "Supabase returned a non-JSON error response." };
      }
      res.status(503).end(JSON.stringify({
        ok: false,
        service: "vault-city-api",
        database: "connection_failed",
        supabase_status: response.status,
        supabase_error: detail
      }));
      return;
    }

    res.status(200).end(JSON.stringify({
      ok: true, service: "vault-city-api", database: "connected"
    }));
  } catch (error) {
    res.status(503).end(JSON.stringify({
      ok: false,
      service: "vault-city-api",
      database: "connection_failed",
      error: error.name || "NetworkError"
    }));
  }
}
