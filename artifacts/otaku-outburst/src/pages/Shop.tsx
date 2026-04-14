import { useState } from "react";
import { Link, useSearch } from "wouter";
import { Layout } from "@/components/Layout";
import { products } from "@/lib/products";

const FLOATING_SYMBOLS = ["💥", "✨", "⚡", "🌀"];

export default function Shop() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const catParam = params.get("cat") ?? "all";

  const [activeFilter, setActiveFilter] = useState<string>(catParam);
  const [sort, setSort] = useState("featured");

  const filtered = products.filter((p) =>
    activeFilter === "all" ? true : p.category === activeFilter
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "power") return b.powerLevel - a.powerLevel;
    return a.id - b.id;
  });

  return (
    <Layout>
      {/* Floating ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
        {FLOATING_SYMBOLS.map((s, i) => (
          <div
            key={i}
            className="absolute bottom-0 animate-float-up select-none"
            style={{ left: `${15 + i * 22}%`, animationDuration: `${14 + i * 3}s`, animationDelay: `${-i * 4}s`, fontSize: "1rem", opacity: 0 }}
          >
            {s}
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        {/* Header */}
        <div className="mb-10">
          <p className="section-label mb-1">The Collection</p>
          <h1 className="font-display text-7xl text-foreground mb-4">All Drops</h1>
          <p className="text-muted-foreground text-sm max-w-md">
            Every tee and hoodie is a limited run. Once they're gone, they're gone. No reruns. No filler.
          </p>
        </div>

        {/* Filters & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
          <div className="flex gap-2">
            {[
              { key: "all", label: "All" },
              { key: "tee", label: "Tees" },
              { key: "hoodie", label: "Hoodies" },
            ].map(({ key, label }) => (
              <button
                key={key}
                data-testid={`filter-${key}`}
                onClick={() => setActiveFilter(key)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeFilter === key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground border border-border"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono">Sort:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
              data-testid="select-sort"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="power">Power Level</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sorted.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`}>
              <div className="product-card p-5 flex flex-col cursor-pointer group" data-testid={`card-product-${p.id}`}>
                {/* Badge */}
                <div className="flex justify-between items-start mb-3">
                  {p.badge ? (
                    <span className={`badge ${p.badgeColor}`}>{p.badge}</span>
                  ) : (
                    <span className={`badge bg-muted text-muted-foreground`}>{p.category === "hoodie" ? "Hoodie" : "Tee"}</span>
                  )}
                  <span className="font-mono text-xs text-muted-foreground">PWR {p.powerLevel.toLocaleString()}</span>
                </div>

                {/* Image */}
                <div className="w-full aspect-square rounded-xl bg-muted/30 mb-4 flex items-center justify-center overflow-hidden">
                  <img
                    src={p.img}
                    alt={p.name}
                    className="w-full h-full object-contain p-3 group-hover:scale-108 transition-transform duration-300"
                    data-testid={`img-product-${p.id}`}
                  />
                </div>

                {/* Info */}
                <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{p.name}</h3>

                {/* Power bar */}
                <div className="mb-3">
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${p.powerGradient}`}
                      style={{ width: `${(p.powerLevel / 9999) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-auto">
                  <p className="neon-cyan font-bold text-lg">${p.price.toFixed(2)}</p>
                  <span className="text-xs text-muted-foreground border border-border rounded-full px-3 py-1 group-hover:border-primary group-hover:text-primary transition-colors">
                    View →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
