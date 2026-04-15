import { useState } from "react";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useLocation } from "wouter";

export default function AdminLogin() {
  const { login } = useAdminAuth();
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      setLocation("/admin/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <p className="font-display text-4xl neon-cyan glow-cyan mb-1">OTAKU OUTBURST</p>
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">Admin Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-8">
          <h1 className="font-semibold text-xl mb-6 text-center">Sign In</h1>

          <div className="space-y-4 mb-6">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Username or Email</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                placeholder="admin"
                autoComplete="username"
                data-testid="input-admin-username"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                placeholder="••••••••"
                autoComplete="current-password"
                data-testid="input-admin-password"
              />
            </div>
          </div>

          {error && (
            <p className="text-accent text-sm mb-4 text-center bg-accent/10 rounded-lg p-2.5" data-testid="text-login-error">
              ⚡ {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            data-testid="button-admin-login"
          >
            {loading ? "Signing in…" : "Sign In →"}
          </button>

          <p className="text-xs text-muted-foreground text-center mt-4">
            Default: admin / admin123
          </p>
        </form>
      </div>
    </div>
  );
}
