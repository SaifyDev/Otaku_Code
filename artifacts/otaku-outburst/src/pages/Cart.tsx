import { Link, useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { useCart } from "@/context/CartContext";

export default function Cart() {
  const { items, removeItem, updateQty, subtotal } = useCart();
  const [, setLocation] = useLocation();

  const shipping = subtotal > 60 ? 0 : 5.99;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-6 py-32 flex flex-col items-center text-center">
          <span className="text-7xl mb-6">🛒</span>
          <h1 className="font-display text-5xl text-foreground mb-3">Your Cart is Empty</h1>
          <p className="text-muted-foreground text-sm mb-8">
            No items yet. The roster awaits.
          </p>
          <Link href="/shop">
            <button className="px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity">
              Browse the Collection →
            </button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <p className="section-label mb-1">Your Picks</p>
          <h1 className="font-display text-7xl text-foreground">
            Cart <span className="text-muted-foreground text-5xl">({items.length})</span>
          </h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-10 items-start">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, size, qty }) => (
              <div
                key={`${product.id}-${size}`}
                className="flex gap-5 p-5 rounded-2xl border border-border bg-card"
                data-testid={`cart-item-${product.id}`}
              >
                {/* Image */}
                <div className="w-24 h-24 shrink-0 rounded-xl bg-muted/30 overflow-hidden flex items-center justify-center">
                  <img src={product.img} alt={product.name} className="w-full h-full object-contain p-2" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <Link href={`/product/${product.slug}`}>
                        <p className="font-semibold text-foreground hover:text-primary transition-colors text-sm cursor-pointer">
                          {product.name}
                        </p>
                      </Link>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">Size: {size}</p>
                    </div>
                    <p className="neon-cyan font-bold text-lg shrink-0">${(product.price * qty).toFixed(2)}</p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    {/* Qty controls */}
                    <div className="flex items-center gap-1 border border-border rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateQty(product.id, size, qty - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors text-sm"
                        data-testid={`button-dec-${product.id}`}
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-sm font-mono" data-testid={`text-qty-${product.id}`}>{qty}</span>
                      <button
                        onClick={() => updateQty(product.id, size, qty + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors text-sm"
                        data-testid={`button-inc-${product.id}`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(product.id, size)}
                      className="text-xs text-muted-foreground hover:text-accent transition-colors font-mono"
                      data-testid={`button-remove-${product.id}`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mt-2">
              ← Continue Shopping
            </Link>
          </div>

          {/* Order summary */}
          <div className="rounded-2xl border border-border bg-card p-6 sticky top-28" data-testid="order-summary">
            <h2 className="font-display text-3xl mb-5">Order Summary</h2>

            <div className="space-y-3 mb-5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className={`font-mono ${shipping === 0 ? "text-primary" : ""}`}>
                  {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              {subtotal < 60 && (
                <p className="text-xs text-muted-foreground bg-muted rounded-lg p-2.5">
                  Add <span className="text-primary font-semibold">${(60 - subtotal).toFixed(2)}</span> more for free shipping
                </p>
              )}
            </div>

            <div className="border-t border-border pt-4 mb-6 flex justify-between font-bold">
              <span>Total</span>
              <span className="neon-cyan text-xl">${total.toFixed(2)}</span>
            </div>

            <button
              onClick={() => setLocation("/checkout")}
              data-testid="button-checkout"
              className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity animate-glow-pulse"
            >
              Proceed to Checkout →
            </button>

            {/* Trust signals */}
            <div className="mt-5 space-y-2">
              {["🔒 Secure checkout", "↩️ 30-day returns", "🚚 Ships in 3–5 days"].map((s) => (
                <p key={s} className="text-xs text-muted-foreground flex items-center gap-2">{s}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
