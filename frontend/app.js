const token = localStorage.getItem("token");

if (window.location.pathname.endsWith("dashboard.html")) {
  if (!token) {
    window.location.replace("/");
  } else {
    loadDashboard();
  }
} else {
  if (token) {
    window.location.replace("/dashboard.html");
  }

  document.getElementById("login-form").addEventListener("submit", login);
}

async function login(event) {
  event.preventDefault();
  const message = document.getElementById("message");
  const form = new FormData(event.currentTarget);

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password")
      })
    });
    const result = await response.json();

    if (!response.ok) {
      message.textContent = result.message || "Login gagal.";
      return;
    }

    localStorage.setItem("token", result.token);
    window.location.assign("/dashboard.html");
  } catch {
    message.textContent = "Tidak dapat terhubung ke server.";
  }
}

async function loadDashboard() {
  const message = document.getElementById("message");

  try {
    const response = await fetch("/api/dashboard", {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (response.status === 401) {
      localStorage.removeItem("token");
      window.location.replace("/");
      return;
    }

    if (!response.ok) {
      throw new Error("Gagal memuat dashboard.");
    }

    const data = await response.json();
    document.getElementById("welcome").textContent = `Login sebagai ${data.email}`;
    document.getElementById("transactions").textContent =
      data.summary.totalTransactions;
    document.getElementById("successful").textContent =
      data.summary.successfulTransactions;
    document.getElementById("total").textContent =
      new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
      }).format(data.summary.totalAmount);
  } catch (error) {
    message.textContent = error.message || "Tidak dapat memuat dashboard.";
  }
}

const logoutButton = document.getElementById("logout");
if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.assign("/");
  });
}
