import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Code, Globe, Mail, Zap } from "lucide-react";
import { motion } from "motion/react";
import { AdPlaceholder } from "../components/AdPlaceholder";

const PLANS = [
  {
    name: "Basic",
    price: "$0",
    period: "free",
    description: "Perfect for personal projects and testing.",
    limit: "100 req/day",
    features: [
      "100 requests/day",
      "Public movie data",
      "Single domain",
      "JSON responses",
    ],
    badge: null,
    cta: "Get Started",
  },
  {
    name: "Standard",
    price: "$3",
    period: "/mo",
    description: "For small apps and developers.",
    limit: "1,000 req/day",
    features: [
      "1,000 requests/day",
      "Full movie & episode data",
      "3 allowed domains",
      "Priority support",
    ],
    badge: "Popular",
    cta: "Buy Standard",
  },
  {
    name: "Premium",
    price: "$7",
    period: "/mo",
    description: "Growing platforms and production apps.",
    limit: "10,000 req/day",
    features: [
      "10,000 requests/day",
      "Full data access",
      "10 allowed domains",
      "Priority support",
      "Search endpoint",
    ],
    badge: null,
    cta: "Buy Premium",
  },
  {
    name: "Unlimited",
    price: "$10",
    period: "/mo",
    description: "For high-traffic apps that need no limits.",
    limit: "Unlimited",
    features: [
      "Unlimited requests",
      "Full data access",
      "1 domain (configurable)",
      "Priority access",
      "SLA guarantee",
    ],
    badge: "Best Value",
    cta: "Buy Unlimited",
  },
];

const ENDPOINTS = [
  { method: "GET", path: "/api/movies?api_key=KEY", desc: "List all movies" },
  {
    method: "GET",
    path: "/api/movie/:slug?api_key=KEY",
    desc: "Get movie by slug",
  },
  {
    method: "GET",
    path: "/api/movies?category=Action&api_key=KEY",
    desc: "Filter by category",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen" data-ocid="pricing.page">
      {/* Header section */}
      <div className="bg-card border-b border-border py-16 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 max-w-2xl mx-auto"
        >
          <Badge className="bg-primary/10 text-primary border-primary/30 px-3 py-1 text-xs uppercase tracking-widest">
            Developer API
          </Badge>
          <h1 className="font-display font-black text-4xl md:text-5xl text-foreground">
            CineStream API Pricing
          </h1>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
            Integrate CineStream's rich movie & series database into your app.
            Secure, scalable, and blazing fast.
          </p>
        </motion.div>
      </div>

      {/* Ad */}
      <div className="flex justify-center py-4 bg-background">
        <AdPlaceholder zone="in-feed" />
      </div>

      {/* Pricing cards */}
      <div className="bg-muted/20 py-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PLANS.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative bg-card border rounded-2xl p-6 flex flex-col gap-5 shadow-card-dark ${
                  plan.badge === "Best Value"
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-border"
                }`}
                data-ocid={`pricing.plan.${i + 1}`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground text-xs px-3">
                      {plan.badge}
                    </Badge>
                  </div>
                )}

                <div>
                  <p className="font-display font-bold text-base text-foreground">
                    {plan.name}
                  </p>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="font-display font-black text-3xl text-foreground">
                      {plan.price}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {plan.period}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs mt-2 leading-relaxed">
                    {plan.description}
                  </p>
                </div>

                <ul className="space-y-2 flex-1">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 text-sm text-foreground/80"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                <a
                  href={`mailto:yourgmail@gmail.com?subject=CineStream API — Purchase Request&body=Plan: ${plan.name}`}
                  className="block"
                  data-ocid={`pricing.cta.${i + 1}`}
                >
                  <Button
                    className={`w-full ${
                      plan.badge === "Best Value"
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {plan.cta}
                  </Button>
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* API Endpoints */}
      <div className="bg-background py-16 px-4">
        <div className="container mx-auto max-w-3xl space-y-8">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <Code className="w-5 h-5 text-accent" />
              <h2 className="font-display font-bold text-2xl text-foreground">
                API Endpoints
              </h2>
            </div>
            <p className="text-muted-foreground text-sm">
              REST API over the CineStream canister.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            {ENDPOINTS.map((ep, i) => (
              <div
                key={ep.path}
                className={`flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3 ${
                  i < ENDPOINTS.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <Badge className="bg-accent/20 text-accent border-accent/30 font-mono text-xs w-fit">
                  {ep.method}
                </Badge>
                <code className="font-mono text-xs text-foreground/80 bg-muted/50 rounded px-2 py-1 flex-1 min-w-0 truncate">
                  {ep.path}
                </code>
                <span className="text-muted-foreground text-xs shrink-0">
                  {ep.desc}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Zap className="w-4 h-4 text-primary" />
              <span>Fast IC canister responses</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Globe className="w-4 h-4 text-accent" />
              <span>Domain restrictions available</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="w-4 h-4 text-primary" />
              <a
                href="mailto:yourgmail@gmail.com"
                className="hover:text-foreground transition-colors"
                data-ocid="pricing.contact_link"
              >
                Contact for custom plans
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom ad */}
      <div className="flex justify-center py-6 bg-muted/20">
        <AdPlaceholder zone="social" />
      </div>
    </div>
  );
}
