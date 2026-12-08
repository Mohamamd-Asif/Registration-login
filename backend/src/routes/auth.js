import { generateSaltHex, hashPassword, constantTimeEqual, createSessionToken } from "../utils/crypto.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

export async function handleAuth(request, env, pathname) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  if (pathname === "/api/auth/register") {
    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!name || !email || password.length < 6) {
      return json({ error: "Name, valid email, and password (min 6 chars) are required" }, 400);
    }

    const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?")
      .bind(email)
      .first();
    if (existing) {
      return json({ error: "Email already registered" }, 409);
    }

    const salt = generateSaltHex(16);
    const passwordHash = await hashPassword(password, salt);

    await env.DB.prepare(
      "INSERT INTO users (name, email, password_hash, password_salt) VALUES (?, ?, ?, ?)"
    )
      .bind(name, email, passwordHash, salt)
      .run();

    return json({ ok: true, message: "Account created successfully" }, 201);
  }

  if (pathname === "/api/auth/login") {
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return json({ error: "Email and password are required" }, 400);
    }

    const user = await env.DB.prepare(
      "SELECT id, name, email, password_hash, password_salt FROM users WHERE email = ?"
    )
      .bind(email)
      .first();

    if (!user) {
      return json({ error: "Invalid email or password" }, 401);
    }

    const computedHash = await hashPassword(password, user.password_salt);
    if (!constantTimeEqual(computedHash, user.password_hash)) {
      return json({ error: "Invalid email or password" }, 401);
    }

    const secret = env.SESSION_SECRET || "dev-only-change-session-secret";
    const token = await createSessionToken(
      {
        userId: user.id,
        name: user.name,
        email: user.email,
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000
      },
      secret
    );

    return json({
      ok: true,
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  }

  return json({ error: "Not found" }, 404);
}
