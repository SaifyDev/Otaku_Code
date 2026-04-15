import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { useCart } from "@/context/CartContext";

type Step = "shipping" | "payment" | "review";

function StepIndicator({ current }: { current: Step }) {
  const steps: { key: Step; label: string }[] = [
    { key: "shipping", label: "Shipping" },
    { key: "payment", label: "Payment" },
    { key: "review", label: "Review" },
  ];
  const idx = steps.findIndex((s) => s.key === current);

  return (
    <div className="flex items-center gap-0 mb-10">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              i <= idx
                ? "bg-primary/10 text-primary border border-primary/30"
                : "text-muted-foreground"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                i < idx
                  ? "bg-primary text-primary-foreground"
                  : i === idx
                  ? "border-2 border-primary text-primary"
                  : "border border-border text-muted-foreground"
              }`}
            >
              {i < idx ? "✓" : i + 1}
            </span>
            {s.label}
          </div>
          {i < steps.length - 1 && (
            <div className={`w-8 h-px mx-1 ${i < idx ? "bg-primary/40" : "bg-border"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<Step>("shipping");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");

  const [shipping, setShipping] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    address: "", city: "", state: "", zip: "", country: "US",
  });
  const [payment, setPayment] = useState({
    cardNumber: "", expiry: "", cvc: "", nameOnCard: "",
  });

  const shippingCost = subtotal > 60 ? 0 : 5.99;
  const total = subtotal + shippingCost;

  function handleShippingNext(e: React.FormEvent) {
    e.preventDefault();
    setStep("payment");
  }

  function handlePaymentNext(e: React.FormEvent) {
    e.preventDefault();
    setStep("review");
  }

  async function handlePlaceOrder() {
    setOrderError("");
    setPlacingOrder(true);
    try {
      const payload = {
        firstName: shipping.firstName,
        lastName: shipping.lastName,
        email: shipping.email,
        phone: shipping.phone || undefined,
        address: shipping.address,
        city: shipping.city,
        state: shipping.state,
        zip: shipping.zip,
        country: shipping.country,
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          size: i.size,
          qty: i.qty,
          price: i.product.price,
          img: i.product.img,
        })),
        subtotal,
        shippingCost,
        total,
      };
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Failed to place order" }));
        throw new Error((err as { error?: string }).error ?? "Failed to place order");
      }
      const data = await res.json() as { order: { order_number: string } };
      clearCart();
      setLocation(`/order-success?order=${encodeURIComponent(data.order.order_number)}`);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  }

  if (items.length === 0) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-6 py-32 text-center">
          <p className="font-display text-5xl text-muted-foreground mb-4">Nothing to check out</p>
          <Link href="/shop">
            <button className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-bold text-sm mt-4">
              Back to Shop
            </button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-8">
          <p className="section-label mb-1">Almost there</p>
          <h1 className="font-display text-6xl text-foreground">Checkout</h1>
        </div>

        <StepIndicator current={step} />

        <div className="grid lg:grid-cols-3 gap-10 items-start">
          {/* Form area */}
          <div className="lg:col-span-2">
            {/* SHIPPING */}
            {step === "shipping" && (
              <form onSubmit={handleShippingNext} className="space-y-5">
                <h2 className="font-semibold text-lg mb-4">Shipping Information</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">First Name</label>
                    <input
                      required
                      value={shipping.firstName}
                      onChange={(e) => setShipping({ ...shipping, firstName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                      placeholder="Naruto"
                      data-testid="input-first-name"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Last Name</label>
                    <input
                      required
                      value={shipping.lastName}
                      onChange={(e) => setShipping({ ...shipping, lastName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                      placeholder="Uzumaki"
                      data-testid="input-last-name"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Email</label>
                    <input
                      required
                      type="email"
                      value={shipping.email}
                      onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                      placeholder="you@email.com"
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Phone</label>
                    <input
                      value={shipping.phone}
                      onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                      placeholder="+1 (555) 000-0000"
                      data-testid="input-phone"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Address</label>
                  <input
                    required
                    value={shipping.address}
                    onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                    placeholder="123 Hidden Leaf Village"
                    data-testid="input-address"
                  />
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">City</label>
                    <input
                      required
                      value={shipping.city}
                      onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                      placeholder="Konoha"
                      data-testid="input-city"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">State</label>
                    <input
                      required
                      value={shipping.state}
                      onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                      placeholder="CA"
                      data-testid="input-state"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">ZIP</label>
                    <input
                      required
                      value={shipping.zip}
                      onChange={(e) => setShipping({ ...shipping, zip: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                      placeholder="90210"
                      data-testid="input-zip"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  data-testid="button-shipping-next"
                  className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity mt-2"
                >
                  Continue to Payment →
                </button>
              </form>
            )}

            {/* PAYMENT */}
            {step === "payment" && (
              <form onSubmit={handlePaymentNext} className="space-y-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-lg">Payment Details</h2>
                  <button type="button" onClick={() => setStep("shipping")} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                    ← Back
                  </button>
                </div>
                <div className="flex gap-3 mb-2">
                  {["💳 Visa", "💳 Mastercard", "💳 Amex"].map((c) => (
                    <span key={c} className="text-xs bg-muted border border-border rounded-lg px-3 py-1.5 text-muted-foreground">{c}</span>
                  ))}
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Name on Card</label>
                  <input
                    required
                    value={payment.nameOnCard}
                    onChange={(e) => setPayment({ ...payment, nameOnCard: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                    placeholder="Naruto Uzumaki"
                    data-testid="input-card-name"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Card Number</label>
                  <input
                    required
                    value={payment.cardNumber}
                    onChange={(e) => setPayment({ ...payment, cardNumber: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors font-mono"
                    placeholder="4242 4242 4242 4242"
                    maxLength={19}
                    data-testid="input-card-number"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Expiry</label>
                    <input
                      required
                      value={payment.expiry}
                      onChange={(e) => setPayment({ ...payment, expiry: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors font-mono"
                      placeholder="MM / YY"
                      maxLength={7}
                      data-testid="input-expiry"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">CVC</label>
                    <input
                      required
                      value={payment.cvc}
                      onChange={(e) => setPayment({ ...payment, cvc: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:border-primary transition-colors font-mono"
                      placeholder="123"
                      maxLength={4}
                      data-testid="input-cvc"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted rounded-xl p-3">
                  <span>🔒</span>
                  <span>Your payment info is encrypted and secure. We never store card details.</span>
                </div>
                <button
                  type="submit"
                  data-testid="button-payment-next"
                  className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity"
                >
                  Review Order →
                </button>
              </form>
            )}

            {/* REVIEW */}
            {step === "review" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-lg">Review Your Order</h2>
                  <button onClick={() => setStep("payment")} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                    ← Back
                  </button>
                </div>

                {/* Items */}
                <div className="space-y-3 border border-border rounded-xl p-5">
                  {items.map(({ product, size, qty }) => (
                    <div key={`${product.id}-${size}`} className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-muted/30 overflow-hidden shrink-0">
                        <img src={product.img} alt={product.name} className="w-full h-full object-contain p-1" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">Size: {size} · Qty: {qty}</p>
                      </div>
                      <p className="text-sm font-bold neon-cyan shrink-0">${(product.price * qty).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                {/* Summary */}
                <div className="border border-border rounded-xl p-5 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className={shippingCost === 0 ? "text-primary" : ""}>{shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}</span>
                  </div>
                  <div className="border-t border-border pt-3 flex justify-between font-bold">
                    <span>Total</span>
                    <span className="neon-cyan text-lg">${total.toFixed(2)}</span>
                  </div>
                </div>

                {orderError && (
                  <div className="text-accent text-sm bg-accent/10 border border-accent/20 rounded-xl p-3 text-center">
                    ⚡ {orderError}
                  </div>
                )}
                <button
                  onClick={handlePlaceOrder}
                  disabled={placingOrder}
                  data-testid="button-place-order"
                  className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-base hover:opacity-90 transition-opacity animate-glow-pulse disabled:opacity-60"
                >
                  {placingOrder ? "Placing Order…" : `🌀 Place Order · $${total.toFixed(2)}`}
                </button>
                <p className="text-xs text-muted-foreground text-center">
                  By placing your order you agree to our Terms of Service and Privacy Policy.
                </p>
              </div>
            )}
          </div>

          {/* Order summary sidebar */}
          <div className="rounded-2xl border border-border bg-card p-6 sticky top-28" data-testid="checkout-summary">
            <h3 className="font-semibold mb-4">Your Items</h3>
            <div className="space-y-3 mb-5">
              {items.map(({ product, size, qty }) => (
                <div key={`${product.id}-${size}`} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted/30 overflow-hidden shrink-0">
                    <img src={product.img} alt={product.name} className="w-full h-full object-contain p-1" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">Size {size} · ×{qty}</p>
                  </div>
                  <p className="text-sm font-bold neon-cyan">${(product.price * qty).toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className={shippingCost === 0 ? "text-primary" : ""}>{shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between font-bold">
                <span>Total</span>
                <span className="neon-cyan">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
