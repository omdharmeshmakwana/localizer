import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Zap, Crown } from "lucide-react";

const plans = [
  {
    name: "Starter",
    icon: Sparkles,
    price: "$29",
    period: "per month",
    description: "Perfect for creators getting started with localization",
    credits: "50 credits",
    features: [
      "50 localization credits/month",
      "ray-flash-2 model (fast)",
      "720p output resolution",
      "5 languages supported",
      "Email support",
      "7-day history",
    ],
    cta: "Start Free Trial",
    popular: false,
  },
  {
    name: "Professional",
    icon: Zap,
    price: "$99",
    period: "per month",
    description: "For professionals and growing teams",
    credits: "200 credits",
    features: [
      "200 localization credits/month",
      "ray-2 model (premium quality)",
      "1080p output resolution",
      "All 40+ languages",
      "Priority support",
      "Unlimited history",
      "API access",
      "Team collaboration",
    ],
    cta: "Get Started",
    popular: true,
  },
  {
    name: "Enterprise",
    icon: Crown,
    price: "Custom",
    period: "contact us",
    description: "For large organizations with custom needs",
    credits: "Unlimited",
    features: [
      "Unlimited credits",
      "All premium models",
      "4K output resolution",
      "Custom language support",
      "Dedicated account manager",
      "SLA guarantee",
      "Custom integrations",
      "On-premise option",
      "White-label available",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

const creditPacks = [
  { credits: 10, price: 9, perCredit: 0.90 },
  { credits: 50, price: 39, perCredit: 0.78 },
  { credits: 100, price: 69, perCredit: 0.69 },
  { credits: 500, price: 299, perCredit: 0.60 },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Simple, Transparent
              <span className="glow-text"> Pricing</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that fits your needs. All plans include our core localization features.
            </p>
          </div>

          {/* Plans */}
          <div className="grid md:grid-cols-3 gap-6 mb-20">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-6 transition-all ${
                  plan.popular
                    ? "glass border-2 border-primary shadow-glow"
                    : "glass border-primary/20"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    Most Popular
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    plan.popular ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                  }`}>
                    <plan.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-semibold">{plan.name}</h3>
                </div>

                <div className="mb-4">
                  <span className="font-display text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground ml-2">/{plan.period}</span>
                </div>

                <p className="text-sm text-muted-foreground mb-6">{plan.description}</p>

                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm mb-6">
                  <Sparkles className="w-4 h-4" />
                  {plan.credits}
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={plan.popular ? "hero" : "glass"}
                  className="w-full"
                >
                  {plan.cta}
                </Button>
              </div>
            ))}
          </div>

          {/* Credit Packs */}
          <div className="glass rounded-2xl p-8 border-primary/20">
            <div className="text-center mb-8">
              <h2 className="font-display text-2xl font-bold mb-2">Need More Credits?</h2>
              <p className="text-muted-foreground">Purchase additional credits anytime</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {creditPacks.map((pack) => (
                <div
                  key={pack.credits}
                  className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors cursor-pointer group"
                >
                  <div className="text-2xl font-bold mb-1">{pack.credits}</div>
                  <div className="text-sm text-muted-foreground mb-3">credits</div>
                  <div className="font-semibold text-lg">${pack.price}</div>
                  <div className="text-xs text-primary">${pack.perCredit.toFixed(2)}/credit</div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Link */}
          <div className="text-center mt-12">
            <p className="text-muted-foreground">
              Have questions?{" "}
              <a href="#faq" className="text-primary hover:underline">
                Check our FAQ
              </a>{" "}
              or{" "}
              <a href="#contact" className="text-primary hover:underline">
                contact support
              </a>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
