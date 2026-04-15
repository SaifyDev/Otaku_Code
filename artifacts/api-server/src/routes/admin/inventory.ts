import { Router } from "express";
import { query } from "../../lib/db.js";
import { requireAuth } from "../../middlewares/requireAuth.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    const result = await query(
      `SELECT i.*, p.name AS product_name, p.slug AS product_slug, p.category AS product_category, p.img AS product_img
       FROM inventory i
       JOIN products p ON p.id = i.product_id
       ORDER BY p.name, i.size`
    );
    res.json({ inventory: result.rows });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:productId/:size", requireAuth, async (req, res) => {
  const productId = parseInt(req.params["productId"] ?? "");
  const size = req.params["size"];
  if (isNaN(productId) || !size) { res.status(400).json({ error: "Invalid params" }); return; }

  const { stock_count, low_stock_threshold, restock_qty } = req.body as {
    stock_count?: number; low_stock_threshold?: number; restock_qty?: number;
  };

  const fields: string[] = [];
  const values: unknown[] = [];
  let i = 1;

  if (typeof stock_count === "number") { fields.push(`stock_count = $${i++}`); values.push(stock_count); }
  if (typeof low_stock_threshold === "number") { fields.push(`low_stock_threshold = $${i++}`); values.push(low_stock_threshold); }
  if (typeof restock_qty === "number") { fields.push(`restock_qty = $${i++}`); values.push(restock_qty); }

  if (fields.length === 0) { res.status(400).json({ error: "Nothing to update" }); return; }
  fields.push(`updated_at = NOW()`);
  values.push(productId, size);

  try {
    const result = await query(
      `UPDATE inventory SET ${fields.join(", ")} WHERE product_id = $${i} AND size = $${i + 1} RETURNING *`,
      values
    );
    if (result.rowCount === 0) { res.status(404).json({ error: "Inventory entry not found" }); return; }
    res.json({ inventory: result.rows[0] });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/restock/:productId", requireAuth, async (req, res) => {
  const productId = parseInt(req.params["productId"] ?? "");
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid productId" }); return; }

  const { sizes, qty } = req.body as { sizes?: string[]; qty?: number };

  try {
    if (sizes && sizes.length > 0) {
      for (const size of sizes) {
        const inv = await query(
          "SELECT restock_qty FROM inventory WHERE product_id = $1 AND size = $2",
          [productId, size]
        );
        const row = inv.rows[0] as { restock_qty: number } | undefined;
        const addQty = qty ?? row?.restock_qty ?? 50;
        await query(
          `UPDATE inventory SET stock_count = stock_count + $1, last_restocked_at = NOW(), updated_at = NOW()
           WHERE product_id = $2 AND size = $3`,
          [addQty, productId, size]
        );
      }
    } else {
      await query(
        `UPDATE inventory SET stock_count = stock_count + COALESCE($1, restock_qty), last_restocked_at = NOW(), updated_at = NOW()
         WHERE product_id = $2`,
        [qty ?? null, productId]
      );
    }

    const updated = await query(
      "SELECT * FROM inventory WHERE product_id = $1 ORDER BY size",
      [productId]
    );
    res.json({ inventory: updated.rows, message: "Restocked successfully" });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
