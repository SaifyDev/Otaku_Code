import { Link, useLocation } from "wouter";
import { useCart } from "@/context/CartContext";

export function Layout({ children }: { children: React.ReactNode }) {
  const { totalItems } = useCart();
  const [location] = useLocation();

  const navLinks = [
    { href: "/shop", label: "Shop" },
    { href: "/shop?cat=tee", label: "Tees" },
    { href: "/shop?cat=hoodie", label: "Hoodies" },
    { href: "/#quiz", label: "Style Quiz" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden flex flex-col">
      {/* Ticker */}
      <div className="ticker-strip overflow-hidden whitespace-nowrap py-2 relative z-50 shrink-0">
        <div className="inline-flex animate-scroll-ticker">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="font-mono text-xs font-bold tracking-widest mx-10">
              🔥 HOT NEW DROP &nbsp;·&nbsp; ⚡ POWER LEVEL OVER 9000 &nbsp;·&nbsp; 💖 FREE SHIPPING OVER $60 &nbsp;·&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md border-b border-border shrink-0">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <span className="font-display text-3xl neon-cyan glow-cyan cursor-pointer tracking-wide">
              OTAKU OUTBURST
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map(({ href, label }) => (
              <Link
                key={label}
                href={href}
                className={`text-sm font-semibold transition-colors ${
                  location === href
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/cart" data-testid="link-cart">
              <button className="relative p-2 rounded-xl border border-border hover:border-primary transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 01-8 0" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </Link>
            <Link href="/shop">
              <button
                data-testid="button-shop-now"
                className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity hidden md:block"
              >
                Shop Now
              </button>
            </Link>
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border bg-card shrink-0">
        <div className="max-w-6xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-10">
          <div>
            <p className="font-display text-2xl neon-cyan mb-2">OTAKU OUTBURST</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Premium anime streetwear. Limited drops.<br />No filler arcs, just the good stuff.
            </p>
          </div>
          <div>
            <p className="section-label mb-3">Shop</p>
            <div className="flex flex-col gap-2">
              {["New Drops", "Best Sellers", "Tees", "Hoodies", "FAQ", "Shipping"].map((l) => (
                <Link key={l} href="/shop" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l}</Link>
              ))}
            </div>
          </div>
          <div>
            <p className="section-label mb-2">Join the Guild</p>
            <p className="text-sm text-muted-foreground mb-3">Get drop alerts before everyone else.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 px-4 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                data-testid="input-footer-email"
              />
              <button className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity">
                →
              </button>
            </div>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">© 2025 Otaku Outburst. Powered by anime and caffeine.</p>
            <div className="flex gap-5">
              <Link href="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
