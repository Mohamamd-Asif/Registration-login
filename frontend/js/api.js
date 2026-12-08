const Api = {
  getToken() {
    return localStorage.getItem(CONFIG.tokenKey) || "";
  },

  setToken(token) {
    localStorage.setItem(CONFIG.tokenKey, token);
  },

  clearToken() {
    localStorage.removeItem(CONFIG.tokenKey);
  },

  async request(path, options = {}) {
    const token = this.getToken();
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const res = await fetch(`${CONFIG.apiBaseUrl}${path}`, {
      ...options,
      headers
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  },

  register(name, email, password) {
    return this.request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });
  },

  login(email, password) {
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },

  listNotes() {
    return this.request("/api/notes", { method: "GET" });
  },

  createNote(title, body) {
    return this.request("/api/notes", {
      method: "POST",
      body: JSON.stringify({ title, body })
    });
  },

  deleteNote(id) {
    return this.request(`/api/notes?id=${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  }
};
