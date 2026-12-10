/**
 * Vault City Products API
 * Requires SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
 *
 * GET    /api/products?store=<slug>  Public published catalog (engine-compatible)
 * POST   /api/products               Create a product (owner JWT required)
 * PATCH  /api/products               Update a product (owner JWT required)
 * DELETE /api/products?id=<id>&store=<slug> (owner JWT required)
 *
 * Never expose SUPABASE_SERVICE_ROLE_KEY to the browser.
 */
const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

const config = () => {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !service) throw new Error("Backend is not configured");
  return { url, anon, service };
};

async function supabase(path, { method = "GET", key, token, body } = {}) {
  const { url } = config();
  const response = await fetch(url + path, {
    method,
    headers: {
      apikey: key || config().service,
      Authorization: `Bearer ${token || key || config().service}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    const error = new Error(data?.message || data?.hint || "Database request failed");
    error.status = response.status;
    throw error;
  }
  return data;
}

async function authenticate(req) {
  const authorization = req.headers.authorization || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const { url, anon } = config();
  const response = await fetch(url + "/auth/v1/user", {
    headers: { apikey: anon, Authorization: `Bearer ${match[1]}` }
  });
  if (!response.ok) return null;
  return { user: await response.json(), token: match[1] };
}

function storeSlug(req) {
  const value = String(req.query?.store || process.env.VC_DEFAULT_STORE_SLUG || "").trim();
  return value;
}

function toEngineProduct(row) {
  return {
    id: row.id, n: row.n, b: row.b, t: row.t, c: row.c,
    cond: row.cond, p: Number(row.p), img: row.img || "",
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    was: row.was == null ? null : Number(row.was),
    color: row.color || "", d: row.created_at
  };
}

export default async function handler(req, res) {
  try {
    if (req.method === "OPTIONS") {
      res.setHeader("Allow", "GET, POST, PATCH, DELETE, OPTIONS");
      return json(res, 204, {});
    }
    const slug = storeSlug(req);
    if (req.method === "GET") {
      if (!slug) return json(res, 400, { error: "Store slug is required." });
      const session = await authenticate(req);
      if (session) {
        const owned = await supabase("/rest/v1/stores?slug=eq." + encodeURIComponent(slug) + "&owner_id=eq." + encodeURIComponent(session.user.id) + "&select=id,content,shipping,published&limit=1");
        const store = owned?.[0];
        if (store) {
          const rows = await supabase("/rest/v1/products?store_id=eq." + store.id + "&select=*&order=created_at.desc");
          return json(res, 200, { products: (rows || []).map(toEngineProduct), content: store.content || {}, shipping: store.shipping || { shipFlat: 8, freeOver: 150 }, owner: true });
        }
      }
      const stores = await supabase("/rest/v1/stores?slug=eq." + encodeURIComponent(slug) + "&select=id,content,shipping,published&limit=1");
      const store = stores?.[0];
      if (!store || !store.published) return json(res, 404, { error: "Store not found." });
      const rows = await supabase("/rest/v1/products?store_id=eq." + store.id + "&published=eq.true&select=*&order=created_at.desc");
      return json(res, 200, { products: (rows || []).map(toEngineProduct), content: store.content || {}, shipping: store.shipping || { shipFlat: 8, freeOver: 150 } });
    }

    if (!["POST", "PATCH", "DELETE"].includes(req.method)) {
      res.setHeader("Allow", "GET, POST, PATCH, DELETE, OPTIONS");
      return json(res, 405, { error: "Method not allowed." });
    }

    const session = await authenticate(req);
    if (!session) return json(res, 401, { error: "Sign in required." });
    if (!slug && req.method !== "DELETE") return json(res, 400, { error: "Store slug is required." });

    const stores = await supabase(`/rest/v1/stores?slug=eq.${encodeURIComponent(slug)}&owner_id=eq.${encodeURIComponent(session.user.id)}&select=id&limit=1`);
    const store = stores?.[0];
    if (!store) return json(res, 403, { error: "You do not own this store." });

    if (req.method === "POST") {
      const p = req.body || {};
      if (!p.n || !Number.isFinite(Number(p.p)) || Number(p.p) <= 0) {
        return json(res, 400, { error: "Product name and a price greater than zero are required." });
      }
      const created = await supabase("/rest/v1/products", {
        method: "POST",
        body: [{
          ...(p.id ? { id: String(p.id).slice(0, 100) } : {}),
          store_id: store.id, n: String(p.n).slice(0, 160),
          b: String(p.b || "Independent").slice(0, 100),
          t: String(p.t || "").slice(0, 100), c: String(p.c || "Other").slice(0, 80),
          cond: String(p.cond || "Pre-owned").slice(0, 80),
          p: Number(p.p), was: p.was == null ? null : Number(p.was),
          img: String(p.img || "").slice(0, 2000),
          sizes: Array.isArray(p.sizes) ? p.sizes : [{ s: "One size", q: 1 }],
          color: String(p.color || "").slice(0, 80),
          published: p.published === true
        }]
      });
      return json(res, 201, { product: toEngineProduct(created[0]) });
    }

    const id = String(req.query?.id || req.body?.id || "").trim();
    if (!id) return json(res, 400, { error: "Product id is required." });
    if (req.method === "PATCH") {
      const allowed = ["n", "b", "t", "c", "cond", "p", "was", "img", "sizes", "color", "published"];
      const update = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
      if (!Object.keys(update).length) return json(res, 400, { error: "No editable product fields supplied." });
      const rows = await supabase(`/rest/v1/products?id=eq.${encodeURIComponent(id)}&store_id=eq.${store.id}`, { method: "PATCH", body: update });
      if (!rows?.length) return json(res, 404, { error: "Product not found." });
      return json(res, 200, { product: toEngineProduct(rows[0]) });
    }
    const deleted = await supabase(`/rest/v1/products?id=eq.${encodeURIComponent(id)}&store_id=eq.${store.id}`, { method: "DELETE" });
    return json(res, 200, { deleted: true, products: deleted || [] });
  } catch (error) {
    const status = error.status && error.status < 500 ? error.status : 500;
    return json(res, status, { error: status === 500 ? "Vault City backend error. Check server configuration and logs." : error.message });
  }
}
