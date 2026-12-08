const userInfo = document.getElementById("user-info");
const loginLink = document.getElementById("login-link");
const regLink = document.getElementById("reg-link");
const logoutBtn = document.getElementById("logout-btn");
const authPrompt = document.getElementById("auth-prompt");
const notesWorkspace = document.getElementById("notes-workspace");

const noteForm = document.getElementById("note-form");
const titleInput = document.getElementById("note-title");
const bodyInput = document.getElementById("note-body");
const noteStatus = document.getElementById("note-status");
const notesList = document.getElementById("notes-list");

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setLoggedOutUi() {
  userInfo.textContent = "Not logged in";
  loginLink.classList.remove("hidden");
  regLink.classList.remove("hidden");
  logoutBtn.classList.add("hidden");
  authPrompt.classList.remove("hidden");
  notesWorkspace.classList.add("hidden");
}

function setLoggedInUi(user) {
  userInfo.textContent = `${user.name} (${user.email})`;
  loginLink.classList.add("hidden");
  regLink.classList.add("hidden");
  logoutBtn.classList.remove("hidden");
  authPrompt.classList.add("hidden");
  notesWorkspace.classList.remove("hidden");
}

function renderNotes(notes) {
  if (!notes.length) {
    notesList.innerHTML = `<div class="card"><p class="muted">No notes yet.</p></div>`;
    return;
  }

  notesList.innerHTML = notes
    .map(
      (n) => `
    <article class="card">
      <div class="note-head">
        <div>
          <h3 class="note-title">${escapeHtml(n.title)}</h3>
          <p class="muted">${escapeHtml(n.updated_at || "")}</p>
        </div>
        <button class="danger" type="button" data-delete-id="${n.id}">Delete</button>
      </div>
      <p class="note-body">${escapeHtml(n.body)}</p>
    </article>
  `
    )
    .join("");
}

async function loadWorkspace() {
  if (!Api.getToken()) {
    setLoggedOutUi();
    return;
  }

  notesList.innerHTML = `<p class="muted">Loading...</p>`;
  try {
    const data = await Api.listNotes();
    setLoggedInUi(data.user);
    renderNotes(data.notes || []);
  } catch (err) {
    Api.clearToken();
    setLoggedOutUi();
  }
}

logoutBtn.addEventListener("click", () => {
  Api.clearToken();
  setLoggedOutUi();
});

noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  noteStatus.textContent = "Saving...";
  try {
    await Api.createNote(titleInput.value, bodyInput.value);
    titleInput.value = "";
    bodyInput.value = "";
    noteStatus.textContent = "Saved.";
    await loadWorkspace();
  } catch (err) {
    noteStatus.textContent = "";
    alert(err.message);
  }
});

notesList.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-delete-id]");
  if (!btn) return;
  const id = btn.getAttribute("data-delete-id");
  try {
    await Api.deleteNote(id);
    await loadWorkspace();
  } catch (err) {
    alert(err.message);
  }
});

loadWorkspace();
