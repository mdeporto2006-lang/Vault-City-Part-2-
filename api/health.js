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
  const configured = Boolean(url && anon && service);

  if (!configured) {
    res.status(503).end(JSON.stringify({
      ok: false,
      service: "vault-city-api",
      database: "not_configured"
    }));
    return;
  }

  try {
    const response = await fetch(url + "/rest/v1/stores?select=id&limit=1", {
      headers: {
        apikey: service,
        Authorization: `Bearer ${service}`
      }
    });

    if (!response.ok) {
      res.status(503).end(JSON.stringify({
        ok: false,
        service: "vault-city-api",
        database: "connection_failed"
      }));
      return;
    }

    res.status(200).end(JSON.stringify({
      ok: true,
      service: "vault-city-api",
      database: "connected"
    }));
  } catch {
    res.status(503).end(JSON.stringify({
      ok: false,
      service: "vault-city-api",
      database: "connection_failed"
    }));
  }
}
