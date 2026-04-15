import { Router } from "express";
import bcrypt from "bcryptjs";
import { query } from "../../lib/db.js";
import { signToken } from "../../lib/auth.js";
import { requireAuth } from "../../middlewares/requireAuth.js";

const router = Router();

router.post("/login", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) {
    res.status(400).json({ error: "Username and password required" });
    return;
  }

  try {
    const result = await query(
      "SELECT id, username, email, password_hash, role, is_active FROM admin_users WHERE username = $1 OR email = $1",
      [username]
    );

    const user = result.rows[0] as {
      id: number; username: string; email: string;
      password_hash: string; role: string; is_active: boolean;
    } | undefined;

    if (!user || !user.is_active) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    await query("UPDATE admin_users SET last_login = NOW() WHERE id = $1", [user.id]);

    const token = signToken({ userId: user.id, username: user.username, role: user.role as "admin" | "manager" });

    res.json({
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const result = await query(
      "SELECT id, username, email, role, is_active, created_at, last_login FROM admin_users WHERE id = $1",
      [req.adminUser!.userId]
    );
    const user = result.rows[0];
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({ user });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
