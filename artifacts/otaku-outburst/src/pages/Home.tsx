import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { products } from "@/lib/products";
import { useCart } from "@/context/CartContext";

const base = import.meta.env.BASE_URL;

const FLOATING_SYMBOLS = ["💥", "✨", "💢", "⚡", "🌀", "❓"];

function AmbientSymbols() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {Array.from({ length: 10 }).map((_, i) => {
        const symbol = FLOATING_SYMBOLS[i % FLOATING_SYMBOLS.length];
        return (
          <div
            key={i}
            className="absolute bottom-0 animate-float-up select-none"
            style={{
              left: `${8 + i * 9}%`,
              animationDuration: `${12 + i * 2.5}s`,
              animationDelay: `${-i * 3}s`,
              fontSize: `${0.9 + (i % 3) * 0.4}rem`,
              opacity: 0,
            }}
          >
            {symbol}
          </div>
        );
      })}
    </div>
  );
}

const featuredProducts = products.slice(0, 3);

export default function Home() {
  const [email, setEmail] = useState("");
  const { addItem } = useCart();

  return (
    <Layout>
      <AmbientSymbols />

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid md:grid-cols-2 gap-16 items-center relative z-10">
        {/* Left: Copy */}
        <div>
          <div className="speech-bubble mb-6 text-lg" data-testid="text-hero-bubble">
            NEW DROP UNLOCKED! 🔥
          </div>

          <h1 className="font-display text-7xl md:text-8xl leading-none mb-4">
            <span className="text-foreground">WEAR YOUR</span><br />
            <span className="neon-cyan glow-cyan">POWER LEVEL</span>
          </h1>

          <p className="text-muted-foreground text-base leading-relaxed mb-8 max-w-sm">
            Premium anime streetwear for those who don't just watch the show —
            they <em>become</em> the arc. Limited drops, max drip.
          </p>

          <div className="flex items-center gap-4">
            <Link href="/shop">
              <button
                data-testid="button-summon-drop"
                className="px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity animate-glow-pulse"
              >
                🌀 Summon the Drop
              </button>
            </Link>
            <Link href="/shop">
              <button
                data-testid="button-view-all"
                className="px-8 py-3.5 rounded-full border border-border text-foreground font-bold text-sm hover:border-primary transition-colors"
              >
                View All →
              </button>
            </Link>
          </div>

          {/* Mini stats */}
          <div className="mt-10 flex gap-8">
            <div>
              <p className="font-display text-3xl neon-cyan">12K+</p>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Guild Members</p>
            </div>
            <div>
              <p className="font-display text-3xl neon-pink">50+</p>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Designs</p>
            </div>
            <div>
              <p className="font-display text-3xl neon-purple">4.9★</p>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Avg Rating</p>
            </div>
          </div>
        </div>

        {/* Right: Product visual */}
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/10 via-secondary/5 to-transparent blur-3xl"></div>

          {/* Limited badge */}
          <div className="absolute top-4 right-4 z-20 bg-yellow-400 text-black badge rotate-3 shadow-lg">
            ⚡ Limited Edition
          </div>

          <div
            className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden border border-border"
            style={{ background: "radial-gradient(circle at 60% 40%, rgba(0,255,204,0.12) 0%, rgba(176,0,255,0.08) 50%, transparent 75%)" }}
          >
            <img
              src={`${base}images/hero-shirt.png`}
              alt="Kamehame-Wave Tee"
              className="w-full h-full object-contain p-8 hover:scale-105 transition-transform duration-500"
              data-testid="img-hero-shirt"
            />
          </div>

          {/* Chibi mascot */}
          <div className="absolute -bottom-4 -left-4 animate-bounce-gentle">
            <svg viewBox="0 0 120 140" width="90" height="105" aria-hidden>
              <circle cx="60" cy="55" r="44" fill="#FF007F" />
              <path d="M30 20 L44 50 L60 8 L76 50 L90 20" fill="none" stroke="#000" strokeWidth="5" strokeLinejoin="round" />
              <circle cx="44" cy="62" r="6" fill="#000" />
              <circle cx="76" cy="62" r="6" fill="#000" />
              <path d="M50 80 Q60 92 70 80" fill="none" stroke="#000" strokeWidth="4" strokeLinecap="round" />
              <rect x="26" y="99" width="68" height="30" rx="8" fill="#B000FF" stroke="#000" strokeWidth="4" />
            </svg>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-6xl mx-auto px-6 py-20 relative z-10">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="section-label mb-2">The Roster</p>
            <h2 className="font-display text-6xl text-foreground">Choose Your Fighter</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors hidden md:block">
            View All →
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {featuredProducts.map((p) => (
            <div key={p.id} className="product-card p-6 flex flex-col" data-testid={`card-product-${p.id}`}>
              {/* Badge */}
              <div className="flex justify-between items-start mb-4">
                {p.badge ? (
                  <span className={`badge ${p.badgeColor}`}>{p.badge}</span>
                ) : (
                  <span className="badge bg-muted text-muted-foreground">{p.category}</span>
                )}
                <span className="font-mono text-xs text-muted-foreground">PWR</span>
              </div>

              {/* Image */}
              <Link href={`/product/${p.slug}`}>
                <div className="w-full aspect-square rounded-xl bg-muted/30 mb-5 flex items-center justify-center overflow-hidden cursor-pointer">
                  <img
                    src={p.img}
                    alt={p.name}
                    className="w-full h-full object-contain p-4 hover:scale-110 transition-transform duration-300"
                    data-testid={`img-product-${p.id}`}
                  />
                </div>
              </Link>

              {/* Info */}
              <Link href={`/product/${p.slug}`}>
                <h3 className="font-bold text-foreground text-lg mb-1 hover:text-primary transition-colors cursor-pointer">{p.name}</h3>
              </Link>
              <p className="neon-cyan font-bold text-xl mb-4">${p.price.toFixed(2)}</p>

              {/* Power Level */}
              <div className="mb-5">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs text-muted-foreground font-mono">Power Level</span>
                  <span className="text-xs font-bold font-mono text-foreground">{p.powerLevel.toLocaleString()}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${p.powerGradient}`}
                    style={{ width: `${(p.powerLevel / 9999) * 100}%` }}
                  />
                </div>
              </div>

              {/* CTAs */}
              <div className="mt-auto flex gap-2">
                <Link href={`/product/${p.slug}`} className="flex-1">
                  <button className="w-full py-3 rounded-xl border border-border hover:border-primary text-sm font-semibold transition-all hover:text-primary">
                    View
                  </button>
                </Link>
                <button
                  data-testid={`button-quick-add-${p.id}`}
                  onClick={() => addItem(p, p.sizes[2], 1)}
                  className="flex-1 py-3 rounded-xl bg-muted hover:bg-primary hover:text-primary-foreground border border-border hover:border-primary font-semibold text-sm transition-all duration-200"
                >
                  ⚡ Quick Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quiz Banner */}
      <section
        className="relative overflow-hidden z-10 py-20"
        style={{ background: "linear-gradient(135deg, #B000FF15 0%, #FF007F20 50%, #00FFCC10 100%)" }}
      >
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "repeating-linear-gradient(transparent, transparent 18px, rgba(255,255,255,0.4) 18px, rgba(255,255,255,0.4) 20px)",
        }} />
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div className="flex items-center gap-6">
            <span className="text-6xl">🧙</span>
            <div>
              <p className="section-label mb-1">Personality Quiz</p>
              <h2 className="font-display text-5xl text-foreground leading-tight">
                Which anime energy<br />matches <span className="neon-pink">YOU?</span> ✨
              </h2>
            </div>
          </div>
          <button
            data-testid="button-take-quiz"
            className="shrink-0 px-8 py-4 rounded-full bg-accent text-white font-bold text-base hover:opacity-90 transition-opacity shadow-lg"
          >
            🔮 Take the Quiz →
          </button>
        </div>
      </section>

      {/* Fan Feed */}
      <section className="max-w-6xl mx-auto px-6 py-20 relative z-10">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="section-label mb-2">Community</p>
            <h2 className="font-display text-6xl text-foreground">#OtakuOutburst</h2>
          </div>
          <button
            data-testid="button-view-instagram"
            className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors"
          >
            View on Instagram →
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-muted cursor-pointer border border-border hover:border-primary transition-colors"
              data-testid={`img-fan-${i}`}
            >
              <img
                src={`${base}images/fan-${i}.png`}
                alt={`Fan photo ${i}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-2xl">❤️</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter (standalone section before footer) */}
      <section className="border-t border-border bg-card relative z-10">
        <div className="max-w-6xl mx-auto px-6 py-14 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="section-label mb-1">Join the Guild</p>
            <h3 className="font-display text-4xl text-foreground">Get drops before everyone else</h3>
          </div>
          <div className="flex gap-2 w-full md:w-auto md:min-w-[360px]">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
              data-testid="input-newsletter-email"
            />
            <button
              data-testid="button-newsletter-submit"
              className="px-5 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity"
            >
              Subscribe →
            </button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
