import { Button } from "@/components/ui/button";
import { Upload, Wand2, Play, ArrowRight, Globe, Users, Languages } from "lucide-react";
import { Link } from "react-router-dom";
import heroDemo from "@/assets/hero-demo.jpg";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Effects */}
      <div className="hero-glow top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 animate-pulse-glow" />
      <div className="hero-glow bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 animate-pulse-glow" style={{ animationDelay: "1.5s" }} />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black_40%,transparent_100%)]" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-primary/30 mb-8 animate-fade-up">
            <Wand2 className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">AI-Powered Video Localization</span>
          </div>

          {/* Main Heading */}
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold mb-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
            <span className="text-foreground">Transform Any Video</span>
            <br />
            <span className="glow-text">Into Any Culture</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-up" style={{ animationDelay: "0.2s" }}>
            Change locations, ethnicities, and languages while preserving the original performance. 
            Make your content feel native to any market.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-fade-up" style={{ animationDelay: "0.3s" }}>
            <Link to="/create">
              <Button variant="hero" size="xl" className="group">
                <Upload className="w-5 h-5" />
                Upload Video
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/create?mode=generate">
              <Button variant="glass" size="xl" className="group">
                <Wand2 className="w-5 h-5" />
                Generate with AI
              </Button>
            </Link>
          </div>

          {/* Feature Pills */}
          <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: "0.4s" }}>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50">
              <Globe className="w-4 h-4 text-primary" />
              <span className="text-sm">50+ Locations</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm">20+ Ethnicities</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50">
              <Languages className="w-4 h-4 text-primary" />
              <span className="text-sm">40+ Languages</span>
            </div>
          </div>
        </div>

        {/* Demo Video Preview */}
        <div className="mt-20 max-w-4xl mx-auto animate-fade-up" style={{ animationDelay: "0.5s" }}>
          <div className="relative aspect-video rounded-2xl overflow-hidden glass border-primary/20 shadow-elevated group cursor-pointer">
            {/* Hero Demo Image */}
            <img 
              src={heroDemo} 
              alt="Video localization demo showing transformation from NYC to Tokyo"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-glow transition-transform group-hover:scale-110">
                <Play className="w-8 h-8 text-primary-foreground ml-1" />
              </div>
            </div>
            
            {/* Mock video comparison */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background/90 to-transparent">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded bg-primary/20 text-primary">Original: NYC</span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  <span className="px-2 py-1 rounded bg-glow-secondary/30 text-foreground">Localized: Tokyo</span>
                </div>
                <span className="text-muted-foreground">Watch Demo</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
