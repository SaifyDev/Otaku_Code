import { Router } from "express";
import bcrypt from "bcryptjs";
import { query } from "../../lib/db.js";
import { requireAdmin, requireAuth } from "../../middlewares/requireAuth.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    const result = await query(
      "SELECT id, username, email, role, is_active, created_at, updated_at, last_login FROM admin_users ORDER BY created_at DESC"
    );
    res.json({ users: result.rows });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  const { username, email, password, role = "manager" } = req.body as {
    username?: string; email?: string; password?: string; role?: string;
  };

  if (!username || !email || !password) {
    res.status(400).json({ error: "username, email and password required" });
    return;
  }
  if (!["admin", "manager"].includes(role)) {
    res.status(400).json({ error: "role must be admin or manager" });
    return;
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO admin_users (username, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email, role, is_active, created_at, updated_at`,
      [username, email, hash, role]
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (err: unknown) {
    const pgErr = err as { code?: string };
    if (pgErr.code === "23505") {
      res.status(409).json({ error: "Username or email already exists" });
    } else {
      res.status(500).json({ error: "Server error" });
    }
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { username, email, role, is_active, password } = req.body as {
    username?: string; email?: string; role?: string;
    is_active?: boolean; password?: string;
  };

  try {
    const fields: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    if (username) { fields.push(`username = $${i++}`); values.push(username); }
    if (email) { fields.push(`email = $${i++}`); values.push(email); }
    if (role && ["admin", "manager"].includes(role)) { fields.push(`role = $${i++}`); values.push(role); }
    if (typeof is_active === "boolean") { fields.push(`is_active = $${i++}`); values.push(is_active); }
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      fields.push(`password_hash = $${i++}`); values.push(hash);
    }

    if (fields.length === 0) { res.status(400).json({ error: "No fields to update" }); return; }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await query(
      `UPDATE admin_users SET ${fields.join(", ")} WHERE id = $${i} RETURNING id, username, email, role, is_active, created_at, updated_at, last_login`,
      values
    );

    if (result.rowCount === 0) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ user: result.rows[0] });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  if (id === req.adminUser!.userId) {
    res.status(400).json({ error: "Cannot delete yourself" });
    return;
  }

  try {
    const result = await query("DELETE FROM admin_users WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
