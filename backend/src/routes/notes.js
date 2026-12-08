import { verifySessionToken } from "../utils/crypto.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

async function authenticate(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;
  const secret = env.SESSION_SECRET || "dev-only-change-session-secret";
  return await verifySessionToken(token, secret);
}

export async function handleNotes(request, env) {
  const session = await authenticate(request, env);
  if (!session) {
    return json({ error: "Unauthorized" }, 401);
  }

  const url = new URL(request.url);

  if (request.method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT id, title, body, updated_at FROM notes WHERE user_id = ? ORDER BY id DESC"
    )
      .bind(session.userId)
      .all();

    return json({
      user: { id: session.userId, name: session.name, email: session.email },
      notes: results || []
    });
  }

  if (request.method === "POST") {
    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }

    const title = (payload.title || "").trim();
    const body = (payload.body || "").trim();
    if (!title || !body) {
      return json({ error: "Title and body are required" }, 400);
    }

    const res = await env.DB.prepare(
      "INSERT INTO notes (user_id, title, body, updated_at) VALUES (?, ?, ?, datetime('now'))"
    )
      .bind(session.userId, title, body)
      .run();

    return json({ ok: true, id: res.meta && res.meta.last_row_id }, 201);
  }

  if (request.method === "DELETE") {
    const noteId = Number(url.searchParams.get("id"));
    if (!noteId || Number.isNaN(noteId)) {
      return json({ error: "Valid note id is required" }, 400);
    }

    await env.DB.prepare("DELETE FROM notes WHERE id = ? AND user_id = ?")
      .bind(noteId, session.userId)
      .run();

    return json({ ok: true });
  }

  return json({ error: "Method not allowed" }, 405);
}
