import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env["DATABASE_URL"],
  ssl: process.env["NODE_ENV"] === "production" ? { rejectUnauthorized: false } : false,
});

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<pg.QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function initDb(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'manager',
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      last_login TIMESTAMPTZ
    );

    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(100) UNIQUE NOT NULL,
      name VARCHAR(255) NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      badge VARCHAR(100),
      badge_color VARCHAR(100),
      power_level INTEGER DEFAULT 0,
      power_gradient VARCHAR(255),
      img VARCHAR(500),
      category VARCHAR(50) NOT NULL DEFAULT 'tee',
      sizes TEXT[] NOT NULL DEFAULT '{}',
      description TEXT,
      details TEXT[] DEFAULT '{}',
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS inventory (
      id SERIAL PRIMARY KEY,
      product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
      size VARCHAR(10) NOT NULL,
      stock_count INTEGER NOT NULL DEFAULT 0,
      low_stock_threshold INTEGER DEFAULT 5,
      restock_qty INTEGER DEFAULT 50,
      last_restocked_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(product_id, size)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      order_number VARCHAR(20) UNIQUE NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      customer_first_name VARCHAR(100) NOT NULL,
      customer_last_name VARCHAR(100) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(50),
      shipping_address TEXT,
      shipping_city VARCHAR(100),
      shipping_state VARCHAR(100),
      shipping_zip VARCHAR(20),
      shipping_country VARCHAR(10) DEFAULT 'US',
      subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
      shipping_cost DECIMAL(10,2) NOT NULL DEFAULT 0,
      total DECIMAL(10,2) NOT NULL DEFAULT 0,
      items JSONB NOT NULL DEFAULT '[]',
      notes TEXT,
      approved_at TIMESTAMPTZ,
      approved_by INTEGER REFERENCES admin_users(id),
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  const existing = await pool.query("SELECT id FROM admin_users WHERE role = 'admin' LIMIT 1");
  if (existing.rowCount === 0) {
    const bcrypt = await import("bcryptjs");
    const hash = await bcrypt.hash("admin123", 10);
    await pool.query(
      `INSERT INTO admin_users (username, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      ["admin", "admin@otakuoutburst.com", hash, "admin"]
    );
  }

  const productCount = await pool.query("SELECT COUNT(*) FROM products");
  if (parseInt((productCount.rows[0] as { count: string }).count, 10) === 0) {
    const defaultProducts = [
      { slug: "kamehame-wave-tee", name: "Kamehame-Wave Tee", price: 34.99, badge: "Best Seller", badge_color: "bg-yellow-400 text-black", power_level: 9800, power_gradient: "from-yellow-400 to-primary", img: "/images/hero-shirt.png", category: "tee", sizes: ["XS","S","M","L","XL","2XL"], description: "Unleash your inner saiyan.", details: ["100% ringspun cotton, 200gsm", "UV-reactive ink on back print"] },
      { slug: "chibi-chaos-crew", name: "Chibi Chaos Crew", price: 32.99, badge: "Fan Fave", badge_color: "bg-accent text-white", power_level: 7800, power_gradient: "from-accent to-secondary", img: "/images/chibi-crew.png", category: "tee", sizes: ["XS","S","M","L","XL","2XL"], description: "Cute but dangerously strong.", details: ["100% combed cotton, 180gsm"] },
      { slug: "villain-arc-hoodie", name: "Villain Arc Hoodie", price: 49.99, badge: "New Drop", badge_color: "bg-secondary text-white", power_level: 9999, power_gradient: "from-secondary to-accent", img: "/images/villain-hoodie.png", category: "hoodie", sizes: ["XS","S","M","L","XL","2XL"], description: "Every hero has a breaking point.", details: ["80% cotton / 20% polyester, 320gsm"] },
      { slug: "sakura-strike-tee", name: "Sakura Strike Tee", price: 29.99, badge: null, badge_color: null, power_level: 6500, power_gradient: "from-pink-400 to-accent", img: "/images/sakura-strike.png", category: "tee", sizes: ["XS","S","M","L","XL","2XL"], description: "Where beauty meets devastation.", details: ["100% ringspun cotton, 190gsm"] },
      { slug: "dragon-dreams-tee", name: "Dragon Dreams Tee", price: 32.99, badge: null, badge_color: null, power_level: 8900, power_gradient: "from-yellow-400 to-primary", img: "/images/dragon-dreams.png", category: "tee", sizes: ["XS","S","M","L","XL","2XL"], description: "Seven wishes, one tee.", details: ["100% combed cotton, 200gsm"] },
      { slug: "neon-ninja-hoodie", name: "Neon Ninja Hoodie", price: 54.99, badge: null, badge_color: null, power_level: 9200, power_gradient: "from-primary to-secondary", img: "/images/neon-ninja.png", category: "hoodie", sizes: ["XS","S","M","L","XL","2XL"], description: "Silent but neon.", details: ["85% cotton / 15% polyester, 340gsm"] },
    ];
    for (const p of defaultProducts) {
      const res = await pool.query(
        `INSERT INTO products (slug, name, price, badge, badge_color, power_level, power_gradient, img, category, sizes, description, details)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
        [p.slug, p.name, p.price, p.badge, p.badge_color, p.power_level, p.power_gradient, p.img, p.category, p.sizes, p.description, p.details]
      );
      const productId = (res.rows[0] as { id: number }).id;
      for (const size of p.sizes) {
        await pool.query(
          `INSERT INTO inventory (product_id, size, stock_count, low_stock_threshold, restock_qty)
           VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING`,
          [productId, size, Math.floor(Math.random() * 30) + 5, 5, 50]
        );
      }
    }
  }
}
