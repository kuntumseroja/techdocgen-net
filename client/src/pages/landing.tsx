import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  FileText,
  Code2,
  Zap,
  Shield,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Terminal,
  Globe,
  Clock,
  Users,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI-Powered Generation",
    description: "Connect your GitHub repo and generate comprehensive documentation in seconds using advanced AI models.",
  },
  {
    icon: Code2,
    title: "All Languages Supported",
    description: "Works with Python, JavaScript, TypeScript, Java, Go, Rust, C++, and every other programming language.",
  },
  {
    icon: FileText,
    title: "Multiple Doc Types",
    description: "Generate API docs, README files, code comments, function descriptions, and technical guides.",
  },
  {
    icon: Zap,
    title: "Instant Results",
    description: "Get production-ready documentation in seconds, not hours. Save up to 90% of documentation time.",
  },
  {
    icon: Shield,
    title: "Private & Secure",
    description: "Your code is never stored permanently. Enterprise-grade security with full data protection.",
  },
  {
    icon: Globe,
    title: "Export Anywhere",
    description: "Copy your documentation as Markdown, ready to paste into your project's README or wiki.",
  },
];

const docTypes = [
  { label: "API Documentation", description: "Complete endpoint docs with parameters, responses, and examples" },
  { label: "README Generator", description: "Professional README files with setup instructions and usage guides" },
  { label: "Code Comments", description: "Inline documentation and JSDoc/docstring comments for your functions" },
  { label: "Technical Guide", description: "In-depth technical documentation explaining architecture and design" },
];

