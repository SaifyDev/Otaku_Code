import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { getProductBySlug, products } from "@/lib/products";
import { useCart } from "@/context/CartContext";

export default function ProductDetail() {
  const params = useParams<{ slug: string }>();
  const product = getProductBySlug(params.slug ?? "");
  const { addItem } = useCart();
  const [, setLocation] = useLocation();

  const [selectedSize, setSelectedSize] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  if (!product) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-6 py-32 text-center">
          <p className="font-display text-5xl text-muted-foreground mb-4">404</p>
          <p className="text-muted-foreground mb-8">This drop doesn't exist — or it sold out. 💀</p>
          <Link href="/shop">
            <button className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-bold text-sm">
              Back to Shop
            </button>
          </Link>
        </div>
      </Layout>
    );
  }

  const related = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);

  function handleAddToCart() {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    addItem(product, selectedSize, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function handleBuyNow() {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    addItem(product, selectedSize, qty);
    setLocation("/checkout");
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-8 font-mono">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-foreground transition-colors">Shop</Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-14 items-start">
          {/* Image */}
          <div className="relative">
            {product.badge && (
              <div className={`absolute top-4 left-4 z-10 badge ${product.badgeColor}`}>
                {product.badge}
              </div>
            )}
            <div
              className="w-full aspect-square rounded-2xl border border-border overflow-hidden flex items-center justify-center"
              style={{ background: "radial-gradient(circle at 50% 40%, rgba(0,255,204,0.08) 0%, rgba(176,0,255,0.05) 60%, transparent 100%)" }}
            >
              <img
                src={product.img}
                alt={product.name}
                className="w-full h-full object-contain p-8"
                data-testid="img-product-detail"
              />
            </div>
          </div>

          {/* Info */}
          <div className="py-2">
            <p className="section-label mb-2">{product.category === "hoodie" ? "Hoodie" : "Tee"}</p>
            <h1 className="font-display text-5xl text-foreground mb-2 leading-tight">{product.name}</h1>

            {/* Power level */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden max-w-[160px]">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${product.powerGradient}`}
                  style={{ width: `${(product.powerLevel / 9999) * 100}%` }}
                />
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                PWR {product.powerLevel.toLocaleString()}
              </span>
            </div>

            <p className="text-3xl font-bold neon-cyan mb-6">${product.price.toFixed(2)}</p>

            <p className="text-muted-foreground text-sm leading-relaxed mb-8">{product.description}</p>

            {/* Size selector */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold">Size</p>
                <button className="text-xs text-primary underline underline-offset-2">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    data-testid={`button-size-${size}`}
                    onClick={() => { setSelectedSize(size); setSizeError(false); }}
                    className={`w-12 h-12 rounded-xl border text-sm font-bold transition-all ${
                      selectedSize === size
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && (
                <p className="text-accent text-xs mt-2 font-mono" data-testid="text-size-error">
                  ⚡ Please select a size
                </p>
              )}
            </div>

            {/* Qty */}
            <div className="flex items-center gap-4 mb-6">
              <p className="text-sm font-semibold">Qty</p>
              <div className="flex items-center gap-2 border border-border rounded-xl overflow-hidden">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors text-lg"
                  data-testid="button-qty-dec"
                >
                  −
                </button>
                <span className="w-8 text-center font-mono text-sm" data-testid="text-qty">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors text-lg"
                  data-testid="button-qty-inc"
                >
                  +
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
                className={`flex-1 py-3.5 rounded-xl border font-bold text-sm transition-all ${
                  added
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary text-foreground hover:text-primary"
                }`}
              >
                {added ? "✓ Added to Cart" : "Add to Cart"}
              </button>
              <button
                onClick={handleBuyNow}
                data-testid="button-buy-now"
                className="flex-1 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity animate-glow-pulse"
              >
                Buy Now →
              </button>
            </div>

            {/* Details */}
            <div className="border border-border rounded-xl p-5">
              <p className="text-sm font-semibold mb-3">Details</p>
              <ul className="space-y-2">
                {product.details.map((d) => (
                  <li key={d} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-0.5">·</span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>

            {/* Shipping note */}
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <span>🚚</span>
              <span>Free shipping on orders over $60 · Ships in 3–5 days</span>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-20">
            <p className="section-label mb-2">More from the Roster</p>
            <h2 className="font-display text-5xl mb-8">You Might Also Like</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <Link key={p.id} href={`/product/${p.slug}`}>
                  <div className="product-card p-5 flex flex-col cursor-pointer group" data-testid={`card-related-${p.id}`}>
                    <div className="w-full aspect-square rounded-xl bg-muted/30 mb-4 flex items-center justify-center overflow-hidden">
                      <img src={p.img} alt={p.name} className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors mb-1">{p.name}</h3>
                    <p className="neon-cyan font-bold">${p.price.toFixed(2)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
