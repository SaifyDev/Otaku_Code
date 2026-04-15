import { useEffect, useState } from "react";
import { AdminLayout } from "./AdminLayout";
import { adminApi, type AdminUser } from "@/lib/adminApi";
import { useAdminAuth } from "@/context/AdminAuthContext";

type ModalMode = "create" | "edit" | null;

function UserModal({ mode, user, onClose, onSaved }: {
  mode: ModalMode; user?: AdminUser; onClose: () => void; onSaved: () => void;
}) {
  const [form, setForm] = useState({
    username: user?.username ?? "",
    email: user?.email ?? "",
    password: "",
    role: user?.role ?? "manager",
    is_active: user?.is_active ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (mode === "create") {
        await adminApi.createUser({ username: form.username, email: form.email, password: form.password, role: form.role });
      } else if (mode === "edit" && user) {
        const payload: Parameters<typeof adminApi.updateUser>[1] = {
          username: form.username, email: form.email, role: form.role, is_active: form.is_active,
        };
        if (form.password) payload.password = form.password;
        await adminApi.updateUser(user.id, payload);
      }
      onSaved();
      onClose();
    } catch (err) { setError(err instanceof Error ? err.message : "Error"); }
    finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-2xl p-7 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-lg">{mode === "create" ? "Add New User" : "Edit User"}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors text-xl">×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Username</label>
              <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="admin-input" placeholder="username" />
            </div>
            <div>
              <label className="admin-label">Role</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="admin-input">
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div>
            <label className="admin-label">Email</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="admin-input" placeholder="user@email.com" />
          </div>
          <div>
            <label className="admin-label">{mode === "edit" ? "New Password (leave blank to keep)" : "Password"}</label>
            <input type="password" required={mode === "create"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="admin-input" placeholder="••••••••" />
          </div>
          {mode === "edit" && (
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="rounded" />
              Active
            </label>
          )}

          {error && <p className="text-accent text-sm bg-accent/10 rounded-lg p-2.5">⚡ {error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-50">
              {loading ? "Saving…" : mode === "create" ? "Create User" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminUsers() {
  const { user: currentUser } = useAdminAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalMode>(null);
  const [editTarget, setEditTarget] = useState<AdminUser | undefined>();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function load() {
    try { setUsers(await adminApi.getUsers()); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: number) {
    if (!confirm("Delete this user?")) return;
    setDeletingId(id);
    try {
      await adminApi.deleteUser(id);
      showToast("User deleted");
      load();
    } catch (err) { showToast(err instanceof Error ? err.message : "Error"); }
    finally { setDeletingId(null); }
  }

  return (
    <AdminLayout>
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-card border border-primary rounded-xl px-5 py-3 text-sm font-medium shadow-lg">
          ✓ {toast}
        </div>
      )}
      {modal && (
        <UserModal
          mode={modal}
          user={modal === "edit" ? editTarget : undefined}
          onClose={() => { setModal(null); setEditTarget(undefined); }}
          onSaved={() => { load(); showToast(modal === "create" ? "User created" : "User updated"); }}
        />
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="section-label mb-1">Access Control</p>
          <h1 className="font-display text-5xl">Users</h1>
        </div>
        {currentUser?.role === "admin" && (
          <button onClick={() => setModal("create")} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity">
            + Add User
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-20 text-muted-foreground">Loading…</div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">User</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Role</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Created</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Last Login</th>
                <th className="px-6 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                        {u.username[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">{u.username}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-mono border ${u.role === "admin" ? "bg-primary/10 text-primary border-primary/20" : "bg-muted text-muted-foreground border-border"}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-mono ${u.is_active ? "text-green-400" : "text-accent"}`}>
                      {u.is_active ? "● Active" : "○ Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground text-xs font-mono">
                    {new Date(u.created_at).toLocaleDateString()}<br/>
                    <span className="text-muted-foreground/60">{new Date(u.created_at).toLocaleTimeString()}</span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground text-xs font-mono">
                    {u.last_login ? (
                      <>{new Date(u.last_login).toLocaleDateString()}<br/><span className="text-muted-foreground/60">{new Date(u.last_login).toLocaleTimeString()}</span></>
                    ) : <span className="text-muted-foreground/50">Never</span>}
                  </td>
                  <td className="px-6 py-4">
                    {currentUser?.role === "admin" && (
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => { setEditTarget(u); setModal("edit"); }} className="px-3 py-1.5 rounded-lg border border-border text-xs hover:border-primary hover:text-primary transition-colors">
                          Edit
                        </button>
                        {u.id !== currentUser.id && (
                          <button onClick={() => handleDelete(u.id)} disabled={deletingId === u.id} className="px-3 py-1.5 rounded-lg border border-border text-xs hover:border-accent hover:text-accent transition-colors disabled:opacity-50">
                            {deletingId === u.id ? "…" : "Delete"}
                          </button>
                        )}
                      </div>
                    )}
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
