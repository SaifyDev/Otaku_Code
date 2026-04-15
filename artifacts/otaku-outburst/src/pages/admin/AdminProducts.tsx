import { useEffect, useState } from "react";
import { AdminLayout } from "./AdminLayout";
import { adminApi, type Product } from "@/lib/adminApi";

type ModalMode = "create" | "edit" | null;

const SIZES = ["XS", "S", "M", "L", "XL", "2XL"];
const GRADIENTS = ["from-yellow-400 to-primary","from-accent to-secondary","from-secondary to-accent","from-pink-400 to-accent","from-primary to-secondary","from-yellow-400 to-primary"];

function ProductModal({ mode, product, onClose, onSaved }: {
  mode: ModalMode; product?: Product; onClose: () => void; onSaved: () => void;
}) {
  const [form, setForm] = useState({
    slug: product?.slug ?? "",
    name: product?.name ?? "",
    price: String(product?.price ?? ""),
    badge: product?.badge ?? "",
    badge_color: product?.badge_color ?? "",
    power_level: String(product?.power_level ?? "0"),
    power_gradient: product?.power_gradient ?? GRADIENTS[0],
    img: product?.img ?? "",
    category: product?.category ?? "tee",
    sizes: product?.sizes ?? [...SIZES],
    description: product?.description ?? "",
    is_active: product?.is_active ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function toggleSize(s: string) {
    setForm((f) => ({ ...f, sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s] }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        power_level: parseInt(form.power_level),
        badge: form.badge || undefined,
        badge_color: form.badge_color || undefined,
      };
      if (mode === "create") { await adminApi.createProduct(payload); }
      else if (product) { await adminApi.updateProduct(product.id, payload); }
      onSaved(); onClose();
    } catch (err) { setError(err instanceof Error ? err.message : "Error"); }
    finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl p-7 w-full max-w-2xl my-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-lg">{mode === "create" ? "Add Product" : "Edit Product"}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl">×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="admin-input" placeholder="Product name" />
            </div>
            <div>
              <label className="admin-label">Slug</label>
              <input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="admin-input" placeholder="product-slug" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="admin-label">Price ($)</label>
              <input required type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="admin-input" placeholder="34.99" />
            </div>
            <div>
              <label className="admin-label">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="admin-input">
                <option value="tee">Tee</option>
                <option value="hoodie">Hoodie</option>
              </select>
            </div>
            <div>
              <label className="admin-label">Power Level</label>
              <input type="number" value={form.power_level} onChange={(e) => setForm({ ...form, power_level: e.target.value })} className="admin-input" placeholder="9800" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Badge (optional)</label>
              <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="admin-input" placeholder="Best Seller" />
            </div>
            <div>
              <label className="admin-label">Badge Color (Tailwind)</label>
              <input value={form.badge_color} onChange={(e) => setForm({ ...form, badge_color: e.target.value })} className="admin-input" placeholder="bg-yellow-400 text-black" />
            </div>
          </div>

          <div>
            <label className="admin-label">Image Path</label>
            <input value={form.img} onChange={(e) => setForm({ ...form, img: e.target.value })} className="admin-input" placeholder="/images/product.png" />
          </div>

          <div>
            <label className="admin-label">Power Gradient</label>
            <select value={form.power_gradient} onChange={(e) => setForm({ ...form, power_gradient: e.target.value })} className="admin-input">
              {GRADIENTS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <div>
            <label className="admin-label mb-2 block">Sizes</label>
            <div className="flex gap-2 flex-wrap">
              {SIZES.map((s) => (
                <button type="button" key={s} onClick={() => toggleSize(s)}
                  className={`w-12 h-10 rounded-lg border text-sm font-bold transition-all ${form.sizes.includes(s) ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="admin-label">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="admin-input min-h-[80px] resize-none" rows={3} placeholder="Product description…" />
          </div>

          {mode === "edit" && (
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Active (visible in store)
            </label>
          )}

          {error && <p className="text-accent text-sm bg-accent/10 rounded-lg p-2.5">⚡ {error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 disabled:opacity-50">
              {loading ? "Saving…" : mode === "create" ? "Create Product" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalMode>(null);
  const [editTarget, setEditTarget] = useState<Product | undefined>();
  const [toast, setToast] = useState("");
  const [filter, setFilter] = useState("all");

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(""), 3000); }

  async function load() {
    try { setProducts(await adminApi.getProducts()); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: number) {
    if (!confirm("Delete this product? This will also remove all inventory records.")) return;
    try { await adminApi.deleteProduct(id); showToast("Product deleted"); load(); }
    catch (err) { showToast(err instanceof Error ? err.message : "Error"); }
  }

  async function toggleActive(p: Product) {
    try { await adminApi.updateProduct(p.id, { is_active: !p.is_active }); load(); }
    catch (err) { showToast(err instanceof Error ? err.message : "Error"); }
  }

  const filtered = products.filter((p) => filter === "all" ? true : p.category === filter);

  return (
    <AdminLayout>
      {toast && <div className="fixed top-4 right-4 z-50 bg-card border border-primary rounded-xl px-5 py-3 text-sm font-medium shadow-lg">✓ {toast}</div>}
      {modal && (
        <ProductModal
          mode={modal}
          product={modal === "edit" ? editTarget : undefined}
          onClose={() => { setModal(null); setEditTarget(undefined); }}
          onSaved={() => { load(); showToast(modal === "create" ? "Product created" : "Product updated"); }}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="section-label mb-1">Catalog</p>
          <h1 className="font-display text-5xl">Products</h1>
        </div>
        <button onClick={() => setModal("create")} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity">
          + Add Product
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {["all","tee","hoodie"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-all ${filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground border border-border"}`}>
            {f === "all" ? "All" : f === "tee" ? "Tees" : "Hoodies"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-muted-foreground">Loading…</div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Product</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Category</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Price</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Power</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Updated</th>
                <th className="px-6 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted/30 shrink-0 overflow-hidden">
                        <img src={p.img} alt={p.name} className="w-full h-full object-contain p-1" />
                      </div>
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs bg-muted border border-border rounded-full px-2.5 py-1 capitalize">{p.category}</span>
                  </td>
                  <td className="px-6 py-4 neon-cyan font-mono font-bold">${Number(p.price).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className={`h-full rounded-full bg-gradient-to-r ${p.power_gradient}`} style={{ width: `${(p.power_level / 9999) * 100}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground font-mono">{p.power_level.toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => toggleActive(p)} className={`text-xs font-mono px-2.5 py-1 rounded-full border transition-colors ${p.is_active ? "text-green-400 border-green-400/30 bg-green-400/5 hover:bg-accent/10 hover:text-accent hover:border-accent/30" : "text-muted-foreground border-border hover:text-green-400 hover:border-green-400/30"}`}>
                      {p.is_active ? "● Active" : "○ Hidden"}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-xs text-muted-foreground font-mono">
                    {new Date(p.updated_at).toLocaleDateString()}<br/>
                    <span className="text-muted-foreground/60">{new Date(p.updated_at).toLocaleTimeString()}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setEditTarget(p); setModal("edit"); }} className="px-3 py-1.5 rounded-lg border border-border text-xs hover:border-primary hover:text-primary transition-colors">Edit</button>
                      <button onClick={() => handleDelete(p.id)} className="px-3 py-1.5 rounded-lg border border-border text-xs hover:border-accent hover:text-accent transition-colors">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
