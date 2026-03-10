import { 
  MapPin, 
  UserCircle, 
  Languages, 
  Video, 
  Sparkles, 
  Camera,
  Mic,
  Zap
} from "lucide-react";

const features = [
  {
    icon: MapPin,
    title: "Location Swap",
    description: "Transform backgrounds from Times Square to the Eiffel Tower while maintaining perfect scene coherence.",
    color: "text-primary",
  },
  {
    icon: UserCircle,
    title: "Ethnicity Adaptation",
    description: "AI-powered character transformation that preserves expressions, gestures, and emotional delivery.",
    color: "text-glow-secondary",
  },
  {
    icon: Languages,
    title: "Language Localization",
    description: "Natural lip-sync dubbing with cultural adaptation for authentic local market appeal.",
    color: "text-primary",
  },
  {
    icon: Video,
    title: "Scene Preservation",
    description: "Original camera angles, lighting, and framing remain intact for cinematic consistency.",
    color: "text-glow-secondary",
  },
  {
    icon: Sparkles,
    title: "AI Face Generation",
    description: "Generate or select from AI-created faces that match your target demographic perfectly.",
    color: "text-primary",
  },
  {
    icon: Mic,
    title: "Voice Cloning",
    description: "Preserve vocal characteristics while translating speech into any target language.",
    color: "text-glow-secondary",
  },
];

const stats = [
  { value: "10x", label: "Faster Production" },
  { value: "90%", label: "Cost Reduction" },
  { value: "50+", label: "Markets Supported" },
  { value: "99.2%", label: "Accuracy Rate" },
];

export function FeaturesSection() {
  return (
    <section className="py-32 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-primary/30 mb-6">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Powerful Features</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
            Everything You Need for
            <span className="glow-text"> Global Reach</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Our AI pipeline handles the complex work of video localization while you focus on what matters most.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl glass border-primary/10 hover:border-primary/30 transition-all duration-300 hover:shadow-glow"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4 ${feature.color} group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 p-8 rounded-2xl glass border-primary/20">
          {stats.map((stat, index) => (
            <div key={stat.label} className="text-center">
              <div className="font-display text-4xl md:text-5xl font-bold glow-text mb-2">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
