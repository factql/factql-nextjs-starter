// POST /api/ask {q} -> FactQL POST /query, with the key from a server-only env var.
// The browser only ever talks to this route, so FACTQL_API_KEY never reaches it.

const FACTQL_API = "https://api.factql.ai";

export async function POST(request: Request) {
  const key = process.env.FACTQL_API_KEY;
  if (!key) {
    return Response.json(
      { error: "FACTQL_API_KEY isn't set. Add it to .env.local and restart npm run dev." },
      { status: 503 },
    );
  }

  const { q } = await request.json().catch(() => ({}));
  if (typeof q !== "string" || !q.trim() || q.length > 4096) {
    return Response.json({ error: "Ask a question of 1 to 4,096 characters." }, { status: 400 });
  }

  let res: Response;
  try {
    res = await fetch(`${FACTQL_API}/query`, {
      method: "POST",
      headers: { "X-API-Key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ q: q.trim(), workspace_id: process.env.FACTQL_WORKSPACE_ID || undefined }),
    });
  } catch {
    return Response.json({ error: "Couldn't reach FactQL. Check your connection." }, { status: 502 });
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    // FactQL errors are {detail: "..."} or {detail: {error, message}}.
    const d = body?.detail;
    const message = typeof d === "string" ? d : d?.message || d?.error;
    return Response.json({ error: message || `FactQL answered ${res.status}.` }, { status: res.status });
  }
  // 200 covers answers and declines alike: result is "success" or says why not.
  return Response.json(body);
}
