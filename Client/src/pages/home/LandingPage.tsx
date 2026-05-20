import { Link } from "react-router-dom";
import {
  BarChart3,
  Zap,
  Globe,
  Shield,
  ArrowRight,
  Sun,
  Moon,
  Github,
  Twitter,
  Linkedin,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { useThemeStore } from "../../store/theme.store";
import { InfoModal } from "../../components/ui/InfoModal";

const genericContent = (
  <div className="space-y-4">
    <p>
      This is a standard informational guide. In a production environment, this would contain
      detailed legal or product information.
    </p>
    <p>
      We take your privacy and security very seriously. Please contact support if you have any
      specific inquiries.
    </p>
  </div>
);

const featuresContent = (
  <div className="space-y-4">
    <p>
      Explore powerful tools designed to improve productivity, collaboration, and workflow
      management for individuals and teams.
    </p>
    <p>
      Features include real-time updates, seamless integrations, advanced analytics, customizable
      dashboards, and secure cloud synchronization.
    </p>
  </div>
);

const pricingContent = (
  <div className="space-y-4">
    <p>
      Choose from flexible pricing plans tailored for startups, growing businesses, and enterprise
      organizations.
    </p>
    <p>
      Our pricing structure is transparent, scalable, and designed to provide maximum value without
      hidden costs.
    </p>
  </div>
);

const securityContent = (
  <div className="space-y-4">
    <p>
      Security is built into every layer of our platform to protect user data and maintain system
      reliability.
    </p>
    <p>
      We use industry-standard encryption, secure authentication methods, regular monitoring, and
      compliance-focused practices.
    </p>
  </div>
);

const enterpriseContent = (
  <div className="space-y-4">
    <p>
      Enterprise solutions are designed for large-scale organizations requiring advanced control,
      scalability, and dedicated support.
    </p>
    <p>
      Custom integrations, team management tools, priority assistance, and enhanced security options
      are available for enterprise customers.
    </p>
  </div>
);

const privacyPolicyContent = (
  <div className="space-y-4">
    <p>
      Your privacy matters to us. We collect and process information only as necessary to provide
      and improve our services.
    </p>
    <p>
      Personal information is handled securely and never shared with third parties without
      appropriate consent or legal requirements.
    </p>
  </div>
);

const termsOfServiceContent = (
  <div className="space-y-4">
    <p>
      By using our platform, you agree to follow the applicable terms, conditions, and acceptable
      usage policies.
    </p>
    <p>
      These terms outline user responsibilities, service limitations, and legal protections for both
      users and the platform.
    </p>
  </div>
);

const cookiePolicyContent = (
  <div className="space-y-4">
    <p>
      Cookies help us improve user experience, analyze traffic, and personalize platform
      functionality.
    </p>
    <p>
      You can manage or disable cookies through your browser settings, though some features may not
      function properly afterward.
    </p>
  </div>
);

export default function LandingPage() {
  const { theme, toggle } = useThemeStore();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Background Animated Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob bg-primary/20 w-[500px] h-[500px] top-[-10%] left-[-10%] animate-float" />
        <div className="blob bg-violet-500/20 w-[400px] h-[400px] bottom-[10%] right-[-5%] animate-float-delayed" />
        <div className="blob bg-indigo-500/10 w-[600px] h-[600px] top-[30%] left-[40%] animate-float" />
      </div>

      {/* Navigation Bar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-4xl border border-white/20 bg-transparent backdrop-blur-xl rounded-full shadow-lg">
        <div className="px-6 h-14">
          <div className="flex justify-between items-center h-full">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shadow-md">
                <BarChart3 className="h-4 w-4 text-white" />
              </div>
              <span className="font-display font-semibold text-xl tracking-tight">
                Socket<span className="text-primary">Poll</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={toggle} className="rounded-full">
                {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
              <Link to="/login">
                <Button variant="ghost" className="font-medium">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button className="shadow-lg shadow-primary/25">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 relative z-10 pt-32 pb-32">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 animate-fade-in-up">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Real-time polling is here
        </div>

        <h1
          className="text-5xl md:text-7xl font-display font-bold tracking-tight mb-6 max-w-4xl animate-fade-in-up"
          style={{ animationDelay: "100ms" }}
        >
          Gather insights <br className="hidden sm:block" />
          <span className="gradient-text">instantly</span> and beautifully.
        </h1>

        <p
          className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl animate-fade-in-up"
          style={{ animationDelay: "200ms" }}
        >
          Create interactive polls in seconds, capture live responses with Socket.io, and analyze
          data with beautiful, intuitive visualizations.
        </p>

        <div
          className="flex flex-col sm:flex-row gap-4 animate-fade-in-up"
          style={{ animationDelay: "300ms" }}
        >
          <Link to="/register">
            <Button
              size="lg"
              className="w-full sm:w-auto text-base h-12 px-8 shadow-xl shadow-primary/20"
            >
              Start for free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link to="/login">
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto text-base h-12 px-8 bg-background/50 backdrop-blur-md"
            >
              View Demo
            </Button>
          </Link>
        </div>

        {/* Feature Highlights */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 max-w-5xl w-full animate-fade-in-up"
          style={{ animationDelay: "400ms" }}
        >
          <div className="glass-card p-6 rounded-2xl text-left flex flex-col gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Lightning Fast</h3>
            <p className="text-muted-foreground text-sm">
              Powered by WebSockets, watch the votes roll in live without ever refreshing the page.
            </p>
          </div>
          <div className="glass-card p-6 rounded-2xl text-left flex flex-col gap-4">
            <div className="h-12 w-12 rounded-xl bg-violet-500/10 flex items-center justify-center">
              <Globe className="h-6 w-6 text-violet-500" />
            </div>
            <h3 className="text-xl font-semibold">Anywhere, Anytime</h3>
            <p className="text-muted-foreground text-sm">
              Share your polls seamlessly across any device and gather responses globally.
            </p>
          </div>
          <div className="glass-card p-6 rounded-2xl text-left flex flex-col gap-4">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-emerald-500" />
            </div>
            <h3 className="text-xl font-semibold">Secure & Private</h3>
            <p className="text-muted-foreground text-sm">
              Control who can vote with built-in authentication and anonymous voting options.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className=" backdrop-blur-xl relative z-10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shadow-md">
                  <BarChart3 className="h-4 w-4 text-white" />
                </div>
                <span className="font-display font-semibold text-xl tracking-tight">
                  Socket<span className="text-primary">Poll</span>
                </span>
              </div>
              <p className="text-muted-foreground text-sm max-w-sm leading-relaxed">
                Empowering teams and creators to gather insights instantly. Fast, secure, and
                beautiful real-time polling built for the modern web.
              </p>
              <div className="flex items-center gap-4 pt-2">
                {/* Twitter / X */}
                <a href="https://x.com/IamRajarshi_Dev" target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="
        rounded-full h-10 w-10
        text-muted-foreground
        hover:text-primary
        hover:bg-primary/10
        transition-all duration-200
      "
                  >
                    <Twitter className="h-5 w-5" />
                  </Button>
                </a>

                {/* GitHub */}
                <a
                  href="https://github.com/therajarshichakraborty"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="
        rounded-full h-10 w-10
        text-muted-foreground
        hover:text-primary
        hover:bg-primary/10
        transition-all duration-200
      "
                  >
                    <Github className="h-5 w-5" />
                  </Button>
                </a>

                {/* LinkedIn */}
                <a
                  href="https://www.linkedin.com/in/rajarshi-c-06a3402b7/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="
        rounded-full h-10 w-10
        text-muted-foreground
        hover:text-primary
        hover:bg-primary/10
        transition-all duration-200
      "
                  >
                    <Linkedin className="h-5 w-5" />
                  </Button>
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>
                  <InfoModal
                    title="Features"
                    content={featuresContent}
                    trigger={
                      <button className="hover:text-primary transition-colors cursor-pointer">
                        Features
                      </button>
                    }
                  />
                </li>
                <li>
                  <Link to="/pricing" className="hover:text-primary transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <InfoModal
                    title="Security"
                    content={securityContent}
                    trigger={
                      <button className="hover:text-primary transition-colors cursor-pointer">
                        Security
                      </button>
                    }
                  />
                </li>
                <li>
                  <InfoModal
                    title="Enterprise"
                    content={enterpriseContent}
                    trigger={
                      <button className="hover:text-primary transition-colors cursor-pointer">
                        Enterprise
                      </button>
                    }
                  />
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>
                  <InfoModal
                    title="Privacy Policy"
                    content={privacyPolicyContent}
                    trigger={
                      <button className="hover:text-primary transition-colors cursor-pointer">
                        Privacy Policy
                      </button>
                    }
                  />
                </li>
                <li>
                  <InfoModal
                    title="Terms of Service"
                    content={termsOfServiceContent}
                    trigger={
                      <button className="hover:text-primary transition-colors cursor-pointer">
                        Terms of Service
                      </button>
                    }
                  />
                </li>
                <li>
                  <InfoModal
                    title="Cookie Policy"
                    content={cookiePolicyContent}
                    trigger={
                      <button className="hover:text-primary transition-colors cursor-pointer">
                        Cookie Policy
                      </button>
                    }
                  />
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Left Side */}
              <div className="text-sm text-muted-foreground text-center md:text-left">
                <p className="font-medium text-foreground">
                  © {new Date().getFullYear()} SocketPoll
                </p>
                <p className="mt-1 text-xs">
                  Real-time polling platform built for modern communities.
                </p>
              </div>

              {/* Center Divider (Desktop Only) */}
              {/* <div className="hidden md:block h-8 w-px bg-border" /> */}

              {/* Right Side */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Crafted with</span>

                <span className="animate-pulse text-red-500 text-base">♥</span>

                <span>
                  by{" "}
                  <span className="font-semibold text-foreground hover:text-primary transition-colors cursor-pointer">
                    Rajarshi Chakraborty
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
