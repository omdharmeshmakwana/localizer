import { Upload, Settings, Cpu, Download, ArrowRight } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Upload,
    title: "Upload or Generate",
    description: "Start with your existing video or generate a new one using Veo3 AI from a text prompt.",
  },
  {
    step: "02",
    icon: Settings,
    title: "Configure Localization",
    description: "Select your target location, ethnicity, and language. Choose between visual or dialogue-focused modes.",
  },
  {
    step: "03",
    icon: Cpu,
    title: "AI Processing",
    description: "Our pipeline extracts frames, localizes visuals, adapts dialogue, and regenerates your video.",
  },
  {
    step: "04",
    icon: Download,
    title: "Download & Share",
    description: "Preview your localized video and download in multiple formats ready for global distribution.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-32 relative overflow-hidden">
      {/* Glow effects */}
      <div className="hero-glow top-1/2 left-0 -translate-x-1/2 animate-pulse-glow opacity-30" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
            Simple
            <span className="glow-text"> Four-Step </span>
            Process
          </h2>
          <p className="text-lg text-muted-foreground">
            From upload to download in minutes, not months. Our AI handles the complexity.
          </p>
        </div>

        {/* Steps */}
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((item, index) => (
              <div key={item.step} className="relative">
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-[60%] w-full h-px bg-gradient-to-r from-primary/50 to-transparent" />
                )}
                
                <div className="group">
                  {/* Step Number */}
                  <div className="text-6xl font-display font-bold text-muted/30 mb-4 group-hover:text-primary/30 transition-colors">
                    {item.step}
                  </div>
                  
                  {/* Icon */}
                  <div className="w-16 h-16 rounded-2xl glass border-primary/20 flex items-center justify-center mb-4 group-hover:border-primary/50 group-hover:shadow-glow transition-all">
                    <item.icon className="w-7 h-7 text-primary" />
                  </div>
                  
                  {/* Content */}
                  <h3 className="font-display text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Visual Demo */}
        <div className="mt-20 max-w-4xl mx-auto">
          <div className="p-8 rounded-2xl glass border-primary/20">
            <div className="flex items-center justify-center gap-8 flex-wrap">
              <div className="text-center">
                <div className="w-24 h-16 rounded-lg bg-muted flex items-center justify-center mb-2">
                  <span className="text-xs text-muted-foreground">NYC Scene</span>
                </div>
                <span className="text-sm text-muted-foreground">Original</span>
              </div>
              
              <ArrowRight className="w-6 h-6 text-primary" />
              
              <div className="w-32 h-20 rounded-lg bg-gradient-to-r from-primary/20 to-glow-secondary/20 flex items-center justify-center">
                <Cpu className="w-8 h-8 text-primary animate-pulse" />
              </div>
              
              <ArrowRight className="w-6 h-6 text-primary" />
              
              <div className="text-center">
                <div className="w-24 h-16 rounded-lg bg-muted flex items-center justify-center mb-2">
                  <span className="text-xs text-muted-foreground">Tokyo Scene</span>
                </div>
                <span className="text-sm text-muted-foreground">Localized</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