const stats = [
  { value: "21,300+", label: "Active Users", icon: Users },
  { value: "87,500+", label: "Hours Saved", icon: Clock },
  { value: "50+", label: "Languages", icon: Terminal },
  { value: "99.9%", label: "Uptime", icon: Shield },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary">
                <FileText className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold tracking-tight" data-testid="text-brand-name">
                TechDocGen<span className="text-primary">-AI</span>
              </span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-features">
                Features
              </a>
              <a href="#doc-types" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-doc-types">
                Doc Types
              </a>
              <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-pricing">
                Pricing
              </a>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/dashboard">
                <Button data-testid="button-get-started-nav">
                  Get Started
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 dark:from-primary/10 dark:to-primary/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="secondary" className="mb-6" data-testid="badge-hero">
              <Sparkles className="h-3 w-3 mr-1" />
              AI-Powered Code Documentation
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight mb-6" data-testid="text-hero-title">
              Generate Beautiful Docs{" "}
              <span className="text-primary">From Your Code</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 leading-relaxed max-w-2xl mx-auto" data-testid="text-hero-description">
              Connect your GitHub repository and generate comprehensive, professional documentation in seconds.
              Powered by advanced AI that understands any programming language.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="text-base px-8" data-testid="button-start-free">
                  Start Generating Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="text-base px-8" data-testid="button-learn-more">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Learn More
                </Button>
              </a>
            </div>
          </div>

          <div className="mt-16 sm:mt-20 max-w-4xl mx-auto">
            <Card className="overflow-hidden border-card-border">
              <div className="bg-card p-3 flex items-center gap-2 border-b">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-destructive/60" />
                  <div className="w-3 h-3 rounded-full bg-chart-4/60" />
                  <div className="w-3 h-3 rounded-full bg-chart-3/60" />
                </div>
                <span className="text-xs text-muted-foreground font-mono ml-2">document-generator.ts</span>
              </div>
              <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
                <div className="p-4 sm:p-6 bg-card">
                  <div className="flex items-center gap-2 mb-3">
                    <Terminal className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Source Code</span>
                  </div>
                  <pre className="text-xs sm:text-sm font-mono text-foreground/80 leading-relaxed whitespace-pre-wrap break-words">
{`function calculateDiscount(
  price: number,
  tier: 'bronze' | 'silver' | 'gold'
): number {
  const rates = {
    bronze: 0.05,
    silver: 0.10,
    gold: 0.20
  };
  return price * (1 - rates[tier]);
}`}
                  </pre>
                </div>
                <div className="p-4 sm:p-6 bg-background">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="h-4 w-4 text-primary" />
                    <span className="text-xs font-medium text-primary uppercase tracking-wider">Generated Docs</span>
                  </div>
                  <div className="text-xs sm:text-sm text-foreground/80 leading-relaxed space-y-3">
                    <div>
                      <span className="font-semibold text-foreground">calculateDiscount</span>
                      <p className="mt-1 text-muted-foreground">Calculates the discounted price based on customer membership tier.</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">Parameters:</span>
                      <ul className="mt-1 space-y-1 text-muted-foreground">
                        <li><code className="text-xs bg-muted px-1 py-0.5 rounded-sm font-mono">price</code> - Original price amount</li>
                        <li><code className="text-xs bg-muted px-1 py-0.5 rounded-sm font-mono">tier</code> - Customer tier level</li>
                      </ul>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">Returns:</span>
                      <p className="mt-1 text-muted-foreground">The final price after discount</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 border-t bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center" data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                <stat.icon className="h-5 w-5 text-primary mx-auto mb-2" />
                <div className="text-2xl sm:text-3xl font-bold tracking-tight">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-4">Features</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4" data-testid="text-features-title">
              Everything You Need to Document Code
            </h2>
            <p className="text-lg text-muted-foreground">
              Powerful AI tools that make documentation effortless for developers and teams.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="p-6 hover-elevate" data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, '-')}`}>
                <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 mb-4">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="doc-types" className="py-20 sm:py-24 bg-card/50 border-t border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-4">Documentation Types</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4" data-testid="text-doc-types-title">
              Generate Any Type of Documentation
            </h2>
            <p className="text-lg text-muted-foreground">
              From quick function comments to complete technical guides.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {docTypes.map((doc) => (
              <Card key={doc.label} className="p-6 hover-elevate" data-testid={`card-doctype-${doc.label.toLowerCase().replace(/\s+/g, '-')}`}>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-1">{doc.label}</h3>
                    <p className="text-sm text-muted-foreground">{doc.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-4">Pricing</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4" data-testid="text-pricing-title">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-muted-foreground">
              Start free, upgrade when you need more.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="p-6 flex flex-col" data-testid="card-pricing-free">
              <h3 className="font-semibold text-lg mb-1">Free</h3>
              <div className="text-3xl font-bold mb-1">$0</div>
              <p className="text-sm text-muted-foreground mb-6">Perfect for trying it out</p>
              <ul className="space-y-3 mb-8 flex-1">
                {["5 documents per month", "All languages", "Markdown export", "Basic doc types"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full" data-testid="button-pricing-free">Get Started</Button>
              </Link>
            </Card>

            <Card className="p-6 flex flex-col border-primary/50 relative" data-testid="card-pricing-pro">
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Most Popular</Badge>
              <h3 className="font-semibold text-lg mb-1">Pro</h3>
              <div className="text-3xl font-bold mb-1">$19<span className="text-base font-normal text-muted-foreground">/mo</span></div>
              <p className="text-sm text-muted-foreground mb-6">For individual developers</p>
              <ul className="space-y-3 mb-8 flex-1">
                {["Unlimited documents", "Priority generation", "All doc types", "Version history", "API access"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/dashboard">
                <Button className="w-full" data-testid="button-pricing-pro">Start Free Trial</Button>
              </Link>
            </Card>

            <Card className="p-6 flex flex-col" data-testid="card-pricing-team">
              <h3 className="font-semibold text-lg mb-1">Team</h3>
              <div className="text-3xl font-bold mb-1">$49<span className="text-base font-normal text-muted-foreground">/mo</span></div>
              <p className="text-sm text-muted-foreground mb-6">For teams and organizations</p>
              <ul className="space-y-3 mb-8 flex-1">
                {["Everything in Pro", "Team workspaces", "Role-based permissions", "Git integration", "Priority support"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full" data-testid="button-pricing-team">Start Free Trial</Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4" data-testid="text-cta-title">
            Ready to Automate Your Documentation?
          </h2>
          <p className="text-lg opacity-90 mb-8">
            Join 21,300+ developers who save hours every week with AI-powered documentation.
          </p>
          <Link href="/dashboard">
            <Button size="lg" variant="secondary" className="text-base px-8" data-testid="button-cta-start">
              Get Started for Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2" data-testid="text-footer-brand">
              <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary">
                <FileText className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
              <span className="font-semibold">TechDocGen<span className="text-primary">-AI</span></span>
            </div>
            <p className="text-sm text-muted-foreground" data-testid="text-footer-tagline">
              Built with AI. Made for developers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
