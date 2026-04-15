import { Link, useLocation } from "wouter";
import { useAdminAuth } from "@/context/AdminAuthContext";

type NavItem = { href: string; label: string; icon: string; adminOnly?: boolean };

const NAV: NavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/admin/orders", label: "Orders", icon: "🛍️" },
  { href: "/admin/products", label: "Products", icon: "👕" },
  { href: "/admin/inventory", label: "Inventory", icon: "📦" },
  { href: "/admin/users", label: "Users", icon: "👥", adminOnly: true },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAdminAuth();
  const [location, setLocation] = useLocation();

  function handleLogout() {
    logout();
    setLocation("/admin/login");
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 border-r border-border bg-card flex flex-col">
        {/* Brand */}
        <div className="p-6 border-b border-border">
          <p className="font-display text-2xl neon-cyan">OTAKU OUTBURST</p>
          <p className="text-xs text-muted-foreground font-mono mt-0.5">Admin Panel</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV.filter((n) => !n.adminOnly || user?.role === "admin").map((n) => (
            <Link key={n.href} href={n.href}>
              <div
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  location === n.href
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <span>{n.icon}</span>
                {n.label}
              </div>
            </Link>
          ))}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{user?.username}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            ← Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen overflow-auto">
        {/* Top bar */}
        <header className="h-14 border-b border-border flex items-center justify-between px-8 shrink-0 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <nav className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
            <span>Admin</span>
            <span>/</span>
            <span className="text-foreground capitalize">{location.replace("/admin/", "")}</span>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/">
              <span className="text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer">← View Store</span>
            </Link>
            <span className={`text-xs px-2.5 py-1 rounded-full font-mono ${user?.role === "admin" ? "bg-primary/10 text-primary border border-primary/20" : "bg-muted text-muted-foreground border border-border"}`}>
              {user?.role}
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
