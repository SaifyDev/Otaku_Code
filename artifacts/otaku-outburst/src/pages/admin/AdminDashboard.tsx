import { useEffect, useState } from "react";
import { AdminLayout } from "./AdminLayout";
import { adminApi, type Product, type InventoryItem } from "@/lib/adminApi";
import { useAdminAuth } from "@/context/AdminAuthContext";

export default function AdminDashboard() {
  const { user } = useAdminAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getProducts(), adminApi.getInventory()])
      .then(([p, inv]) => { setProducts(p); setInventory(inv); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.is_active).length;
  const lowStockItems = inventory.filter((i) => i.stock_count <= i.low_stock_threshold);
  const totalStock = inventory.reduce((s, i) => s + i.stock_count, 0);
  const outOfStock = inventory.filter((i) => i.stock_count === 0);

  const statCards = [
    { label: "Total Products", value: totalProducts, sub: `${activeProducts} active`, color: "neon-cyan", icon: "👕" },
    { label: "Total Stock Units", value: totalStock.toLocaleString(), sub: `${inventory.length} SKUs`, color: "neon-purple", icon: "📦" },
    { label: "Low Stock Alerts", value: lowStockItems.length, sub: "need attention", color: lowStockItems.length > 0 ? "neon-pink" : "text-green-400", icon: "⚠️" },
    { label: "Out of Stock", value: outOfStock.length, sub: "sizes", color: outOfStock.length > 0 ? "neon-pink" : "text-green-400", icon: "🚫" },
  ];

  const recentProducts = [...products].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5);

  return (
    <AdminLayout>
      <div className="mb-8">
        <p className="text-muted-foreground text-sm mb-1">Welcome back,</p>
        <h1 className="font-display text-5xl">
          {user?.username} <span className="text-muted-foreground text-3xl">— {user?.role}</span>
        </h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">Loading…</div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {statCards.map((s) => (
              <div key={s.label} className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl">{s.icon}</span>
                  <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">{s.label}</span>
                </div>
                <p className={`font-display text-4xl ${s.color} mb-0.5`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Low stock alerts */}
            {lowStockItems.length > 0 && (
              <div className="bg-card border border-accent/30 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span>⚠️</span>
                  <h2 className="font-semibold text-accent">Low Stock Alerts</h2>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {lowStockItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-xs text-muted-foreground font-mono">Size: {item.size}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold font-mono ${item.stock_count === 0 ? "text-accent" : "text-yellow-400"}`}>
                          {item.stock_count === 0 ? "OUT" : item.stock_count}
                        </p>
                        <p className="text-xs text-muted-foreground">/ {item.low_stock_threshold} threshold</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent products */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Recent Products</h2>
              <div className="space-y-3">
                {recentProducts.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                    <div className="w-10 h-10 rounded-lg bg-muted/30 overflow-hidden shrink-0">
                      <img src={p.img} alt={p.name} className="w-full h-full object-contain p-1" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-mono neon-cyan">${Number(p.price).toFixed(2)}</p>
                      <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${p.is_active ? "text-green-400" : "text-muted-foreground"}`}>
                        {p.is_active ? "Active" : "Hidden"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
