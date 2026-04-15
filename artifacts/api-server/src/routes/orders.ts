import { Router } from "express";
import { query } from "../lib/db.js";

const router = Router();

function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `OO-${ts}-${rand}`;
}

router.post("/", async (req, res) => {
  const {
    firstName, lastName, email, phone,
    address, city, state, zip, country = "US",
    items, subtotal, shippingCost, total,
  } = req.body as {
    firstName: string; lastName: string; email: string; phone?: string;
    address?: string; city?: string; state?: string; zip?: string; country?: string;
    items: Array<{ productId: number; name: string; size: string; qty: number; price: number }>;
    subtotal: number; shippingCost: number; total: number;
  };

  if (!firstName || !lastName || !email || !items?.length) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const orderNumber = generateOrderNumber();

  try {
    const result = await query(
      `INSERT INTO orders (
        order_number, customer_first_name, customer_last_name, customer_email, customer_phone,
        shipping_address, shipping_city, shipping_state, shipping_zip, shipping_country,
        items, subtotal, shipping_cost, total, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'pending') RETURNING id, order_number, created_at`,
      [
        orderNumber, firstName, lastName, email, phone ?? null,
        address ?? null, city ?? null, state ?? null, zip ?? null, country,
        JSON.stringify(items), subtotal, shippingCost, total,
      ]
    );

    res.status(201).json({ order: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create order" });
  }
});

export default router;
