export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end(JSON.stringify({ error: "Method not allowed." }));
  }
  const rawUrl = process.env.SUPABASE_URL;
  const url = rawUrl?.endsWith("/") ? rawUrl.slice(0, -1) : rawUrl;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) return res.status(503).end(JSON.stringify({ error: "Authentication is not configured." }));
  return res.status(200).end(JSON.stringify({ supabaseUrl: url, anonKey }));
}
