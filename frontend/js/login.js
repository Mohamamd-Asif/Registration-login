const form = document.getElementById("login-form");
const msg = document.getElementById("msg");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.textContent = "";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const res = await Api.login(email, password);
    Api.setToken(res.token);
    window.location.href = "index.html";
  } catch (err) {
    msg.textContent = err.message;
  }
});
