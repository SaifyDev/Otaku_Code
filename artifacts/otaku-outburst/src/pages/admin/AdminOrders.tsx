import { useEffect, useState, useCallback } from "react";
import { AdminLayout } from "./AdminLayout";
import { adminApi, type Order, type OrderStats } from "@/lib/adminApi";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:    { label: "Pending",    color: "text-yellow-400",  bg: "bg-yellow-400/10",  border: "border-yellow-400/30" },
  approved:   { label: "Approved",   color: "text-primary",     bg: "bg-primary/10",     border: "border-primary/30" },
  processing: { label: "Processing", color: "text-blue-400",    bg: "bg-blue-400/10",    border: "border-blue-400/30" },
  shipped:    { label: "Shipped",    color: "text-purple-400",  bg: "bg-purple-400/10",  border: "border-purple-400/30" },
  delivered:  { label: "Delivered",  color: "text-green-400",   bg: "bg-green-400/10",   border: "border-green-400/30" },
  cancelled:  { label: "Cancelled",  color: "text-accent",      bg: "bg-accent/10",      border: "border-accent/30" },
};

const STATUS_FLOW: Record<string, string[]> = {
  pending:    ["approved", "cancelled"],
  approved:   ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped:    ["delivered"],
  delivered:  [],
  cancelled:  [],
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG["pending"];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {cfg.label}
    </span>
  );
}

