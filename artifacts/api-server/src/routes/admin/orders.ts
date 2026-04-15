import { Router } from "express";
import { query } from "../../lib/db.js";
import { requireAuth } from "../../middlewares/requireAuth.js";

const router = Router();

const VALID_STATUSES = ["pending", "approved", "processing", "shipped", "delivered", "cancelled"];

router.get("/", requireAuth, async (req, res) => {
  const { status, search, page = "1", limit = "20" } = req.query as {
    status?: string; search?: string; page?: string; limit?: string;
  };

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const conditions: string[] = [];
  const values: unknown[] = [];
  let i = 1;

  if (status && VALID_STATUSES.includes(status)) {
    conditions.push(`o.status = $${i++}`);
    values.push(status);
  }
  if (search) {
    conditions.push(`(o.order_number ILIKE $${i} OR o.customer_email ILIKE $${i} OR o.customer_first_name ILIKE $${i} OR o.customer_last_name ILIKE $${i})`);
    values.push(`%${search}%`);
    i++;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  try {
    const countRes = await query(`SELECT COUNT(*) FROM orders o ${where}`, values);
    const total = parseInt((countRes.rows[0] as { count: string }).count, 10);

    values.push(parseInt(limit), offset);
    const result = await query(
      `SELECT o.*, u.username AS approved_by_username
       FROM orders o
       LEFT JOIN admin_users u ON u.id = o.approved_by
       ${where}
       ORDER BY o.created_at DESC
       LIMIT $${i} OFFSET $${i + 1}`,
      values
    );

    res.json({
      orders: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/stats", requireAuth, async (_req, res) => {
  try {
    const result = await query(
      `SELECT
        COUNT(*) FILTER (WHERE status = 'pending') AS pending,
        COUNT(*) FILTER (WHERE status = 'approved') AS approved,
        COUNT(*) FILTER (WHERE status = 'processing') AS processing,
        COUNT(*) FILTER (WHERE status = 'shipped') AS shipped,
        COUNT(*) FILTER (WHERE status = 'delivered') AS delivered,
        COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled,
        COUNT(*) AS total,
        COALESCE(SUM(total) FILTER (WHERE status != 'cancelled'), 0) AS revenue
       FROM orders`
    );
    res.json({ stats: result.rows[0] });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  try {
    const result = await query(
      `SELECT o.*, u.username AS approved_by_username
       FROM orders o
       LEFT JOIN admin_users u ON u.id = o.approved_by
       WHERE o.id = $1`,
      [id]
    );
    if (result.rowCount === 0) { res.status(404).json({ error: "Order not found" }); return; }
    res.json({ order: result.rows[0] });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id/status", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { status, notes } = req.body as { status?: string; notes?: string };
  if (!status || !VALID_STATUSES.includes(status)) {
    res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(", ")}` });
    return;
  }

  try {
    const extraFields = status === "approved"
      ? `, approved_at = NOW(), approved_by = ${req.adminUser!.userId}`
      : "";

    const values: unknown[] = [status];
    let i = 2;
    let notesClause = "";
    if (notes !== undefined) {
      notesClause = `, notes = $${i++}`;
      values.push(notes);
    }
    values.push(id);

    const result = await query(
      `UPDATE orders SET status = $1${extraFields}${notesClause}, updated_at = NOW()
       WHERE id = $${i} RETURNING *`,
      values
    );
    if (result.rowCount === 0) { res.status(404).json({ error: "Order not found" }); return; }
    res.json({ order: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
