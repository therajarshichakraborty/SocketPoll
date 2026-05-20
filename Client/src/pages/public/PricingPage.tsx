import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ArrowLeft, BarChart3, Sun, Moon } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "../../components/ui/index";
import { useThemeStore } from "../../store/theme.store";

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const { theme, toggle } = useThemeStore();

  return (
    <div className="min-h-screen bg-background relative flex flex-col">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob bg-primary/20 w-[600px] h-[600px] top-[-10%] left-[-10%] animate-float" />
        <div className="blob bg-violet-500/20 w-[500px] h-[500px] bottom-[-10%] right-[-10%] animate-float-delayed" />
      </div>

      {/* Floating Navbar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-4xl border border-white/20 bg-background/60 backdrop-blur-xl rounded-full shadow-lg">
        <div className="px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <BarChart3 className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-semibold text-lg tracking-tight">
              Socket<span className="text-primary">Poll</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={toggle} className="rounded-full">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="rounded-full">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 relative z-10 pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in-up">
          <Link to="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to home
          </Link>
          <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-4">
            Simple, transparent <span className="gradient-text">pricing</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Choose the plan that best fits your polling needs. No hidden fees.
          </p>
          
          <div className="mt-8 flex items-center justify-center gap-3">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}>Monthly</span>
            <button 
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary/20 transition-colors"
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-primary transition-transform ${isAnnual ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className={`text-sm font-medium flex items-center gap-2 ${isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}>
              Annually <span className="text-xs bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full">Save 20%</span>
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          
          {/* Free Tier */}
          <Card className="glass-card flex flex-col relative overflow-hidden animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Free</CardTitle>
              <CardDescription>Perfect for testing the waters.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="mb-6">
                <span className="text-4xl font-extrabold">₹0</span>
                <span className="text-muted-foreground">/mo</span>
              </div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Up to 5 active polls
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Basic analytics
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Standard support
                </li>
                <li className="flex items-center gap-3 text-muted-foreground opacity-50">
                  <span className="h-4 w-4 shrink-0 block" /> Custom branding
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Link to="/register" className="w-full">
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Get Started Free
                </Button>
              </Link>
            </CardFooter>
          </Card>

          {/* Individual Tier */}
          <Card className="glass-card flex flex-col relative overflow-hidden animate-fade-in-up border-primary shadow-xl shadow-primary/10 scale-105 z-10" style={{ animationDelay: "200ms" }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider py-1 px-4 rounded-b-lg">
              Most Popular
            </div>
            <CardHeader className="pt-8">
              <CardTitle className="text-2xl font-bold text-primary">Individual</CardTitle>
              <CardDescription>For professionals and creators.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="mb-6">
                <span className="text-4xl font-extrabold">${isAnnual ? '160' : '200'}</span>
                <span className="text-muted-foreground">/mo</span>
              </div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Up to 200 polls per month
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Advanced data visualization
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Export to CSV / PDF
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Priority 24/7 support
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Link to="/register" className="w-full">
                <Button className="w-full shadow-lg shadow-primary/25">
                  Start Individual Plan
                </Button>
              </Link>
            </CardFooter>
          </Card>

          {/* Enterprise Tier */}
          <Card className="glass-card flex flex-col relative overflow-hidden animate-fade-in-up" style={{ animationDelay: "300ms" }}>
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Enterprise</CardTitle>
              <CardDescription>For large organizations.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="mb-6">
                <span className="text-4xl font-extrabold">Custom</span>
              </div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Unlimited active polls
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Custom branding & domains
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> Dedicated success manager
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> SSO & Advanced Security
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Link to="/register" className="w-full">
                <Button variant="outline" className="w-full">
                  Contact Sales
                </Button>
              </Link>
            </CardFooter>
          </Card>

        </div>
      </main>
    </div>
  );
}
