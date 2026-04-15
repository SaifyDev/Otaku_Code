import { Router } from "express";
import { query } from "../../lib/db.js";
import { requireAuth } from "../../middlewares/requireAuth.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    const result = await query(
      `SELECT p.*, 
        COALESCE(json_agg(json_build_object('size', i.size, 'stock', i.stock_count, 'low_threshold', i.low_stock_threshold, 'restock_qty', i.restock_qty, 'last_restocked_at', i.last_restocked_at) ORDER BY i.size) FILTER (WHERE i.id IS NOT NULL), '[]') AS inventory
       FROM products p
       LEFT JOIN inventory i ON i.product_id = p.id
       GROUP BY p.id
       ORDER BY p.created_at DESC`
    );
    res.json({ products: result.rows });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  const { slug, name, price, badge, badge_color, power_level, power_gradient, img, category, sizes, description, details } = req.body as {
    slug?: string; name?: string; price?: number; badge?: string; badge_color?: string;
    power_level?: number; power_gradient?: string; img?: string; category?: string;
    sizes?: string[]; description?: string; details?: string[];
  };

  if (!slug || !name || !price || !category) {
    res.status(400).json({ error: "slug, name, price, and category are required" });
    return;
  }

  try {
    const result = await query(
      `INSERT INTO products (slug, name, price, badge, badge_color, power_level, power_gradient, img, category, sizes, description, details)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [slug, name, price, badge ?? null, badge_color ?? null, power_level ?? 0, power_gradient ?? "from-primary to-secondary", img ?? "", category, sizes ?? [], description ?? "", details ?? []]
    );
    const product = result.rows[0] as { id: number; sizes: string[] };
    for (const size of (sizes ?? [])) {
      await query(
        `INSERT INTO inventory (product_id, size, stock_count) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,
        [product.id, size, 0]
      );
    }
    res.status(201).json({ product: result.rows[0] });
  } catch (err: unknown) {
    const pgErr = err as { code?: string };
    if (pgErr.code === "23505") {
      res.status(409).json({ error: "Slug already exists" });
    } else {
      res.status(500).json({ error: "Server error" });
    }
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const allowed = ["slug","name","price","badge","badge_color","power_level","power_gradient","img","category","sizes","description","details","is_active"];
  const body = req.body as Record<string, unknown>;

  const fields: string[] = [];
  const values: unknown[] = [];
  let i = 1;

  for (const key of allowed) {
    if (key in body) {
      fields.push(`${key} = $${i++}`);
      values.push(body[key]);
    }
  }

  if (fields.length === 0) { res.status(400).json({ error: "No fields to update" }); return; }
  fields.push(`updated_at = NOW()`);
  values.push(id);

  try {
    const result = await query(
      `UPDATE products SET ${fields.join(", ")} WHERE id = $${i} RETURNING *`,
      values
    );
    if (result.rowCount === 0) { res.status(404).json({ error: "Product not found" }); return; }
    res.json({ product: result.rows[0] });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  try {
    const result = await query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) { res.status(404).json({ error: "Product not found" }); return; }
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
