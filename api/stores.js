/**
 * Vault City Store API
 * GET /api/stores       List the signed-in owner's stores
 * POST /api/stores      Create a store for the signed-in owner
 * PATCH /api/stores     Update an owned store
 * The service-role key is used server-side only after JWT validation.
 */
const send = (res, status, data) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).end(JSON.stringify(data));
};

const config = () => {
  const rawUrl = process.env.SUPABASE_URL;
  const url = rawUrl?.endsWith("/") ? rawUrl.slice(0, -1) : rawUrl;
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !service) throw new Error("Backend is not configured.");
  return { url, anon, service };
};

async function authenticate(req) {
  const match = String(req.headers.authorization || "").match(/^Bearer\\s+(.+)$/i);
  if (!match) return null;
  const { url, anon } = config();
  const response = await fetch(url + "/auth/v1/user", {
    headers: { apikey: anon, Authorization: `Bearer ${match[1]}` }
  });
  if (!response.ok) return null;
  return { user: await response.json(), token: match[1] };
}

async function database(path, method = "GET", body) {
  const { url, service } = config();
  const response = await fetch(url + path, {
    method,
    headers: {
      apikey: service,
      Authorization: `Bearer ${service}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    const error = new Error(data?.message || "Database request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export default async function handler(req, res) {
  try {
    if (req.method === "OPTIONS") {
      res.setHeader("Allow", "GET, POST, PATCH, OPTIONS");
      return send(res, 204, {});
    }
    if (!["GET", "POST", "PATCH"].includes(req.method)) {
      res.setHeader("Allow", "GET, POST, PATCH, OPTIONS");
      return send(res, 405, { error: "Method not allowed." });
    }
    const session = await authenticate(req);
    if (!session) return send(res, 401, { error: "Sign in required." });

    if (req.method === "GET") {
      const rows = await database(
        `/rest/v1/stores?owner_id=eq.${encodeURIComponent(session.user.id)}&select=id,slug,name,published,content,shipping,created_at,updated_at&order=created_at.desc`
      );
      return send(res, 200, { stores: rows || [] });
    }

    if (req.method === "POST") {
      const name = String(req.body?.name || "").trim().slice(0, 80);
      const slug = String(req.body?.slug || "").trim().toLowerCase();
      if (name.length < 2) return send(res, 400, { error: "Store name must be at least 2 characters." });
      if (!/^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])$/.test(slug)) {
        return send(res, 400, { error: "Store URL must be 3–50 characters, using lowercase letters, numbers, and hyphens." });
      }
      const rows = await database("/rest/v1/stores", "POST", [{
        owner_id: session.user.id,
        name,
        slug,
        published: false,
        content: {},
        shipping: { shipFlat: 8, freeOver: 150 }
      }]);
      return send(res, 201, { store: rows?.[0] || null });
    }

    const id = String(req.body?.id || "").trim();
    if (!id) return send(res, 400, { error: "Store id is required." });
    const allowed = ["name", "content", "shipping", "published"];
    const update = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
    if (update.name !== undefined) {
      update.name = String(update.name).trim().slice(0, 80);
      if (update.name.length < 2) return send(res, 400, { error: "Store name must be at least 2 characters." });
    }
    if (update.published !== undefined && typeof update.published !== "boolean") {
      return send(res, 400, { error: "Published must be true or false." });
    }
    if (!Object.keys(update).length) return send(res, 400, { error: "No store changes supplied." });
    update.updated_at = new Date().toISOString();
    const rows = await database(
      `/rest/v1/stores?id=eq.${encodeURIComponent(id)}&owner_id=eq.${encodeURIComponent(session.user.id)}`,
      "PATCH",
      update
    );
    if (!rows?.length) return send(res, 404, { error: "Store not found." });
    return send(res, 200, { store: rows[0] });
  } catch (error) {
    const status = error.status && error.status < 500 ? error.status : 500;
    return send(res, status, { error: status === 500 ? "Vault City store service error. Check server logs." : error.message });
  }
}
