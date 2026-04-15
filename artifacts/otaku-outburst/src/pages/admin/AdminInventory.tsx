import { useEffect, useState } from "react";
import { AdminLayout } from "./AdminLayout";
import { adminApi, type Product, type InventoryItem } from "@/lib/adminApi";

type StockEditItem = InventoryItem & { editing?: boolean };

export default function AdminInventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<StockEditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [restockingId, setRestockingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<Record<number, { stock: string; threshold: string; restockQty: string }>>({});

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(""), 3000); }

  async function load() {
    const [inv, prods] = await Promise.all([adminApi.getInventory(), adminApi.getProducts()]);
    setInventory(inv);
    setProducts(prods);
    const ev: typeof editValues = {};
    for (const i of inv) {
      ev[i.id] = { stock: String(i.stock_count), threshold: String(i.low_stock_threshold), restockQty: String(i.restock_qty) };
    }
    setEditValues(ev);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function saveStock(item: StockEditItem) {
    const vals = editValues[item.id];
    if (!vals) return;
    try {
      await adminApi.updateStock(item.product_id, item.size, {
        stock_count: parseInt(vals.stock),
        low_stock_threshold: parseInt(vals.threshold),
        restock_qty: parseInt(vals.restockQty),
      });
      showToast(`Stock updated for ${item.product_name} / ${item.size}`);
      load();
    } catch (err) { showToast(err instanceof Error ? err.message : "Error"); }
  }

  async function handleRestockProduct(productId: number) {
    setRestockingId(productId);
    try {
      const { message } = await adminApi.restock(productId);
      showToast(message);
      load();
    } catch (err) { showToast(err instanceof Error ? err.message : "Error"); }
    finally { setRestockingId(null); }
  }

  async function handleRestockSize(item: StockEditItem) {
    setRestockingId(item.id);
    try {
      await adminApi.restock(item.product_id, [item.size]);
      showToast(`Restocked ${item.product_name} / ${item.size}`);
      load();
    } catch (err) { showToast(err instanceof Error ? err.message : "Error"); }
    finally { setRestockingId(null); }
  }

  const displayInv = inventory.filter((i) => {
    const matchCat = filter === "all" ? true : i.product_category === filter;
    const matchSearch = !search || (i.product_name ?? "").toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const grouped = displayInv.reduce<Record<number, StockEditItem[]>>((acc, i) => {
    acc[i.product_id] = acc[i.product_id] ?? [];
    acc[i.product_id].push(i);
    return acc;
  }, {});

  const groupedProducts = Object.entries(grouped).map(([pid, items]) => ({
    product: products.find((p) => p.id === parseInt(pid)),
    items: items as StockEditItem[],
  })).filter((g) => g.product);

  const totalLow = inventory.filter((i) => i.stock_count <= i.low_stock_threshold).length;
  const totalOut = inventory.filter((i) => i.stock_count === 0).length;

  return (
    <AdminLayout>
      {toast && <div className="fixed top-4 right-4 z-50 bg-card border border-primary rounded-xl px-5 py-3 text-sm font-medium shadow-lg">✓ {toast}</div>}

      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="section-label mb-1">Stock Control</p>
          <h1 className="font-display text-5xl">Inventory</h1>
        </div>
        <div className="flex gap-3 items-center">
          {totalLow > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-accent/30 bg-accent/5">
              <span className="text-accent text-sm">⚠️</span>
              <span className="text-sm text-accent font-medium">{totalLow} low stock</span>
              {totalOut > 0 && <span className="text-sm text-accent font-bold">· {totalOut} out</span>}
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex gap-2">
          {["all","tee","hoodie"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-all ${filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground border border-border"}`}>
              {f === "all" ? "All" : f === "tee" ? "Tees" : "Hoodies"}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          className="px-4 py-2 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors flex-1 max-w-xs"
        />
      </div>

      {loading ? (
        <div className="text-center py-20 text-muted-foreground">Loading…</div>
      ) : (
        <div className="space-y-5">
          {groupedProducts.map(({ product: p, items }) => {
            if (!p) return null;
            const allLow = items.filter((i) => i.stock_count <= i.low_stock_threshold).length;
            return (
              <div key={p.id} className="bg-card border border-border rounded-2xl overflow-hidden">
                {/* Product header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-muted/30 overflow-hidden shrink-0">
                      <img src={p.img} alt={p.name} className="w-full h-full object-contain p-1" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{p.name}</p>
                        {allLow > 0 && <span className="text-xs bg-accent/10 text-accent border border-accent/20 rounded-full px-2 py-0.5">{allLow} low</span>}
                      </div>
                      <p className="text-xs text-muted-foreground font-mono capitalize">{p.category} · {p.sizes.length} sizes</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRestockProduct(p.id)}
                    disabled={restockingId === p.id}
                    className="px-4 py-2 rounded-xl border border-primary/30 text-primary text-xs font-bold hover:bg-primary/10 transition-colors disabled:opacity-50"
                  >
                    {restockingId === p.id ? "Restocking…" : "🔄 Restock All"}
                  </button>
                </div>

                {/* Size rows */}
                <div className="divide-y divide-border">
                  {items.map((item) => {
                    const vals = editValues[item.id] ?? { stock: "0", threshold: "5", restockQty: "50" };
                    const isLow = item.stock_count <= item.low_stock_threshold;
                    const isOut = item.stock_count === 0;
                    return (
                      <div key={item.id} className={`px-6 py-3 flex items-center gap-6 ${isOut ? "bg-accent/5" : isLow ? "bg-yellow-400/5" : ""}`}>
                        {/* Size badge */}
                        <div className="w-10 text-center">
                          <span className={`text-xs font-mono font-bold px-2 py-1 rounded-lg ${isOut ? "bg-accent/20 text-accent" : isLow ? "bg-yellow-400/20 text-yellow-400" : "bg-muted text-muted-foreground"}`}>
                            {item.size}
                          </span>
                        </div>

                        {/* Stock count */}
                        <div className="flex items-center gap-2 w-32">
                          <label className="text-xs text-muted-foreground w-12 shrink-0">Stock</label>
                          <input
                            type="number"
                            min="0"
                            value={vals.stock}
                            onChange={(e) => setEditValues((ev) => ({ ...ev, [item.id]: { ...ev[item.id]!, stock: e.target.value } }))}
                            className={`w-20 px-2.5 py-1.5 rounded-lg bg-muted border text-sm font-mono focus:outline-none focus:border-primary transition-colors ${isOut ? "border-accent" : isLow ? "border-yellow-400/50" : "border-border"}`}
                          />
                        </div>

                        {/* Threshold */}
                        <div className="flex items-center gap-2 w-36">
                          <label className="text-xs text-muted-foreground w-16 shrink-0">Threshold</label>
                          <input
                            type="number"
                            min="0"
                            value={vals.threshold}
                            onChange={(e) => setEditValues((ev) => ({ ...ev, [item.id]: { ...ev[item.id]!, threshold: e.target.value } }))}
                            className="w-20 px-2.5 py-1.5 rounded-lg bg-muted border border-border text-sm font-mono focus:outline-none focus:border-primary transition-colors"
                          />
                        </div>

                        {/* Restock qty */}
                        <div className="flex items-center gap-2 w-36">
                          <label className="text-xs text-muted-foreground w-16 shrink-0">Restock qty</label>
                          <input
                            type="number"
                            min="1"
                            value={vals.restockQty}
                            onChange={(e) => setEditValues((ev) => ({ ...ev, [item.id]: { ...ev[item.id]!, restockQty: e.target.value } }))}
                            className="w-20 px-2.5 py-1.5 rounded-lg bg-muted border border-border text-sm font-mono focus:outline-none focus:border-primary transition-colors"
                          />
                        </div>

                        {/* Last restocked */}
                        <div className="flex-1 text-xs text-muted-foreground font-mono">
                          {item.last_restocked_at ? (
                            <span>Last restocked {new Date(item.last_restocked_at).toLocaleDateString()}</span>
                          ) : <span className="text-muted-foreground/50">Never restocked</span>}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 shrink-0">
                          <button onClick={() => saveStock(item)} className="px-3 py-1.5 rounded-lg bg-muted border border-border text-xs hover:border-primary hover:text-primary transition-colors">
                            Save
                          </button>
                          <button
                            onClick={() => handleRestockSize(item)}
                            disabled={restockingId === item.id}
                            className="px-3 py-1.5 rounded-lg border border-primary/30 text-primary text-xs hover:bg-primary/10 transition-colors disabled:opacity-50"
                          >
                            {restockingId === item.id ? "…" : "Restock"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}
