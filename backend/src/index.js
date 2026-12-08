import { handleAuth } from "./routes/auth.js";
import { handleNotes } from "./routes/notes.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function withCors(response) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(corsHeaders)) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    headers
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    let res;

    try {
      if (url.pathname.startsWith("/api/auth/")) {
        res = await handleAuth(request, env, url.pathname);
      } else if (url.pathname === "/api/notes") {
        res = await handleNotes(request, env);
      } else {
        res = new Response(JSON.stringify({ status: "Multi-User Notes API running" }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }
    } catch (err) {
      res = new Response(JSON.stringify({ error: err.message || "Server error" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    return withCors(res);
  }
};