function OrderDetailModal({ order, onClose, onUpdated }: {
  order: Order; onClose: () => void; onUpdated: (o: Order) => void;
}) {
  const [updating, setUpdating] = useState<string | null>(null);
  const [notes, setNotes] = useState(order.notes ?? "");
  const [toast, setToast] = useState("");

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(""), 3000); }

  async function changeStatus(newStatus: string) {
    setUpdating(newStatus);
    try {
      const updated = await adminApi.updateOrderStatus(order.id, newStatus, notes || undefined);
      onUpdated(updated);
      showToast(`Order ${newStatus}`);
    } catch (err) { showToast(err instanceof Error ? err.message : "Error"); }
    finally { setUpdating(null); }
  }

  const nextStatuses = STATUS_FLOW[order.status] ?? [];
  const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG["pending"];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl w-full max-w-2xl my-4">
        {toast && (
          <div className="absolute top-4 right-4 bg-card border border-primary rounded-xl px-4 py-2 text-sm font-medium">✓ {toast}</div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <p className="font-mono font-bold text-lg">{order.order_number}</p>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-muted-foreground font-mono">
              Placed {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl transition-colors">×</button>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer + Shipping */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Customer</p>
              <p className="font-semibold">{order.customer_first_name} {order.customer_last_name}</p>
              <p className="text-sm text-muted-foreground">{order.customer_email}</p>
              {order.customer_phone && <p className="text-sm text-muted-foreground">{order.customer_phone}</p>}
            </div>
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Ship To</p>
              {order.shipping_address ? (
                <>
                  <p className="text-sm">{order.shipping_address}</p>
                  <p className="text-sm">{order.shipping_city}, {order.shipping_state} {order.shipping_zip}</p>
                  <p className="text-sm text-muted-foreground">{order.shipping_country}</p>
                </>
              ) : <p className="text-sm text-muted-foreground">Not provided</p>}
            </div>
          </div>

          {/* Items */}
          <div>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Items</p>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border">
                  {item.img && (
                    <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden shrink-0">
                      <img src={item.img} alt={item.name} className="w-full h-full object-contain p-1" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">Size: {item.size} · Qty: {item.qty}</p>
                  </div>
                  <p className="text-sm font-bold neon-cyan shrink-0">${(item.price * item.qty).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="border border-border rounded-xl p-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${Number(order.subtotal).toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{Number(order.shipping_cost) === 0 ? <span className="text-primary">FREE</span> : `$${Number(order.shipping_cost).toFixed(2)}`}</span></div>
            <div className="border-t border-border pt-2 flex justify-between font-bold"><span>Total</span><span className="neon-cyan text-lg">${Number(order.total).toFixed(2)}</span></div>
          </div>

          {/* Approval info */}
          {order.approved_at && (
            <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm ${cfg.border} ${cfg.bg}`}>
              <span className={cfg.color}>✓</span>
              <span>
                <span className={`font-semibold ${cfg.color}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                {order.approved_by_username && <span className="text-muted-foreground"> by @{order.approved_by_username}</span>}
                <span className="text-muted-foreground"> · {new Date(order.approved_at).toLocaleString()}</span>
              </span>
            </div>
          )}

          {/* Notes */}
          {nextStatuses.length > 0 && (
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Internal Notes (optional)</p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="admin-input resize-none min-h-[70px]"
                rows={2}
                placeholder="Add a note for this status update…"
              />
            </div>
          )}

          {/* Action buttons */}
          {nextStatuses.length > 0 && (
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {nextStatuses.map((s) => {
                  const c = STATUS_CONFIG[s] ?? STATUS_CONFIG["pending"];
                  const isApprove = s === "approved";
                  return (
                    <button
                      key={s}
                      onClick={() => changeStatus(s)}
                      disabled={!!updating}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold border transition-all disabled:opacity-50 ${
                        isApprove
                          ? "bg-primary text-primary-foreground border-primary hover:opacity-90"
                          : s === "cancelled"
                          ? "border-accent text-accent hover:bg-accent/10"
                          : `${c.border} ${c.color} hover:${c.bg}`
                      }`}
                    >
                      {updating === s ? "Updating…" : isApprove ? `✓ Approve Order` : `→ Mark ${STATUS_CONFIG[s]?.label}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {order.notes && (
            <div className="bg-muted rounded-xl p-4">
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1">Notes</p>
              <p className="text-sm">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 20, page: 1 });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [result, statsResult] = await Promise.all([
        adminApi.getOrders({ status: statusFilter === "all" ? undefined : statusFilter, search: search || undefined, page }),
        adminApi.getOrderStats(),
      ]);
      setOrders(result.orders);
      setPagination(result.pagination);
      setStats(statsResult);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [statusFilter, search, page]);

  useEffect(() => { load(); }, [load]);

  function handleOrderUpdated(updated: Order) {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    setSelectedOrder(updated);
    load();
  }

  const statCards = stats ? [
    { label: "Total", value: stats.total, color: "neon-cyan" },
    { label: "Pending", value: stats.pending, color: "text-yellow-400" },
    { label: "Approved", value: stats.approved, color: "text-primary" },
    { label: "Shipped", value: stats.shipped, color: "text-purple-400" },
    { label: "Delivered", value: stats.delivered, color: "text-green-400" },
    { label: "Revenue", value: `$${Number(stats.revenue).toFixed(2)}`, color: "neon-cyan" },
  ] : [];

  return (
    <AdminLayout>
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdated={handleOrderUpdated}
        />
      )}

      <div className="mb-8">
        <p className="section-label mb-1">Order Management</p>
        <h1 className="font-display text-5xl">Orders</h1>
      </div>

      {/* Stat strip */}
      {stats && (
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-xl p-4 text-center">
              <p className={`font-display text-3xl ${s.color} mb-0.5`}>{s.value}</p>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {["all", ...Object.keys(STATUS_CONFIG)].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                statusFilter === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground border border-border"
              }`}
            >
              {s === "all" ? "All" : STATUS_CONFIG[s]?.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search order # or customer…"
          className="px-4 py-2 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors flex-1 max-w-xs"
        />
        <button onClick={() => load()} className="px-4 py-2 rounded-xl border border-border text-sm text-muted-foreground hover:text-foreground transition-colors">
          ↻ Refresh
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-20 text-muted-foreground">Loading…</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-muted-foreground">No orders yet. They'll appear here once customers check out.</p>
        </div>
      ) : (
        <>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Order</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Items</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Placed</th>
                  <th className="px-6 py-3.5"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedOrder(o)}
                  >
                    <td className="px-6 py-4">
                      <p className="font-mono font-bold text-xs text-foreground">{o.order_number}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-sm">{o.customer_first_name} {o.customer_last_name}</p>
                      <p className="text-xs text-muted-foreground">{o.customer_email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-mono">{o.items.length}</span>
                        <span className="text-xs text-muted-foreground">item{o.items.length !== 1 ? "s" : ""}</span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate max-w-[140px]">
                        {o.items.map((i) => `${i.name} (${i.size})`).join(", ")}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="neon-cyan font-bold font-mono">${Number(o.total).toFixed(2)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground font-mono">
                      {new Date(o.created_at).toLocaleDateString()}<br />
                      <span className="text-muted-foreground/60">{new Date(o.created_at).toLocaleTimeString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedOrder(o); }}
                        className="px-3 py-1.5 rounded-lg border border-border text-xs hover:border-primary hover:text-primary transition-colors"
                      >
                        {o.status === "pending" ? "⚡ Approve" : "View →"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between mt-5">
              <p className="text-sm text-muted-foreground">
                Showing {orders.length} of {pagination.total} orders
              </p>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg border border-border text-sm disabled:opacity-40 hover:border-primary transition-colors">← Prev</button>
                <span className="px-3 py-1.5 text-sm text-muted-foreground">Page {page} of {pagination.pages}</span>
                <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="px-3 py-1.5 rounded-lg border border-border text-sm disabled:opacity-40 hover:border-primary transition-colors">Next →</button>
              </div>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
