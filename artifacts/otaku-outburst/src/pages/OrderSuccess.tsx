import { Link, useSearch } from "wouter";
import { Layout } from "@/components/Layout";

export default function OrderSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const orderNumber = params.get("order") ?? `OO-${Math.floor(10000 + Math.random() * 90000)}`;

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <div className="text-8xl mb-6 animate-bounce-gentle">🎉</div>

        <h1 className="font-display text-6xl text-foreground mb-3">
          Order <span className="neon-cyan glow-cyan">Confirmed!</span>
        </h1>
        <p className="text-muted-foreground mb-2">
          Your power level just increased. Order{" "}
          <span className="font-mono text-foreground font-bold">{orderNumber}</span> is on its way.
        </p>
        <p className="text-sm text-muted-foreground mb-10">
          You'll receive a confirmation email shortly. Ships in 3–5 business days.
        </p>

        {/* Timeline */}
        <div className="text-left bg-card border border-border rounded-2xl p-6 mb-8">
          <p className="section-label mb-4">What Happens Next</p>
          <div className="space-y-4">
            {[
              { icon: "📧", title: "Confirmation email", desc: "You'll hear from us within a few minutes." },
              { icon: "✅", title: "Order review", desc: "Our team reviews and approves your order." },
              { icon: "📦", title: "Packing your order", desc: "We prep your drop with care." },
              { icon: "🚚", title: "Ships in 3–5 days", desc: "Tracking info will be emailed to you." },
              { icon: "✨", title: "Unbox and equip", desc: "Power level: maximum." },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <span className="text-2xl shrink-0">{icon}</span>
                <div>
                  <p className="font-semibold text-sm">{title}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/shop">
            <button
              data-testid="button-continue-shopping"
              className="px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity"
            >
              Continue Shopping →
            </button>
          </Link>
          <Link href="/">
            <button className="px-8 py-3.5 rounded-full border border-border text-foreground font-bold text-sm hover:border-primary transition-colors">
              Back to Home
            </button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
