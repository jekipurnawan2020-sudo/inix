const bcrypt = require("bcryptjs");
const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("./db");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email dan password wajib diisi." });
  }

  try {
    const [users] = await pool.execute(
      "SELECT id, email, password_hash FROM users WHERE email = ?",
      [email]
    );
    const user = users[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Email atau password salah." });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.json({ token, email: user.email });
  } catch (error) {
    console.error("Login gagal:", error);
    return res.status(500).json({ message: "Terjadi kesalahan pada server." });
  }
});

app.get("/api/dashboard", authenticate, (req, res) => {
  res.json({
    email: req.user.email,
    summary: {
      totalTransactions: 0,
      successfulTransactions: 0,
      totalAmount: 0
    }
  });
});

function authenticate(req, res, next) {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ message: "Silakan login terlebih dahulu." });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: "Sesi login tidak valid." });
  }
}

async function start() {
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;

  if (!process.env.JWT_SECRET || !email || !password) {
    throw new Error("JWT_SECRET, DEMO_EMAIL, dan DEMO_PASSWORD wajib diatur.");
  }

  const [users] = await pool.execute("SELECT id FROM users WHERE email = ?", [
    email
  ]);
  if (users.length === 0) {
    const passwordHash = await bcrypt.hash(password, 10);
    await pool.execute(
      "INSERT INTO users (email, password_hash) VALUES (?, ?)",
      [email, passwordHash]
    );
  }

  app.listen(port, () => {
    console.log(`Backend berjalan pada port ${port}`);
  });
}

start().catch((error) => {
  console.error("Backend gagal dijalankan:", error);
  process.exit(1);
});
